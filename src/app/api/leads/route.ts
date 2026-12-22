import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Lead } from "@/models";
import { createAndAllocateLead } from "@/lib/distribution";

const schema=z.object({
 customerName:z.string().trim().min(2).max(80),
 mobile:z.string().regex(/^[0-9]{10}$/),
 city:z.string().trim().min(2).max(80),
 serviceNumber:z.number().int().min(1).max(3),
 description:z.string().trim().min(5).max(1500)
});
export async function POST(req:Request){
 try{
  const parsed=schema.safeParse(await req.json());
  if(!parsed.success)return NextResponse.json({error:parsed.error.issues[0]?.message||"Invalid input"}, {status:400});
  await connectDB();
  const exists=await Lead.findOne({mobile:parsed.data.mobile,serviceNumber:parsed.data.serviceNumber}).lean();
  if(exists)return NextResponse.json({error:"This mobile number has already submitted an enquiry for this service."},{status:409});
  const result=await createAndAllocateLead(parsed.data);
  return NextResponse.json(result,{status:201});
 }catch(e:any){
  if(e?.code===11000)return NextResponse.json({error:"Duplicate enquiry: this mobile number has already submitted this service."},{status:409});
  console.error("Lead submission failed",e);
  return NextResponse.json({error:"Could not save the enquiry. Check database connection and try again."},{status:500});
 }
}
