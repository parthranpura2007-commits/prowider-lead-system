import Link from "next/link";
export default function Home() {
  return <main className="shell">
    <section className="hero">
      <div><div className="eyebrow">A smarter way to get things done</div><h1>One enquiry.<br/>The right providers.</h1>
        <p>Prowider connects customer requests with the right service providers. Submit your requirement once and our allocation engine routes it fairly and automatically.</p>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:24}}><Link className="btn" href="/request-service">Request a service ↗</Link><Link className="btn secondary" href="/dashboard">Explore provider dashboard</Link></div>
      </div>
      <div className="hero-card"><span className="eyebrow" style={{color:"#a9d8c2"}}>Prowider distribution engine</span><strong>3 providers</strong><div>Automatically selected for every eligible enquiry.</div><p>Fair rotation · Monthly quotas · Database-backed allocation</p></div>
    </section>
    <section className="section"><div className="section-head"><div><div className="eyebrow">How it works</div><h2>Simple for customers. Smart behind the scenes.</h2></div></div>
      <div className="grid3">
        <div className="feature"><div className="iconbox">01</div><h3>Send your enquiry</h3><p>Share your name, mobile number, city, service and requirement in one short form.</p></div>
        <div className="feature"><div className="iconbox">02</div><h3>Automatic matching</h3><p>Our backend selects exactly three eligible providers using service rules, quota checks and persistent rotation.</p></div>
        <div className="feature"><div className="iconbox">03</div><h3>Track distribution</h3><p>Provider dashboards update automatically and show received leads and remaining monthly quota.</p></div>
      </div>
    </section>
    <section className="section" style={{paddingTop:0}}><div className="panel" style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:20,flexWrap:"wrap"}}><div><div className="eyebrow">Ready to begin?</div><h2 style={{fontFamily:"Manrope",margin:"8px 0"}}>Tell us what you need.</h2><div className="muted">Your enquiry will be routed to eligible providers.</div></div><Link className="btn" href="/request-service">Start an enquiry →</Link></div></section>
  </main>;
}
