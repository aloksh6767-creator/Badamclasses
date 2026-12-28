import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bell, BookOpen, Headphones, Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { siteContact } from "@/lib/siteContact";

const linkGroups = [
  {
    title: "Quick Links",
    links: [
      { label: "Home", href: "/" },
      { label: "About Us", href: "/about" },
      { label: "Courses", href: "/courses" },
      { label: "Free Courses", href: "/courses" },
      { label: "Test Series", href: "/mock-tests" },
      { label: "Current Affairs", href: "/current-affairs" },
      { label: "Results", href: "/results" },
      { label: "Contact Us", href: "/contact" }
    ]
  },
  {
    title: "Learn",
    links: [
      { label: "Paid Courses", href: "/courses" },
      { label: "Free Courses", href: "/courses" },
      { label: "Live Classes", href: "/courses" },
      { label: "Mock Tests", href: "/mock-tests" },
      { label: "Video Lectures", href: "/courses" },
      { label: "PDF Notes", href: "/courses" },
      { label: "E-Books", href: "/courses" },
      { label: "Free Resources", href: "/current-affairs" }
    ]
  },
  {
    title: "Legal & Help",
    links: [
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Refund Policy", href: "/refund-policy" },
      { label: "Payment Policy", href: "/payment-policy" },
      { label: "Course Access", href: "/course-access-policy" },
      { label: "Help & Contact", href: "/contact" }
    ]
  }
];

function SocialLink({ href, label, children, tone }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
      className={`grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/[.06] transition hover:-translate-y-0.5 hover:border-amber-400/60 hover:bg-amber-400/10 ${tone}`}>
      {children}
    </a>
  );
}

function InstagramIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.7"/><circle cx="17.7" cy="6.5" r=".8" fill="currentColor" stroke="none"/></svg>;
}

function YouTubeIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="currentColor"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2a31 31 0 0 0 0 9.6 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 0-9.6ZM9.7 15.5v-7l6 3.5-6 3.5Z"/></svg>;
}

