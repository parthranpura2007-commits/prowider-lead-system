"use client";
import { useState } from "react";
export default function RequestService() {
  const [form,setForm] = useState({customerName:"",mobile:"",city:"",serviceNumber:"1",description:""});
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState<{kind:"success"|"error";text:string}|null>(null);
  const update=(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>setForm({...form,[e.target.name]:e.target.value});
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage(null);
    try{const r=await fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,serviceNumber:Number(form.serviceNumber)})});const data=await r.json();if(!r.ok)throw new Error(data.error||"Unable to submit enquiry");
      setMessage({kind:"success",text:data.status==="pending"?"Your enquiry is saved and is pending allocation: "+data.reason:"Your enquiry has been submitted and distributed to three providers."});setForm({customerName:"",mobile:"",city:"",serviceNumber:"1",description:""});
    }catch(err){setMessage({kind:"error",text:err instanceof Error?err.message:"Something went wrong"});}finally{setBusy(false);}
  }
  return <main className="shell"><div className="form-wrap"><div className="page-title"><div className="eyebrow">Customer enquiry</div><h1>Request a service</h1><p className="muted">Tell us a little about your requirement. We'll connect you with the right providers.</p></div>
    <form className="form-card" onSubmit={submit}><div className="fields">
      <div className="field"><label>Customer name *</label><input name="customerName" value={form.customerName} onChange={update} placeholder="Your full name" required maxLength={80}/></div>
      <div className="field"><label>Mobile number *</label><input name="mobile" value={form.mobile} onChange={update} placeholder="10-digit mobile number" inputMode="numeric" pattern="[0-9]{10}" required/></div>
      <div className="field"><label>City *</label><input name="city" value={form.city} onChange={update} placeholder="Your city" required maxLength={80}/></div>
      <div className="field"><label>Service type *</label><select name="serviceNumber" value={form.serviceNumber} onChange={update}><option value="1">Service 1</option><option value="2">Service 2</option><option value="3">Service 3</option></select></div>
      <div className="field full"><label>Describe your requirement *</label><textarea name="description" value={form.description} onChange={update} placeholder="Explain what kind of service you need..." required maxLength={1500}/></div>
    </div>
    {message&&<div className={`notice ${message.kind}`}>{message.text}</div>}
    <button className="btn" style={{width:"100%",marginTop:18}} disabled={busy}>{busy?"Submitting...":"Submit enquiry →"}</button>
    <p className="small muted" style={{marginBottom:0}}>A mobile number can submit one enquiry per service. You may request a different service using the same number.</p></form>
  </div></main>;
}
