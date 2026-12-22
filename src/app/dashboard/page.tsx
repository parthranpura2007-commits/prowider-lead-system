"use client";
import { useEffect, useMemo, useState } from "react";
type Lead={_id:string;customerName:string;mobile:string;city:string;serviceNumber:number;description:string;receivedAt:string};
type Provider={_id:string;number:number;name:string;services:number[];monthlyQuota:number;leadsThisMonth:number;active:boolean;subscriptionActive:boolean;leads:Lead[]};
export default function Dashboard(){
 const [providers,setProviders]=useState<Provider[]>([]),[q,setQ]=useState(""),[service,setService]=useState("all"),[page,setPage]=useState(1),[loading,setLoading]=useState(true);
 async function load(){try{const r=await fetch("/api/dashboard",{cache:"no-store"});const d=await r.json();if(r.ok)setProviders(d.providers||[]);}finally{setLoading(false);}}
 useEffect(()=>{load();const id=setInterval(load,4000);return()=>clearInterval(id);},[]);
 const filtered=useMemo(()=>providers.map(p=>({...p,leads:p.leads.filter(l=>(service==="all"||String(l.serviceNumber)===service)&&(!q||`${l.customerName} ${l.mobile} ${l.city} ${l.description}`.toLowerCase().includes(q.toLowerCase())))})),[providers,q,service]);
 const pages=Math.max(1,Math.ceil(filtered.length/4)),shown=filtered.slice((page-1)*4,page*4);
 return <main className="shell"><div className="page-title"><div className="eyebrow">Live provider overview</div><h1>Provider dashboard</h1><p className="muted">All eight providers · Database-backed leads · Auto-refreshes every 4 seconds</p></div>
 <div className="toolbar"><input value={q} onChange={e=>{setQ(e.target.value);setPage(1)}} placeholder="Search customer, mobile, city..."/><select value={service} onChange={e=>{setService(e.target.value);setPage(1)}}><option value="all">All services</option><option value="1">Service 1</option><option value="2">Service 2</option><option value="3">Service 3</option></select><button className="btn secondary" onClick={load}>↻ Refresh</button></div>
 {loading?<div className="panel">Loading providers...</div>:<><div className="dashboard-grid">{shown.map(p=><article className="provider-card" key={p._id}><div className="provider-top"><div><h3>{p.name}</h3><div className="muted small">Offers {p.services.map(s=>`Service ${s}`).join(" · ")}</div></div><span className={`pill ${p.active&&p.subscriptionActive?"":"warn"}`}>{p.active&&p.subscriptionActive?"Active":"Unavailable"}</span></div>
 <div className="stats"><div className="stat"><small>Received this month</small><b>{p.leadsThisMonth}</b></div><div className="stat"><small>Monthly quota</small><b>{p.monthlyQuota}</b></div><div className="stat"><small>Remaining</small><b>{Math.max(0,p.monthlyQuota-p.leadsThisMonth)}</b></div></div>
 <div className="lead-list"><b className="small">Received leads ({p.leads.length})</b>{p.leads.length?p.leads.map(l=><div className="lead-item" key={l._id}><b>{l.customerName} · {l.mobile}</b><p>{l.city} · Service {l.serviceNumber}<br/>{l.description}</p><span className="small muted">Received {new Date(l.receivedAt).toLocaleString()}</span></div>):<div className="empty">No matching leads.</div>}</div></article>)}</div>
 <div className="pagination"><button className="btn secondary" disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</button><span className="small muted">Page {page} of {pages}</span><button className="btn secondary" disabled={page>=pages} onClick={()=>setPage(page+1)}>Next</button></div></>}
 </main>;
}
