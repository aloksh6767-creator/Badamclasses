"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { getUser, isAdminUser, logout } from "@/lib/auth";
import { getUserScopedStorageEventName, readUserScopedString } from "@/lib/userScopedStorage";
import { BookOpen, CalendarDays, ChartNoAxesColumnIncreasing, ChevronRight, House, LibraryBig, Mail, Menu, Newspaper, X } from "lucide-react";
import styles from "./Navbar.module.css";

const menuItems = [
  { label: "Home", href: "/", Icon: House },
  { label: "Courses", href: "/courses", Icon: BookOpen },
  { label: "Badam TestRank", href: "https://badamtestranker.vercel.app/test-rank", Icon: ChartNoAxesColumnIncreasing },
  { label: "AI Planner", href: "/exam-planner", Icon: CalendarDays },
  { label: "Current Affairs", href: "/current-affairs", Icon: Newspaper },
  { label: "Study Material", href: "/class-pdfs", Icon: LibraryBig },
  { label: "Results", href: "/results", Icon: ChartNoAxesColumnIncreasing },
  { label: "Contact", href: "/contact", Icon: Mail }
];

const primaryMenuItems = [
  { label: "Home", href: "/", Icon: House },
  { label: "Courses", href: "/courses", Icon: BookOpen },
  { label: "Test Series", href: "/mock-tests", Icon: ChartNoAxesColumnIncreasing },
  { label: "Study Material", href: "/class-pdfs", Icon: LibraryBig },
  { label: "Free Resources", href: "/current-affairs", Icon: Newspaper }
];

