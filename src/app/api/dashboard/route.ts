import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Provider, Assignment, Lead } from "@/models";
export const dynamic="force-dynamic";
export async function GET(){
 try{
  await connectDB();
  const providers=await Provider.find().sort({number:1}).lean();
  const output=await Promise.all(providers.map(async p=>{
   const assignments=await Assignment.find({providerId:p._id}).sort({createdAt:-1}).limit(250).lean();
   const leads=await Lead.find({_id:{$in:assignments.map((a:any)=>a.leadId)}}).sort({receivedAt:-1}).lean();
   return {...p,leads};
  }));
  return NextResponse.json({providers:output});
 }catch(e){console.error(e);return NextResponse.json({error:"Unable to load dashboard"},{status:500});}
}
