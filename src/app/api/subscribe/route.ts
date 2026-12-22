import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Payment, Provider } from "@/models";
export async function POST(req:Request){
 try{
  await connectDB();
  const {providerNumber}=await req.json();
  const provider=await Provider.findOne({number:Number(providerNumber)});
  if(!provider)return NextResponse.json({error:"Provider not found"},{status:404});
  const payment=await Payment.create({providerId:provider._id,status:"pending",amount:499,currency:"INR"});
  return NextResponse.json({message:"Payment created. Subscription remains inactive until a verified webhook arrives.",paymentId:payment._id,status:payment.status},{status:201});
 }catch(e){console.error(e);return NextResponse.json({error:"Could not create payment"},{status:500});}
}