const AVATAR_KEY = "bsc_avatar";

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [avatar, setAvatar] = useState("");
  const profileRef = useRef(null);

  useEffect(() => {
    const syncNavbarState = () => {
      const saved = typeof window !== "undefined" ? localStorage.getItem("bsc_theme") : null;
      const initial = saved || "dark";
      setTheme(initial);
      document.documentElement.classList.toggle("theme-light", initial === "light");
      setUser(getUser());
      setAvatar(readUserScopedString(AVATAR_KEY, ""));
    };

    syncNavbarState();

    window.addEventListener("storage", syncNavbarState);
    window.addEventListener(getUserScopedStorageEventName(), syncNavbarState);
    return () => {
      window.removeEventListener("storage", syncNavbarState);
      window.removeEventListener(getUserScopedStorageEventName(), syncNavbarState);
    };
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${scrollbarWidth}px`;
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const profileLabel = useMemo(() => {
    if (!user?.name) return "Profile";
    return user.name.split(" ")[0];
  }, [user]);

  const isAdmin = isAdminUser(user);
  const isActivePath = (href) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("theme-light", next === "light");
    localStorage.setItem("bsc_theme", next);
  };

  const handleLogout = () => {
    logout();
    setUser(null);
    setProfileOpen(false);
    window.location.href = "/";
  };

  return (
    <header className="app-header animate-nav sticky top-0 z-40 border-b border-white/10 bg-[#07122a]/90 backdrop-blur-xl">
      <div className="mx-auto flex w-[94%] max-w-7xl items-center justify-between gap-4 py-3">
        <Link href="/" className="logo-light-wrap flex items-center gap-3">
          <span className="logo-border-track" />
          <span className="logo-light-orbit">
            <span className="logo-light-dot" />
          </span>
          <Image
            src="/new-logo.webp"
            alt="Badam Singh Classes Logo"
            width={1536}
            height={1024}
            sizes="100px"
            priority
            fetchPriority="high"
            className="relative z-10 h-12 w-auto max-w-[220px] rounded-md object-contain sm:h-14 sm:max-w-[260px]"
          />
        </Link>

        <nav className={styles.desktopNav} aria-label="Primary navigation">
          {primaryMenuItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActivePath(item.href) ? "page" : undefined}
              className={`${styles.navItem} ${isActivePath(item.href) ? styles.active : ""}`}
            >
              <item.Icon className={styles.navIcon} size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>{item.label}</span>
              <span className={styles.underline} aria-hidden="true" />
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 xl:flex">
          <button onClick={toggleTheme} className="btn-anim rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-slate-100">
            {theme === "dark" ? "Light" : "Dark"}
          </button>

          <Link
            href="/dashboard"
            className="btn-light-wrap btn-anim relative overflow-hidden rounded-lg border border-orange-300/50 bg-orange-500/15 px-3 py-2 text-xs font-semibold text-orange-100 transition hover:bg-orange-500/25"
          >
            <span className="btn-light-sweep" />
            <span className="relative z-10">My Courses</span>
          </Link>

          {isAdmin ? (
            <Link
              href="/admin"
              className="btn-light-wrap btn-anim relative overflow-hidden rounded-lg border border-cyan-300/40 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-400/20"
            >
              <span className="btn-light-sweep" />
              <span className="relative z-10">Admin</span>
            </Link>
          ) : null}

          {user ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="btn-light-wrap btn-anim relative flex items-center gap-2 overflow-hidden rounded-lg border border-cyan-300/40 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-100"
              >
                <span className="btn-light-sweep" />
                {avatar ? (
                  <img src={avatar} alt="Avatar" className="relative z-10 h-6 w-6 rounded-full object-cover" />
                ) : (
                  <span className="relative z-10">{"\u{1F464}"}</span>
                )}
                <span className="relative z-10">{profileLabel}</span>
              </button>

              {profileOpen ? (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-white/15 bg-[#081633]/95 p-2 shadow-2xl">
                  <div className="mb-2 border-b border-white/10 px-2 pb-2">
                    <p className="text-xs font-semibold text-white">{user.name}</p>
                    <p className="text-xs text-slate-300">{user.email}</p>
                  </div>
                  <Link href="/profile" onClick={() => setProfileOpen(false)} className="block rounded-lg px-3 py-2 text-xs text-slate-200 hover:bg-white/10">My Profile</Link>
                  <Link href="/dashboard" onClick={() => setProfileOpen(false)} className="block rounded-lg px-3 py-2 text-xs text-slate-200 hover:bg-white/10">My Courses</Link>
                  <Link href="/wishlist" onClick={() => setProfileOpen(false)} className="block rounded-lg px-3 py-2 text-xs text-slate-200 hover:bg-white/10">Wishlist</Link>
                  {isAdmin ? (
                    <>
                      <Link href="/admin" onClick={() => setProfileOpen(false)} className="block rounded-lg px-3 py-2 text-xs text-orange-200 hover:bg-orange-500/20">
                        Admin Panel
                      </Link>
                      <Link href="/admin#new-course" onClick={() => setProfileOpen(false)} className="block rounded-lg px-3 py-2 text-xs text-cyan-200 hover:bg-cyan-500/20">
                        Upload Course
                      </Link>
                      <Link href="/admin#manage-courses" onClick={() => setProfileOpen(false)} className="block rounded-lg px-3 py-2 text-xs text-rose-200 hover:bg-rose-500/20">
                        Manage Courses
                      </Link>
                    </>
                  ) : null}
                  <button onClick={handleLogout} className="mt-1 block w-full rounded-lg px-3 py-2 text-left text-xs text-rose-200 hover:bg-rose-500/20">Logout</button>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="btn-light-wrap btn-anim relative overflow-hidden rounded-lg border border-white/25 px-3 py-2 text-xs font-semibold text-white transition hover:border-orange-300"
              >
                <span className="btn-light-sweep" />
                <span className="relative z-10">Login</span>
              </Link>
              <Link
                href="/signup"
                className="btn-light-wrap btn-anim relative overflow-hidden rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-orange-400"
              >
                <span className="btn-light-sweep" />
                <span className="relative z-10">Register</span>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-drawer"
          className="btn-anim inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/5 text-slate-100 xl:hidden"
        >
          <span className="sr-only">{mobileOpen ? "Close navigation" : "Open navigation"}</span>
          {mobileOpen ? <X size={24} strokeWidth={1.8} aria-hidden="true" /> : <Menu size={24} strokeWidth={1.8} aria-hidden="true" />}
        </button>
      </div>

      <nav className={styles.mobileNav} aria-label="Primary navigation">
        {primaryMenuItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            aria-current={isActivePath(item.href) ? "page" : undefined}
            className={`${styles.navItem} ${styles.mobileItem} ${isActivePath(item.href) ? styles.active : ""}`}
          >
            <item.Icon className={styles.navIcon} size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>{item.label}</span>
            <span className={styles.underline} aria-hidden="true" />
          </Link>
        ))}
      </nav>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-slate-950/55 backdrop-blur-[2px]"
          />
          <div
            id="mobile-navigation-drawer"
            className="absolute right-3 top-3 flex max-h-[calc(100dvh-1.5rem)] w-[min(21rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-indigo-200/15 bg-[#0b1220]/95 shadow-[0_24px_80px_rgba(0,0,0,0.45)] ring-1 ring-white/10"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-200">Menu</p>
                <p className="truncate text-sm font-semibold text-white">{user?.name || "BadamClasses"}</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-lg leading-none text-white"
              >
                <X size={24} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto px-3 py-3">
              <div className="mb-3 grid grid-cols-2 gap-2">
                <button onClick={toggleTheme} className="btn-anim rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-100">
                  {theme === "dark" ? "Light Mode" : "Dark Mode"}
                </button>
                <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="btn-anim rounded-xl border border-orange-300/40 bg-orange-500/15 px-3 py-2 text-center text-xs font-semibold text-orange-100">
                  My Courses
                </Link>
                {user ? (
                  <button onClick={handleLogout} className="btn-anim rounded-xl border border-rose-300/35 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-100">Logout</button>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMobileOpen(false)} className="btn-anim rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-center text-xs font-semibold text-white">Login</Link>
                    <Link href="/signup" onClick={() => setMobileOpen(false)} className="btn-anim rounded-xl bg-orange-500 px-3 py-2 text-center text-xs font-semibold text-white">Register</Link>
                  </>
                )}
                {user && isAdmin ? (
                  <>
                    <Link href="/admin" onClick={() => setMobileOpen(false)} className="btn-anim rounded-xl border border-orange-300/40 bg-orange-500/15 px-3 py-2 text-center text-xs font-semibold text-orange-100">
                      Admin
                    </Link>
                    <Link href="/admin#manage-courses" onClick={() => setMobileOpen(false)} className="btn-anim rounded-xl border border-rose-300/35 bg-rose-500/10 px-3 py-2 text-center text-xs font-semibold text-rose-100">
                      Manage
                    </Link>
                  </>
                ) : null}
              </div>

              <nav className="grid gap-1.5">
                {menuItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={isActivePath(item.href) ? "page" : undefined}
                    className={`flex min-h-12 items-center justify-between rounded-xl border px-3 py-2.5 text-sm font-medium transition hover:border-indigo-300/50 hover:bg-indigo-500/10 ${isActivePath(item.href) ? "border-indigo-300/45 bg-indigo-500/15 text-white" : "border-white/10 bg-white/[0.04] text-slate-100"}`}
                  >
                    <span className="inline-flex items-center gap-3"><item.Icon size={24} strokeWidth={1.8} aria-hidden="true" />{item.label}</span>
                    <ChevronRight size={16} className="text-slate-500" aria-hidden="true" />
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}

