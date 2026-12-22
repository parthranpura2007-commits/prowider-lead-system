import { NextResponse } from "next/server";
import crypto from "crypto";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Assignment, Lead, Payment, PaymentEvent, Provider } from "@/models";
import { createAndAllocateLead, allocateLead } from "@/lib/distribution";
import { signatureFor, testAuthorized } from "@/lib/security";

export async function POST(req:Request){
 if(!testAuthorized(req))return NextResponse.json({error:"Forbidden. Valid test tools key required."},{status:403});
 try{
  await connectDB();const {action}=await req.json();
  if(action==="one"||action==="ten"||action==="twenty"){
   const count=action==="one"?1:action==="ten"?10:20;
   const results=await Promise.allSettled(Array.from({length:count},(_,i)=>createAndAllocateLead({
    customerName:`Test Customer ${Date.now()}-${i}`,mobile:String(7000000000+Math.floor(Math.random()*99999999)).slice(0,10),
    city:"Vadodara",serviceNumber:(i%3)+1,description:`Automated test enquiry ${i+1}`
   })));
   return NextResponse.json({requested:count,succeeded:results.filter(x=>x.status==="fulfilled").length,failed:results.filter(x=>x.status==="rejected").length,results:results.map(x=>x.status==="fulfilled"?x.value:{error:String(x.reason)})});
  }
  if(action==="quotas"){
   const p=await Provider.find().sort({number:1}).lean();return NextResponse.json({providers:p.map(x=>({name:x.name,active:x.active,subscriptionActive:x.subscriptionActive,quota:x.monthlyQuota,used:x.leadsThisMonth,remaining:Math.max(0,x.monthlyQuota-x.leadsThisMonth)}))});
  }
  if(action==="pending"){
   const leads=await Lead.find({status:"pending"}).sort({createdAt:-1}).limit(100).lean();return NextResponse.json({count:leads.length,leads});
  }
  if(action==="retry"){
   const session=await mongoose.startSession();let allocations=0;
   try{await session.withTransaction(async()=>{const pending=await Lead.find({status:"pending"}).limit(100).session(session);for(const l of pending){const r=await allocateLead(l._id,session);if(r.status==="allocated")allocations++;}});}finally{await session.endSession();}
   const failed=await Assignment.find({notificationStatus:"failed"}).limit(100);
   for(const a of failed){a.notificationStatus="pending";a.notificationError="";await a.save();}
   return NextResponse.json({retriedPendingLeads:allocations,notificationRetriesQueued:failed.length,note:"Email delivery is a stub in this demo; failed notification records are reset to pending for a future mail provider."});
  }
  if(["success","failed","duplicate","invalid"].includes(action)){
   const provider=await Provider.findOne({number:1});if(!provider)throw new Error("Seed providers first");
   const payment=await Payment.create({providerId:provider._id,status:"pending"});
   const eventId=`evt_${crypto.randomUUID()}`;
   const body={eventId,paymentId:String(payment._id),status:action==="failed"?"failed":"success"};
   const raw=JSON.stringify(body);const signature=action==="invalid"?"invalid-signature":signatureFor(raw);
   const call=()=>fetch(new URL("/api/webhook/payment-success",req.url),{method:"POST",headers:{"content-type":"application/json","x-payment-signature":signature},body:raw}).then(r=>r.json());
   const first=await call();const second=action==="duplicate"?await call():undefined;
   return NextResponse.json({paymentId:payment._id,first,second});
  }
  return NextResponse.json({error:"Unknown action"},{status:400});
 }catch(e:any){console.error(e);return NextResponse.json({error:e.message||"Test action failed"},{status:500});}
}
