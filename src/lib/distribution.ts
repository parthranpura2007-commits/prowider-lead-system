import mongoose from "mongoose";
import { Assignment, Lead, Provider } from "@/models";

const mandatory: Record<number, number[]> = { 1: [1], 2: [5], 3: [1, 4] };
const pools: Record<number, number[]> = {
  1: [2, 3, 4],
  2: [6, 7, 8],
  3: [2, 3, 5, 6, 7, 8]
};
const monthKey = () => {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

export async function allocateLead(leadId: mongoose.Types.ObjectId, session: mongoose.ClientSession) {
  const lead = await Lead.findById(leadId).session(session);
  if (!lead) throw new Error("Lead not found");
  const required = mandatory[lead.serviceNumber];
  const pool = pools[lead.serviceNumber];
  const month = monthKey();

  // Reset counters lazily when a new UTC month begins.
  await Provider.updateMany({ quotaMonth: { $ne: month } }, {
    $set: { quotaMonth: month, leadsThisMonth: 0 }
  }).session(session);

  const mandatoryProviders = await Provider.find({ number: { $in: required } }).sort({ number: 1 }).session(session);
  const unavailable = mandatoryProviders.filter(p => !p.active || !p.subscriptionActive || p.leadsThisMonth >= p.monthlyQuota);
  if (unavailable.length) {
    lead.status = "pending";
    lead.pendingReason = unavailable.map(p => `${p.name}: ${!p.active ? "inactive" : !p.subscriptionActive ? "subscription inactive" : "monthly quota exhausted"}`).join("; ");
    await lead.save({ session });
    return { status: "pending", reason: lead.pendingReason };
  }

  const candidates = await Provider.find({
    number: { $in: pool }, active: true, subscriptionActive: true,
    $expr: { $lt: ["$leadsThisMonth", "$monthlyQuota"] }
  }).sort({ number: 1 }).session(session);

  const needed = 3 - required.length;
  if (candidates.length < needed) {
    lead.status = "pending";
    lead.pendingReason = `Only ${candidates.length} eligible provider(s) available; ${needed} required`;
    await lead.save({ session });
    return { status: "pending", reason: lead.pendingReason };
  }

  // Persisted round-robin cursor: choose the next eligible providers from the pool.
  const cursorDoc = await Provider.findOne({ number: required[0] }).session(session);
  let cursor = cursorDoc?.rotationCursor ?? 0;
  const selected: typeof candidates = [];
  const orderedPool = [...pool.slice(cursor % pool.length), ...pool.slice(0, cursor % pool.length)];
  for (const n of orderedPool) {
    const provider = candidates.find(p => p.number === n);
    if (provider && selected.length < needed) selected.push(provider);
  }
  if (selected.length !== needed) {
    lead.status = "pending";
    lead.pendingReason = "Unable to complete allocation fairly";
    await lead.save({ session });
    return { status: "pending", reason: lead.pendingReason };
  }

  const chosen = [...mandatoryProviders, ...selected];
  await Assignment.insertMany(chosen.map(provider => ({
    leadId: lead._id, providerId: provider._id, notificationStatus: "pending"
  })), { session });

  for (const provider of chosen) {
    const result = await Provider.updateOne(
      { _id: provider._id, active: true, subscriptionActive: true, leadsThisMonth: { $lt: provider.monthlyQuota } },
      { $inc: { leadsThisMonth: 1 }, $set: { quotaMonth: month } },
      { session }
    );
    if (result.modifiedCount !== 1) throw new Error(`Quota changed while allocating ${provider.name}`);
  }
  await Provider.updateOne({ number: required[0] }, { $inc: { rotationCursor: 1 } }, { session });
  lead.status = "allocated";
  lead.pendingReason = "";
  await lead.save({ session });
  return { status: "allocated", providerNumbers: chosen.map(p => p.number) };
}

export async function createAndAllocateLead(input: {
  customerName: string; mobile: string; city: string; serviceNumber: number; description: string;
}) {
  await (await import("@/lib/db")).connectDB();
  const session = await (await import("mongoose")).default.startSession();
  let result: any;
  try {
    await session.withTransaction(async () => {
      const [lead] = await Lead.create([input], { session });
      result = await allocateLead(lead._id, session);
    }, { readConcern: { level: "snapshot" }, writeConcern: { w: "majority" } });
  } finally {
    await session.endSession();
  }
  return result;
}
