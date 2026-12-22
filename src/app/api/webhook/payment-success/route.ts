import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Payment, PaymentEvent, Provider } from "@/models";
import { safeEqual } from "@/lib/security";

export async function POST(req:Request){
 const raw=await req.text();
 const signature=req.headers.get("x-payment-signature")||"";
 const expected=await import("crypto").then(({default:crypto})=>crypto.createHmac("sha256",process.env.PAYMENT_WEBHOOK_SECRET||"dev-secret").update(raw).digest("hex"));
 await connectDB();
 let body:any;
 try{body=JSON.parse(raw)}catch{return NextResponse.json({error:"Invalid JSON"},{status:400})}
 if(!safeEqual(signature,expected)){
  if(body.eventId)await PaymentEvent.create({eventId:`rejected-${body.eventId}-${Date.now()}`,paymentId:body.paymentId,status:"rejected",message:"Invalid signature"});
  return NextResponse.json({error:"Invalid webhook signature"},{status:401});
 }
 if(!body.eventId||!body.paymentId||!["success","failed"].includes(body.status))return NextResponse.json({error:"Invalid event payload"},{status:400});
 const session=await (await import("mongoose")).default.startSession();
 try{
  let response:any;
  await session.withTransaction(async()=>{
   const prior=await PaymentEvent.findOne({eventId:body.eventId}).session(session);
   if(prior){response={duplicate:true,message:"Webhook event already processed"};return;}
   const payment=await Payment.findById(body.paymentId).session(session);
   if(!payment)throw new Error("Payment not found");
   if(payment.status!=="pending"){await PaymentEvent.create([{eventId:body.eventId,paymentId:payment._id,status:"duplicate",message:"Payment already finalized"}],{session});response={duplicate:true,message:"Payment already finalized"};return;}
   payment.status=body.status;payment.eventId=body.eventId;payment.processedAt=new Date();await payment.save({session});
   if(body.status==="success"){
    await Provider.updateOne({_id:payment.providerId},{$set:{subscriptionActive:true,monthlyQuota:10,leadsThisMonth:0,quotaMonth:new Date().toISOString().slice(0,7)}},{session});
   }
   await PaymentEvent.create([{eventId:body.eventId,paymentId:payment._id,status:"processed",message:`Payment ${body.status}`}],{session});
   response={duplicate:false,message:`Payment ${body.status} processed`,subscriptionActivated:body.status==="success"};
  });
  return NextResponse.json(response);
 }catch(e:any){console.error(e);return NextResponse.json({error:e.message||"Webhook processing failed"},{status:400});}
 finally{await session.endSession();}
}
