import Link from "next/link";
import { ArrowRight, BookOpen, MessageCircle } from "lucide-react";
import { siteContact } from "@/lib/siteContact";

const quickLinks = [
  { label: "About Us", href: "/about" },
  { label: "Courses", href: "/courses" },
  { label: "Batches", href: "/batches" },
  { label: "Mock Tests", href: "/mock-tests" },
  { label: "Current Affairs", href: "/current-affairs" },
  { label: "Results", href: "/results" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Refund Policy", href: "/refund-policy" },
  { label: "Payment Policy", href: "/payment-policy" },
  { label: "Course Access", href: "/course-access-policy" }
];

function InstagramIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.7"/><circle cx="17.7" cy="6.5" r=".8" fill="currentColor" stroke="none"/></svg>;
}

function YouTubeIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M21 8.2a3 3 0 0 0-2.1-2.1C17 5.6 12 5.6 12 5.6s-5 0-6.9.5A3 3 0 0 0 3 8.2a31.3 31.3 0 0 0 0 7.6 3 3 0 0 0 2.1 2.1c1.9.5 6.9.5 6.9.5s5 0 6.9-.5a3 3 0 0 0 2.1-2.1 31.3 31.3 0 0 0 0-7.6Z"/><path d="m10 9.4 5 2.6-5 2.6V9.4Z" fill="currentColor" stroke="none"/></svg>;
}

function SocialLink({ href, label, children, tone }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={`inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 px-3 text-sm text-slate-300 transition hover:border-orange-300/70 hover:bg-orange-500/10 hover:text-white ${tone}`}>{children}</a>;
}

export default function Footer() {
  return (
    <footer id="contact" className="relative border-t border-white/10 bg-[#071126] text-slate-300">
      <div className="mx-auto w-[94%] max-w-7xl py-7 sm:py-9">
        <div className="mb-7 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0b1630] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-orange-300/20 bg-orange-500/10 text-orange-300"><BookOpen size={20} /></span>
            <div>
              <p className="font-display text-sm font-semibold text-white sm:text-base">Start your preparation with <span className="text-orange-300">BadamClasses</span></p>
              <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">Courses, practice and guidance for your next exam.</p>
            </div>
          </div>
          <Link href="/courses" className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white transition hover:bg-orange-400 sm:self-auto">Explore Courses <ArrowRight size={16} /></Link>
        </div>

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-[1.1fr_1.5fr_1fr] lg:gap-12">
          <section aria-labelledby="footer-brand-heading">
            <h2 id="footer-brand-heading" className="font-display text-lg font-semibold text-white">BadamClasses</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">Smart preparation platform for SSC, Railway, Banking and State exam aspirants.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {siteContact.whatsapp && <a href={`https://wa.me/${siteContact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/5 px-3 text-xs font-medium text-slate-300 transition hover:border-emerald-300/50 hover:text-emerald-200"><MessageCircle size={15} /> WhatsApp {siteContact.whatsappDisplay}</a>}
              <Link href="/contact" className="inline-flex min-h-9 items-center rounded-lg border border-white/15 px-3 text-xs font-medium text-slate-300 transition hover:border-orange-300/60 hover:text-white">Contact Page</Link>
            </div>
          </section>

          <nav aria-label="Quick links">
            <h2 className="mb-3 text-sm font-semibold text-white">Quick Links</h2>
            <ul className="grid grid-cols-2 gap-x-5 gap-y-2">
              {quickLinks.map((item) => <li key={item.label}><Link href={item.href} className="text-sm text-slate-400 transition hover:text-orange-300">{item.label}</Link></li>)}
            </ul>
          </nav>

          <section aria-labelledby="footer-social-heading">
            <h2 id="footer-social-heading" className="mb-3 text-sm font-semibold text-white">Social Media</h2>
            <div className="flex flex-wrap gap-2">
              <SocialLink href="https://www.instagram.com/badamsinghclassesgwalior/" label="Open Badam Singh Classes on Instagram" tone="hover:text-pink-200"><InstagramIcon />Instagram</SocialLink>
              <SocialLink href="https://www.youtube.com/@badamsinghclasses7558" label="Open Badam Singh Classes on YouTube" tone="hover:text-red-200"><YouTubeIcon />YouTube</SocialLink>
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">Follow us for class updates, exam news and new resources.</p>
          </section>
        </div>

        <div className="mt-7 flex flex-col gap-2 border-t border-white/10 pt-4 text-center text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <p>© {new Date().getFullYear()} <span className="font-semibold text-slate-300">BadamClasses</span>. All rights reserved.</p>
          <p>Made for your next big step <span className="text-orange-400" aria-label="with care">♥</span></p>
        </div>
      </div>
    </footer>
  );
}

