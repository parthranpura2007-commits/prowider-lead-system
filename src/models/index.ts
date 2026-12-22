import mongoose, { Schema, models, model } from "mongoose";

const ProviderSchema = new Schema({
  number: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  services: [{ type: Number }],
  active: { type: Boolean, default: true },
  monthlyQuota: { type: Number, default: 10 },
  quotaMonth: { type: String, default: "" },
  leadsThisMonth: { type: Number, default: 0 },
  rotationCursor: { type: Number, default: 0 },
  subscriptionActive: { type: Boolean, default: true }
}, { timestamps: true });

const ServiceSchema = new Schema({
  number: { type: Number, required: true, unique: true },
  name: { type: String, required: true }
}, { timestamps: true });

const LeadSchema = new Schema({
  customerName: { type: String, required: true },
  mobile: { type: String, required: true },
  city: { type: String, required: true },
  serviceNumber: { type: Number, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ["allocated", "pending"], default: "pending" },
  pendingReason: { type: String, default: "" },
  receivedAt: { type: Date, default: Date.now }
}, { timestamps: true });
LeadSchema.index({ mobile: 1, serviceNumber: 1 }, { unique: true });

const AssignmentSchema = new Schema({
  leadId: { type: Schema.Types.ObjectId, ref: "Lead", required: true },
  providerId: { type: Schema.Types.ObjectId, ref: "Provider", required: true },
  notificationStatus: { type: String, enum: ["pending", "sent", "failed"], default: "pending" },
  notificationError: { type: String, default: "" },
  attempts: { type: Number, default: 0 },
  receivedAt: { type: Date, default: Date.now }
}, { timestamps: true });
AssignmentSchema.index({ leadId: 1, providerId: 1 }, { unique: true });

const PaymentSchema = new Schema({
  providerId: { type: Schema.Types.ObjectId, ref: "Provider", required: true },
  status: { type: String, enum: ["pending", "success", "failed"], default: "pending" },
  amount: { type: Number, default: 499 },
  currency: { type: String, default: "INR" },
  eventId: { type: String, unique: true, sparse: true },
  processedAt: { type: Date, default: null }
}, { timestamps: true });

const PaymentEventSchema = new Schema({
  eventId: { type: String, required: true, unique: true },
  paymentId: { type: Schema.Types.ObjectId, ref: "Payment" },
  status: { type: String, enum: ["processed", "rejected", "duplicate"], required: true },
  message: { type: String, default: "" },
  receivedAt: { type: Date, default: Date.now }
});

export const Provider = models.Provider || model("Provider", ProviderSchema);
export const Service = models.Service || model("Service", ServiceSchema);
export const Lead = models.Lead || model("Lead", LeadSchema);
export const Assignment = models.Assignment || model("Assignment", AssignmentSchema);
export const Payment = models.Payment || model("Payment", PaymentSchema);
export const PaymentEvent = models.PaymentEvent || model("PaymentEvent", PaymentEventSchema);
