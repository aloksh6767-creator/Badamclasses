"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getToken, getUser } from "@/lib/auth";

const links = [
  { label: "Home", href: "/", icon: "home" },
  { label: "Courses", href: "/courses", icon: "courses" },
  { label: "Test Series", href: "/mock-tests", icon: "tests" },
  { label: "Study Material", href: "/class-pdfs", icon: "books" },
  { label: "Free Resources", href: "/#free-resources", icon: "resources" }
];

function NavigationIcon({ name }) {
  const common = { width: 30, height: 30, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  if (name === "home") return <svg {...common}><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z" fill="currentColor" stroke="currentColor" /></svg>;
  if (name === "courses") return <svg {...common}><path d="m2 9 10-6 10 6-10 6L2 9Z" /><path d="M6 12v5c3.5 2.5 8.5 2.5 12 0v-5M22 9v6" /></svg>;
  if (name === "tests") return <svg {...common}><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /><path d="m8 15 2.2 2.2L16 12.5" /></svg>;
  if (name === "books") return <svg {...common}><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H21v13H5.5A2.5 2.5 0 0 0 3 19.5v-13Z" /><path d="M3 7h18M6 10h12M6 13h9M6 16h7" /><path d="M17 17v5l2-1.5 2 1.5v-5" /></svg>;
  return <svg {...common}><path d="M6 2.8h8l5 5V21H6a2 2 0 0 1-2-2V4.8a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M8 12h7M8 15h5" /><path d="m15.5 18 2 2 3.5-4" /></svg>;
}

export default function PublicLandingChrome({ children }) {
  const [hasSession, setHasSession] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setHasSession(Boolean(getToken() && getUser()));
  }, []);

  return (
    <div className="public-landing">
      <header className="landing-header">
        <div className="landing-header__inner">
          <Link href="/" className="landing-brand" aria-label="Badam Singh Classes home">
            <Image src="/new-logo.webp" alt="Badam Singh Classes" width={1536} height={1024} priority style={{ width: 210, height: 56, objectFit: "cover", objectPosition: "center 52%", display: "block" }} />
          </Link>
          <nav className="landing-nav" aria-label="Public navigation">
            {links.map((item) => <Link key={item.label} href={item.href} className={`landing-nav__item${pathname === item.href ? " is-active" : ""}`} aria-current={pathname === item.href ? "page" : undefined}><NavigationIcon name={item.icon} /><span>{item.label}</span></Link>)}
          </nav>
          <div className="landing-actions">
            {hasSession ? <Link className="landing-register" href="/dashboard">Continue to Dashboard</Link> : <>
              <Link className="landing-login" href="/login">Login</Link>
              <Link className="landing-register" href="/register">Register</Link>
            </>}
          </div>
          <details className="landing-mobile-menu">
            <summary aria-label="Open navigation menu"><span></span><span></span><span></span></summary>
            <nav aria-label="Mobile public navigation">
              {links.map((item) => <Link key={item.label} href={item.href}>{item.label}</Link>)}
              {hasSession ? <Link href="/dashboard">Continue to Dashboard</Link> : <>
                <Link href="/login">Login</Link>
                <Link href="/register">Register</Link>
              </>}
            </nav>
          </details>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>{children}</main>
      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <div className="landing-footer__brand">
            <Link href="/" className="landing-brand">
              <Image src="/new-logo.webp" alt="Badam Singh Classes" width={1536} height={1024} style={{ width: 210, height: 56, objectFit: "cover", objectPosition: "center 52%", display: "block" }} />
            </Link>
            <p>Prepare with expert guidance, quality learning resources and exam-focused practice.</p>
          </div>
          <div><h2>Explore</h2>{links.slice(1, 4).map((item) => <Link key={item.label} href={item.href}>{item.label}</Link>)}</div>
          <div><h2>Support</h2><Link href="/about">About Us</Link><Link href="/contact">Contact</Link><Link href="/faq">FAQs</Link></div>
          <div><h2>Policies</h2><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms &amp; Conditions</Link><Link href="/refund-policy">Refund Policy</Link></div>
        </div>
        <div className="landing-footer__bottom"><span>© {new Date().getFullYear()} BadamClasses. All rights reserved.</span><Link href="/login">Student Login</Link></div>
      </footer>
      <style jsx>{`
        .public-landing { min-height: 100vh; color: #f8fafc; background: #06152e; }
        .landing-header { position: sticky; top: 0; z-index: 60; border-bottom: 1px solid #e7effb; background: rgba(255,255,255,.96); backdrop-filter: blur(18px); box-shadow: 0 8px 30px rgba(30,64,175,.08); }
        .landing-header__inner { display:flex; width:min(98%,1720px); min-height:116px; margin:auto; align-items:center; justify-content:space-between; gap:1rem; }
        .landing-brand { display:inline-flex; min-width:max-content; align-items:center; gap:.65rem; color:white; text-decoration:none; }
        .landing-brand :global(img) { width:174px; height:58px; object-fit:contain; display:block; }
        .landing-nav { display:flex; flex:1 1 auto; min-width:0; align-items:center; justify-content:space-between; gap:clamp(.35rem,.7vw,.8rem); padding:10px; border:1px solid #dbeafe; border-radius:999px; background:linear-gradient(135deg,#f4f8ff,#eaf2ff); box-shadow:0 12px 32px rgba(37,99,235,.13),inset 0 1px #fff; }
        .landing-nav__item { display:inline-flex; min-height:66px; flex:1 1 0; align-items:center; justify-content:center; gap:clamp(.45rem,.8vw,.85rem); border:1px solid transparent; border-radius:999px; padding:.7rem clamp(.5rem,1vw,1.1rem); background:rgba(255,255,255,.38); color:#10254d; font-size:clamp(.82rem,1.15vw,1.2rem); font-weight:800; text-decoration:none; white-space:nowrap; transition:transform .2s ease,background .2s ease,box-shadow .2s ease; }
        .landing-nav__item svg { flex:0 0 auto; width:clamp(24px,2vw,31px); height:clamp(24px,2vw,31px); color:#102d61; }
        .landing-nav__item:hover { transform:translateY(-2px); background:#fff; box-shadow:0 7px 18px rgba(30,64,175,.1); }
        .landing-nav__item.is-active { border-color:#2c78f6; background:linear-gradient(135deg,#278bfa,#1455d9); color:#fff; box-shadow:0 10px 22px rgba(37,99,235,.3),inset 0 1px rgba(255,255,255,.3); }
        .landing-nav__item.is-active svg { color:#fff; }
        .landing-footer a { color:#e2e8f0; font-size:.83rem; text-decoration:none; transition:color .18s ease; }
        .landing-footer a:hover { color:#ffb719; }
        .landing-actions { display:flex; align-items:center; gap:.6rem; }
        .landing-login,.landing-register { display:inline-flex; min-height:42px; align-items:center; justify-content:center; border-radius:999px; padding:0 1.1rem; font-size:.82rem; font-weight:750; text-decoration:none; }
        .landing-login { border:1px solid #dbe4f2; color:#1e3154; background:#fff; }
        .landing-register { background:#ffb719; color:#071126; }
        .landing-mobile-menu { display:none; position:relative; }
        .landing-mobile-menu summary { display:grid; width:42px; height:42px; align-content:center; gap:5px; border:1px solid #dbe4f2; border-radius:12px; padding:0 10px; list-style:none; cursor:pointer; }
        .landing-mobile-menu summary::-webkit-details-marker { display:none; }
        .landing-mobile-menu summary span { height:2px; border-radius:2px; background:#15305c; }
        .landing-mobile-menu nav { position:absolute; top:calc(100% + 12px); right:0; display:grid; width:min(86vw,300px); gap:.2rem; border:1px solid #dbeafe; border-radius:16px; background:#fff; padding:.65rem; box-shadow:0 20px 60px rgba(0,0,0,.16); }
        .landing-mobile-menu nav a { border-radius:10px; padding:.75rem; color:#10254d; text-decoration:none; }
        .landing-footer { border-top:1px solid rgba(148,163,184,.18); background:#041126; }
        .landing-footer__inner { display:grid; width:min(92%,1240px); grid-template-columns:1.7fr repeat(3,1fr); gap:2rem; margin:auto; padding:3.5rem 0 2.5rem; }
        .landing-footer__inner>div { display:grid; align-content:start; gap:.75rem; }
        .landing-footer__inner h2 { margin:0 0 .4rem; color:#fbbf24; font-size:.8rem; font-weight:800; letter-spacing:.12em; text-transform:uppercase; }
        .landing-footer__brand p { max-width:22rem; color:#94a3b8; font-size:.85rem; line-height:1.7; }
        .landing-footer__bottom { display:flex; width:min(92%,1240px); justify-content:space-between; gap:1rem; margin:auto; border-top:1px solid rgba(148,163,184,.16); padding:1.2rem 0; color:#94a3b8; font-size:.78rem; }
        @media(max-width:1180px) { .landing-header__inner { width:98%; gap:.6rem; } .landing-brand :global(img) { width:145px; } .landing-actions { display:none; } .landing-nav__item { font-size:.82rem; min-height:58px; } }
        @media(max-width:850px) { .landing-header__inner { min-height:78px; width:94%; } .landing-brand :global(img) { width:155px; height:48px; } .landing-nav { display:none; } .landing-mobile-menu { display:block; } .landing-footer__inner { grid-template-columns:repeat(2,minmax(0,1fr)); } }
        @media(max-width:520px) { .landing-footer__inner { grid-template-columns:1fr 1fr; gap:1.5rem 1rem; } .landing-footer__bottom { flex-direction:column; } }
      `}</style>
    </div>
  );
}
