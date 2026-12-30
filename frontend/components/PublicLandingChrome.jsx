"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getToken, getUser } from "@/lib/auth";

const links = [
  { label: "Home", href: "/" },
  { label: "Courses", href: "/courses" },
  { label: "Batches", href: "/batches" },
  { label: "Mock Tests", href: "/mock-tests" },
  { label: "Current Affairs", href: "/current-affairs" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" }
];

export default function PublicLandingChrome({ children }) {
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    setHasSession(Boolean(getToken() && getUser()));
  }, []);

  return (
    <div className="public-landing">
      <header className="landing-header">
        <div className="landing-header__inner">
          <Link href="/" className="landing-brand" aria-label="Badam Singh Classes home">
            <Image src="/new-logo.webp" alt="" width={1536} height={1024} priority />
            <span><strong>Badam Singh Classes</strong><small>Government Exam Preparation</small></span>
          </Link>
          <nav className="landing-nav" aria-label="Public navigation">
            {links.map((item) => <Link key={item.label} href={item.href}>{item.label}</Link>)}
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
              <Image src="/new-logo.webp" alt="" width={1536} height={1024} />
              <span><strong>Badam Singh Classes</strong><small>Government Exam Preparation</small></span>
            </Link>
            <p>Prepare with expert guidance, quality learning resources and exam-focused practice.</p>
          </div>
          <div><h2>Explore</h2>{links.slice(1, 5).map((item) => <Link key={item.label} href={item.href}>{item.label}</Link>)}</div>
          <div><h2>Support</h2><Link href="/about">About Us</Link><Link href="/contact">Contact</Link><Link href="/faq">FAQs</Link></div>
          <div><h2>Policies</h2><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms &amp; Conditions</Link><Link href="/refund-policy">Refund Policy</Link></div>
        </div>
        <div className="landing-footer__bottom"><span>© {new Date().getFullYear()} BadamClasses. All rights reserved.</span><Link href="/login">Student Login</Link></div>
      </footer>
      <style jsx>{`
        .public-landing { min-height: 100vh; color: #f8fafc; background: #06152e; }
        .landing-header { position: sticky; top: 0; z-index: 60; border-bottom: 1px solid rgba(148,163,184,.15); background: rgba(4,17,39,.93); backdrop-filter: blur(18px); }
        .landing-header__inner { display: flex; width: min(94%, 1320px); min-height: 76px; margin: auto; align-items: center; justify-content: space-between; gap: 1.25rem; }
        .landing-brand { display: inline-flex; min-width: max-content; align-items: center; gap: .65rem; color: white; text-decoration: none; }
        .landing-brand :global(img) { width: 48px; height: 44px; object-fit: contain; }
        .landing-brand span { display: grid; gap: .1rem; }
        .landing-brand strong { font-size: .95rem; line-height: 1.2; }
        .landing-brand small { color: #cbd5e1; font-size: .66rem; }
        .landing-nav { display: flex; align-items: center; justify-content: center; gap: clamp(.65rem, 1.5vw, 1.5rem); }
        .landing-nav a, .landing-footer a { color: #e2e8f0; font-size: .83rem; text-decoration: none; transition: color .18s ease; }
        .landing-nav a:hover, .landing-footer a:hover { color: #ffb719; }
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
        @media (max-width: 1080px) { .landing-nav { gap: .7rem; } .landing-nav a { font-size: .75rem; } .landing-brand strong { font-size: .82rem; } .landing-actions { gap: .4rem; } .landing-login, .landing-register { padding: 0 .85rem; } }
        @media (max-width: 850px) { .landing-nav, .landing-actions { display: none; } .landing-mobile-menu { display: block; } .landing-footer__inner { grid-template-columns: repeat(2, minmax(0,1fr)); } }
        @media (max-width: 520px) { .landing-header__inner { min-height: 66px; } .landing-brand :global(img) { width: 40px; height: 40px; } .landing-footer__inner { grid-template-columns: 1fr 1fr; gap: 1.5rem 1rem; padding-top: 2rem; } .landing-footer__brand { grid-column: 1 / -1; } .landing-footer__bottom { flex-wrap: wrap; font-size: .7rem; } }
        @media (prefers-reduced-motion: reduce) { .landing-login, .landing-register, .landing-nav a, .landing-footer a { transition: none; } }
      `}</style>
    </div>
  );
}
