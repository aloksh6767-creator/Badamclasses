"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, BookOpen, Bookmark, CalendarDays, ChartNoAxesColumnIncreasing,
  CircleHelp, ClipboardCheck, FileText, GraduationCap, LayoutDashboard,
  LogOut, Menu, Newspaper, PlayCircle, UserRound, X
} from "lucide-react";
import { getUser, logout } from "@/lib/auth";

const navGroups = [
  {
    title: "LEARN",
    items: [
      { label: "Overview", href: "/dashboard", Icon: LayoutDashboard },
      { label: "My Courses", href: "/dashboard?view=my-batches", Icon: GraduationCap },
      { label: "Live Classes", href: "/batches?mode=live", Icon: CalendarDays },
      { label: "Recorded Classes", href: "/batches?mode=recorded", Icon: PlayCircle },
      { label: "Mock Tests", href: "/mock-tests", Icon: ClipboardCheck },
      { label: "AI Tests", href: "/mock-tests", Icon: Activity },
      { label: "Daily Quiz", href: "/current-affairs", Icon: CircleHelp },
      { label: "Study Material", href: "/class-pdfs", Icon: FileText },
      { label: "Current Affairs", href: "/current-affairs", Icon: Newspaper }
    ]
  },
  {
    title: "YOUR PROGRESS",
    items: [
      { label: "Performance", href: "/results", Icon: ChartNoAxesColumnIncreasing },
      { label: "Watch History", href: "/dashboard#continue-learning-heading", Icon: PlayCircle },
      { label: "Bookmarks", href: "/wishlist", Icon: Bookmark },
      { label: "Certificates", href: "/profile", Icon: FileText },
      { label: "Profile", href: "/profile", Icon: UserRound }
    ]
  }
];

