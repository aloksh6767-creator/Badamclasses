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
        .landing-header { position: sticky; top: 0; z-index: 60; border-bottom: 1px solid rgba(148,163,184,.15); background: rgba(4,17,39,.93); backdrop-filter: blur(18px); }
        .landing-header__inner { display: flex; width: min(96%, 1560px); min-height: 104px; margin: auto; align-items: center; justify-content: space-between; gap: 1.25rem; }
        .landing-brand { display: inline-flex; min-width: max-content; align-items: center; gap: .65rem; color: white; text-decoration: none; }
        .landing-brand :global(img) { width: 210px; height: 56px; object-fit: cover; object-position: center 52%; display: block; }
        
        .landing-nav { display: flex; flex: 1 1 auto; min-width: 0; align-items: center; justify-content: center; gap: clamp(.55rem, 1.1vw, 1.1rem); }
        .landing-nav__item { display: inline-flex; min-height: 76px; flex: 1 1 0; align-items: center; justify-content: center; gap: clamp(.55rem, .9vw, 1rem); border: 1px solid rgba(69,132,221,.55); border-radius: 24px; padding: .8rem clamp(.75rem, 1.15vw, 1.35rem); background: linear-gradient(180deg,rgba(10,25,51,.96),rgba(3,13,32,.98)); color: #f7faff; font-size: clamp(.9rem,1.18vw,1.22rem); font-weight: 800; text-decoration: none; white-space: nowrap; box-shadow: inset 0 1px rgba(255,255,255,.04); transition: transform .2s ease,border-color .2s ease,background .2s ease,box-shadow .2s ease; }
        .landing-nav__item svg { flex: 0 0 auto; width: clamp(25px,2.15vw,32px); height: clamp(25px,2.15vw,32px); color: #e4efff; filter: drop-shadow(0 0 4px rgba(86,153,255,.35)); }
        .landing-nav__item:hover { transform: translateY(-2px); border-color: #8bc2ff; background: rgba(20,55,110,.55); box-shadow: 0 0 20px rgba(37,99,235,.22); }
        .landing-nav__item.is-active { border-color: #3694ff; background: linear-gradient(135deg,#0878ff,#174edb 58%,#1038a7); box-shadow: 0 0 10px rgba(29,116,255,.62),0 0 26px rgba(29,116,255,.3),inset 0 1px rgba(255,255,255,.28); }
        .landing-nav__item.is-active svg { color: #fff; }
        .landing-footer a { color: #e2e8f0; font-size: .83rem; text-decoration: none; transition: color .18s ease; }
        .landing-footer a:hover { color: #ffb719; }
        .landing-actions { display: flex; align-items: center; gap: .6rem; }
        .landing-login, .landing-register { display: inline-flex; min-height: 42px; align-items: center; justify-content: center; border-radius: 999px; padding: 0 1.2rem; font-size: .82rem; font-weight: 750; text-decoration: none; transition: transform .18s ease, background .18s ease; }
        .landing-login { border: 1px solid rgba(203,213,225,.6); color: #fff; }
        .landing-register { background: #ffb719; color: #071126; }
        .landing-login:hover, .landing-register:hover { transform: translateY(-1px); }
        .landing-mobile-menu { display: none; position: relative; }
        .landing-mobile-menu summary { display: grid; width: 42px; height: 42px; align-content: center; gap: 5px; border: 1px solid rgba(203,213,225,.35); border-radius: 12px; padding: 0 10px; list-style: none; cursor: pointer; }
        .landing-mobile-menu summary::-webkit-details-marker { display: none; }
        .landing-mobile-menu summary span { height: 2px; border-radius: 2px; background: white; }
        .landing-mobile-menu nav { position: absolute; top: calc(100% + 12px); right: 0; display: grid; width: min(86vw, 300px); gap: .2rem; border: 1px solid rgba(148,163,184,.22); border-radius: 16px; background: #081a36; padding: .65rem; box-shadow: 0 20px 60px rgba(0,0,0,.38); }
        .landing-mobile-menu nav a { border-radius: 10px; padding: .75rem; color: #e2e8f0; text-decoration: none; }
        .landing-mobile-menu nav a:hover { background: rgba(255,183,25,.12); color: #ffcc4d; }
        .landing-footer { border-top: 1px solid rgba(148,163,184,.18); background: #041126; }
        .landing-footer__inner { display: grid; width: min(92%, 1240px); grid-template-columns: 1.7fr repeat(3, 1fr); gap: 2rem; margin: auto; padding: 3rem 0 2.4rem; }
        .landing-footer__inner > div:not(:first-child) { display: grid; align-content: start; justify-items: start; gap: .65rem; }
        .landing-footer h2 { margin: 0 0 .25rem; color: white; font-size: .9rem; }
        .landing-footer__brand p { max-width: 300px; margin: .85rem 0 0; color: #aab8ce; font-size: .8rem; line-height: 1.7; }
        .landing-footer__bottom { display: flex; width: min(92%, 1240px); justify-content: space-between; gap: 1rem; border-top: 1px solid rgba(148,163,184,.16); margin: auto; padding: 1rem 0; color: #aab8ce; font-size: .75rem; }
        @media (max-width: 1180px) { .landing-header__inner { gap: .65rem; min-height: 88px; } .landing-brand :global(img) { width: 170px; height: 48px; } .landing-nav { gap: .4rem; } .landing-nav__item { min-height: 62px; padding: .55rem .55rem; font-size: .78rem; border-radius: 18px; } .landing-nav__item svg { width: 23px; height: 23px; } .landing-actions { gap: .3rem; } .landing-login, .landing-register { padding: 0 .7rem; font-size: .75rem; } }
        @media (max-width: 900px) { .landing-nav, .landing-actions { display: none; } .landing-mobile-menu { display: block; } .landing-footer__inner { grid-template-columns: repeat(2, minmax(0,1fr)); } }
        @media (max-width: 520px) { .landing-header__inner { min-height: 66px; } .landing-brand :global(img) { width: 165px; height: 44px; } .landing-footer__inner { grid-template-columns: 1fr 1fr; gap: 1.5rem 1rem; padding-top: 2rem; } .landing-footer__brand { grid-column: 1 / -1; } .landing-footer__bottom { flex-wrap: wrap; font-size: .7rem; } }
        @media (prefers-reduced-motion: reduce) { .landing-login, .landing-register,.landing-nav__item, .landing-footer a { transition: none; } }
      `}</style>
    </div>
  );
}
