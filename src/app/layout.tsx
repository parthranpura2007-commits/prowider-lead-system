import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Prowider — Lead Distribution",
  description: "A reliable lead generation and automatic distribution platform."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>
    <header className="topbar"><div className="shell nav">
      <Link className="brand" href="/">pro<span>wider</span>.</Link>
      <nav className="links"><Link href="/">Home</Link><Link href="/request-service">Request a service</Link><Link href="/dashboard">Provider dashboard</Link><Link href="/test-tools">Test tools</Link></nav>
    </div></header>
    {children}
    <footer className="footer"><div className="shell">© {new Date().getFullYear()} Prowider. Lead generation and automatic distribution demo.</div></footer>
  </body></html>;
}
