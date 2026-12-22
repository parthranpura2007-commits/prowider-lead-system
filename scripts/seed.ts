import { connectDB } from "../src/lib/db";
import { Provider, Service } from "../src/models";

async function main(){
 await connectDB();
 const services=[1,2,3].map(number=>({number,name:`Service ${number}`}));
 const providers=[
  {number:1,name:"Provider 1",services:[1,3]},
  {number:2,name:"Provider 2",services:[1,3]},
  {number:3,name:"Provider 3",services:[1,3]},
  {number:4,name:"Provider 4",services:[1,3]},
  {number:5,name:"Provider 5",services:[2,3]},
  {number:6,name:"Provider 6",services:[2,3]},
  {number:7,name:"Provider 7",services:[2,3]},
  {number:8,name:"Provider 8",services:[2,3]}
 ];
 for(const s of services)await Service.updateOne({number:s.number},{$setOnInsert:s},{upsert:true});
 for(const p of providers)await Provider.updateOne({number:p.number},{$setOnInsert:{...p,active:true,subscriptionActive:true,monthlyQuota:10,leadsThisMonth:0,quotaMonth:new Date().toISOString().slice(0,7),rotationCursor:0}},{upsert:true});
 console.log("Seed complete: 3 services and 8 providers.");
 process.exit(0);
}
main().catch(e=>{console.error(e);process.exit(1)});