function Navigation({ onNavigate }) {
  const pathname = usePathname() || "/";
  return (
    <nav className="student-navigation" aria-label="Student navigation">
      {navGroups.map((group) => (
        <section key={group.title} className="student-nav-group">
          <p>{group.title}</p>
          {group.items.map(({ label, href, Icon }) => {
            const path = href.split("?")[0];
            const active = pathname === path || pathname.startsWith(path + "/");
            return (
              <Link key={label} href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={active ? "student-nav-link active" : "student-nav-link"}>
                <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </section>
      ))}
    </nav>
  );
}

export default function StudentAppChrome({ children }) {
  const [user, setUser] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname() || "/";

  useEffect(() => {
    setUser(getUser());
  }, [pathname]);

  const name = user?.name || "Student";
  const handleLogout = () => {
    logout();
    window.location.assign("/");
  };

  return (
    <div className="student-app">
      <aside className="student-sidebar">
        <Link href="/dashboard" className="student-app-brand">
          <Image src="/new-logo.webp" alt="" width={1536} height={1024} priority />
          <span><strong>BadamClasses</strong><small>Student workspace</small></span>
        </Link>
        <Navigation />
        <div className="student-sidebar-help"><CircleHelp size={18} /><span>Need help?</span><Link href="/contact">Contact support</Link></div>
      </aside>

      {mobileOpen ? (
        <div className="student-mobile-backdrop" onClick={() => setMobileOpen(false)}>
          <aside className="student-mobile-drawer" onClick={(event) => event.stopPropagation()}>
            <div className="student-mobile-drawer__head">
              <Link href="/dashboard" className="student-app-brand" onClick={() => setMobileOpen(false)}>
                <Image src="/new-logo.webp" alt="" width={1536} height={1024} />
                <span><strong>BadamClasses</strong><small>Student workspace</small></span>
              </Link>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close student menu"><X size={22} /></button>
            </div>
            <Navigation onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="student-app-main">
        <header className="student-topbar">
          <button type="button" className="student-menu-button" onClick={() => setMobileOpen(true)} aria-label="Open student menu"><Menu size={22} /></button>
          <div className="student-topbar__welcome"><span>STUDENT PORTAL</span><strong>Welcome back, {name.split(" ")[0]}</strong></div>
          <div className="student-topbar__actions">
            <Link href="/profile" aria-label="Open profile"><UserRound size={18} /><span>{name}</span></Link>
            <button type="button" onClick={handleLogout}><LogOut size={17} /><span>Log out</span></button>
          </div>
        </header>
        <main id="main-content" className="student-content">{children}</main>
        <nav className="student-bottom-nav" aria-label="Quick student navigation">
          <Link href="/dashboard"><LayoutDashboard size={18} /><span>Home</span></Link>
          <Link href="/dashboard?view=my-batches"><BookOpen size={18} /><span>Courses</span></Link>
          <Link href="/mock-tests"><ClipboardCheck size={18} /><span>Tests</span></Link>
          <Link href="/profile"><UserRound size={18} /><span>Profile</span></Link>
        </nav>
      </div>

      <style jsx>{`
        .student-app { min-height:100vh; background:#f3f6fb; color:#12203a; }
        .student-sidebar { position:fixed; inset:0 auto 0 0; z-index:45; display:flex; width:264px; flex-direction:column; border-right:1px solid #e2e8f0; background:#fff; padding:1.25rem 1rem; }
        .student-app-brand { display:flex; align-items:center; gap:.7rem; padding:.25rem .4rem 1.25rem; color:#0c1b36; text-decoration:none; }
        .student-app-brand :global(img) { width:46px; height:42px; object-fit:contain; }
        .student-app-brand span { display:grid; gap:.1rem; }
        .student-app-brand strong { font-size:.92rem; }
        .student-app-brand small { color:#75839a; font-size:.68rem; }
        .student-navigation { display:grid; gap:1.35rem; overflow-y:auto; padding:.35rem .15rem; }
        .student-nav-group { display:grid; gap:.25rem; }
        .student-nav-group > p { margin:.35rem .7rem .4rem; color:#8490a4; font-size:.62rem; font-weight:800; letter-spacing:.13em; }
        .student-nav-link { display:flex; min-height:42px; align-items:center; gap:.75rem; border-radius:11px; padding:.65rem .75rem; color:#516078; font-size:.8rem; font-weight:650; text-decoration:none; transition:background .16s ease,color .16s ease; }
        .student-nav-link:hover { background:#f2f5fb; color:#0b2146; }
        .student-nav-link.active { background:#eaf1ff; color:#174b9b; }
        .student-nav-link.active :global(svg) { color:#e99200; }
        .student-sidebar-help { display:grid; grid-template-columns:20px 1fr; gap:.35rem .5rem; align-items:center; margin-top:auto; border:1px solid #e7edf6; border-radius:14px; background:#f8faff; padding:.8rem; color:#53647e; font-size:.74rem; }
        .student-sidebar-help :global(svg) { color:#d98700; }
        .student-sidebar-help a { grid-column:2; color:#1b55a3; font-weight:700; text-decoration:none; }
        .student-app-main { min-height:100vh; margin-left:264px; }
        .student-topbar { position:sticky; top:0; z-index:35; display:flex; min-height:74px; align-items:center; justify-content:space-between; gap:1rem; border-bottom:1px solid #e5eaf2; background:rgba(255,255,255,.94); padding:0 2rem; backdrop-filter:blur(14px); }
        .student-topbar__welcome { display:grid; gap:.2rem; }
        .student-topbar__welcome span { color:#74839b; font-size:.59rem; font-weight:800; letter-spacing:.16em; }
        .student-topbar__welcome strong { color:#12203a; font-size:.95rem; }
        .student-topbar__actions { display:flex; align-items:center; gap:.55rem; }
        .student-topbar__actions a,.student-topbar__actions button { display:inline-flex; min-height:39px; align-items:center; gap:.45rem; border:1px solid #e2e8f0; border-radius:10px; background:white; padding:0 .75rem; color:#33445e; font-size:.74rem; font-weight:700; text-decoration:none; cursor:pointer; }
        .student-topbar__actions :global(svg) { color:#d98700; }
        .student-content { min-height:calc(100vh - 74px); }
        .student-menu-button,.student-mobile-backdrop,.student-bottom-nav { display:none; }
        @media (max-width:900px) {
          .student-sidebar { display:none; }
          .student-app-main { margin-left:0; }
          .student-topbar { min-height:66px; padding:0 1rem; }
          .student-menu-button { display:grid; width:40px; height:40px; place-items:center; border:1px solid #e2e8f0; border-radius:10px; background:#fff; color:#263b5e; }
          .student-topbar__welcome { margin-right:auto; }
          .student-topbar__actions a { width:40px; justify-content:center; padding:0; }
          .student-topbar__actions a span,.student-topbar__actions button span { display:none; }
          .student-topbar__actions button { width:40px; justify-content:center; padding:0; }
          .student-mobile-backdrop { position:fixed; inset:0; z-index:80; display:block; background:rgba(3,12,29,.55); }
          .student-mobile-drawer { display:flex; width:min(86vw,310px); height:100%; flex-direction:column; overflow:auto; background:#fff; padding:1rem; box-shadow:18px 0 60px rgba(0,0,0,.2); }
          .student-mobile-drawer__head { display:flex; align-items:flex-start; justify-content:space-between; }
          .student-mobile-drawer__head > button { display:grid; width:38px; height:38px; place-items:center; border:1px solid #e2e8f0; border-radius:10px; background:#fff; color:#233754; }
        }
        @media (max-width:640px) {
          .student-topbar__welcome strong { font-size:.85rem; }
          .student-content { min-height:calc(100vh - 66px); padding-bottom:68px; }
          .student-bottom-nav { position:fixed; right:0; bottom:0; left:0; z-index:40; display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); border-top:1px solid #e2e8f0; background:rgba(255,255,255,.97); padding:.35rem max(.5rem,env(safe-area-inset-right)) calc(.35rem + env(safe-area-inset-bottom)) max(.5rem,env(safe-area-inset-left)); backdrop-filter:blur(14px); }
          .student-bottom-nav a { display:grid; min-height:48px; place-content:center; justify-items:center; gap:.15rem; color:#60718c; font-size:.58rem; font-weight:700; text-decoration:none; }
          .student-bottom-nav :global(svg) { color:#d98700; }
        }
        @media (prefers-reduced-motion:reduce) { .student-nav-link { transition:none; } }
      `}</style>
    </div>
  );
}