export default function Footer() {
  return (
    <footer id="contact" className="relative isolate overflow-hidden border-t border-blue-500/25 bg-[radial-gradient(ellipse_at_50%_0%,rgba(0,91,255,.2),transparent_48%),linear-gradient(145deg,#061b45_0%,#020b22_55%,#06183b_100%)] text-slate-200">
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 top-32 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-blue-600/15 blur-3xl" />
      <div className="relative mx-auto w-[92%] max-w-7xl pb-6 pt-7 sm:pb-7 sm:pt-10">
        <div className="relative mb-9 flex flex-col gap-4 overflow-hidden rounded-full border border-blue-500/80 bg-[#061b45]/90 px-5 py-4 shadow-[0_0_28px_rgba(0,104,255,.18)] sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-8 sm:py-3">
          <div aria-hidden="true" className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_9px_2px_rgba(0,191,255,.55)]" />
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-amber-400/10 text-amber-300 sm:h-14 sm:w-14"><BookOpen size={28} /></span>
            <div>
              <h2 className="font-display text-base font-bold text-white sm:text-xl">Start Your Preparation Journey with <span className="text-amber-400">Badam Singh Classes</span></h2>
              <p className="mt-1 text-xs text-blue-200 sm:text-sm">Access Live Classes, Mock Tests, Study Material &amp; More</p>
            </div>
          </div>
          <Link href="/courses" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-5 font-bold text-blue-950 shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">
            Explore Courses <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid gap-x-7 gap-y-9 md:grid-cols-2 lg:grid-cols-[1.45fr_.8fr_.8fr_.95fr_1.12fr] lg:gap-7">
          <section aria-labelledby="footer-brand-heading" className="lg:border-r lg:border-blue-500/50 lg:pr-7">
            <Link href="/" className="inline-flex rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300" aria-label="Badam Singh Classes home">
              <Image src="/new-logo.webp" alt="Badam Singh Classes" width={420} height={160} className="h-auto w-64 object-contain object-left sm:w-72" />
            </Link>
            <h2 id="footer-brand-heading" className="sr-only">About Badam Singh Classes</h2>
            <p className="mt-3 max-w-sm text-sm leading-6 text-blue-100/75">A next-generation learning platform for SSC, Railway, Banking, Police and other government exam aspirants. Learn with focus, practice with purpose, and move closer to your goal.</p>
            <div className="mt-5 grid gap-3">
              {siteContact.whatsapp && <a href={`https://wa.me/${siteContact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 text-sm text-blue-100/80 transition hover:text-emerald-300"><span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-500 text-white"><MessageCircle size={18} /></span><span><span className="block text-xs text-blue-200/65">WhatsApp</span><span className="font-semibold text-white">{siteContact.whatsappDisplay}</span></span></a>}
              {siteContact.email && <a href={`mailto:${siteContact.email}`} className="inline-flex items-center gap-3 text-sm text-blue-100/80 transition hover:text-amber-300"><span className="grid h-9 w-9 place-items-center rounded-full bg-blue-600 text-white"><Mail size={17} /></span><span className="min-w-0"><span className="block text-xs text-blue-200/65">Email</span><span className="break-all font-semibold text-white">{siteContact.email}</span></span></a>}
              {!siteContact.email && <Link href="/contact" className="inline-flex items-center gap-3 text-sm text-blue-100/80 transition hover:text-amber-300"><span className="grid h-9 w-9 place-items-center rounded-full bg-blue-600 text-white"><Phone size={17} /></span><span><span className="block text-xs text-blue-200/65">Contact</span><span className="font-semibold text-white">Talk to our team</span></span></Link>}
            </div>
          </section>

          {linkGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="mb-3 border-b border-blue-500/50 pb-2 text-lg font-bold text-amber-400"><span className="block h-0.5 w-14 translate-y-[2.45rem] bg-amber-400" />{group.title}</h2>
              <ul className="grid gap-2">
                {group.links.map((item) => <li key={item.label}><Link href={item.href} className="group inline-flex min-h-7 items-start gap-2 text-sm text-slate-100/90 transition hover:text-amber-300"><span aria-hidden="true" className="font-bold text-amber-400 transition group-hover:translate-x-0.5">›</span>{item.label}</Link></li>)}
              </ul>
            </nav>
          ))}

          <section aria-labelledby="footer-updates-heading" className="rounded-[1.6rem] border border-blue-500/70 bg-blue-950/45 p-5 shadow-[0_0_25px_rgba(0,91,255,.12)]">
            <h2 id="footer-updates-heading" className="flex items-center gap-3 text-lg font-bold text-white"><Bell className="fill-amber-400 text-amber-400" size={22} /> Get Updates</h2>
            <p className="mt-4 text-sm leading-5 text-blue-100/70">Stay up to date with new courses, offers and learning resources.</p>
            <Link href="/contact" className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-4 text-sm font-bold text-blue-950 transition hover:brightness-105">Contact our team <ArrowRight size={17} /></Link>
            <div className="my-4 flex items-center gap-3 text-xs text-blue-200/70"><span className="h-px flex-1 bg-blue-600/70" />Follow Us<span className="h-px flex-1 bg-blue-600/70" /></div>
            <div className="flex flex-wrap gap-2.5">
              <SocialLink href="https://www.youtube.com/@badamsinghclasses7558" label="Badam Singh Classes on YouTube" tone="text-red-300"><YouTubeIcon /></SocialLink>
              <SocialLink href="https://www.instagram.com/badamsinghclassesgwalior/" label="Badam Singh Classes on Instagram" tone="text-pink-300"><InstagramIcon /></SocialLink>
              {siteContact.whatsapp && <SocialLink href={`https://wa.me/${siteContact.whatsapp}`} label="Chat with Badam Singh Classes on WhatsApp" tone="text-emerald-300"><MessageCircle size={19} /></SocialLink>}
            </div>
          </section>
        </div>

        <div className="mt-7 grid gap-3 rounded-full border border-blue-700/45 bg-blue-950/35 px-5 py-3 sm:grid-cols-3 sm:items-center sm:px-7">
          <div className="flex items-center justify-center gap-2 text-sm text-blue-100/85 sm:justify-start"><ShieldCheck className="text-amber-400" size={22} /><span><strong className="text-white">Trusted learning</strong><span className="hidden sm:inline"> · quality preparation</span></span></div>
          <div className="flex items-center justify-center gap-2 text-sm text-blue-100/85"><BookOpen className="text-amber-400" size={22} /><span><strong className="text-white">Expert guidance</strong><span className="hidden sm:inline"> · exam focused</span></span></div>
          <div className="flex items-center justify-center gap-2 text-sm text-blue-100/85 sm:justify-end"><Headphones className="text-amber-400" size={22} /><span><strong className="text-white">Student support</strong><span className="hidden sm:inline"> · here to help</span></span></div>
        </div>

        <div className="mt-5 flex flex-col gap-2 border-t border-blue-700/45 pt-4 text-center text-sm text-blue-100/70 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} <span className="font-semibold text-amber-400">Badam Singh Classes</span>. All rights reserved.</p>
          <p>Made with <span className="text-rose-500" aria-label="love">♥</span> in India</p>
        </div>
      </div>
    </footer>
  );
}

