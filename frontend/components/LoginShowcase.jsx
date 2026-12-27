"use client";

import Image from "next/image";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";

export default function LoginShowcase({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.main
        className="auth-login-scene relative min-h-[calc(100vh-5.5rem)] overflow-hidden px-3 py-4 text-slate-100 sm:px-6 sm:py-7 lg:px-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
      >
        <div className="auth-login-backdrop" aria-hidden="true">
          <span className="auth-login-orb auth-login-orb-one" />
          <span className="auth-login-orb auth-login-orb-two" />
          <span className="auth-login-grid" />
        </div>

        <motion.section
          className="auth-login-shell relative z-10 mx-auto grid w-full max-w-[84rem] overflow-hidden rounded-[1.75rem] border border-white/10 shadow-[0_26px_90px_rgba(2,12,37,0.48)] lg:grid-cols-[1.04fr_0.96fr]"
          initial={{ opacity: 0, y: 12, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.aside
            className="auth-login-brand-panel order-2 relative flex min-h-[28rem] flex-col overflow-hidden px-6 py-7 text-white sm:px-9 sm:py-9 lg:order-1 lg:min-h-[42rem] lg:px-12 lg:py-10"
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
          >
            <div className="auth-login-brand-top relative z-10">
              <Link href="/" aria-label="Badam Singh Classes home" className="auth-login-brand-logo-small">
                <Image src="/new-logo.webp" alt="Badam Singh Classes" width={1536} height={1024} sizes="(min-width: 1024px) 180px, 145px" />
              </Link>
              <span className="auth-brand-caption" aria-label="Badam Singh Classes">
                {Array.from("BADAM SINGH CLASSES").map((character, index) => (
                  <span
                    key={`${character}-${index}`}
                    className="auth-brand-letter"
                    aria-hidden="true"
                    style={{ "--letter-index": index }}
                  >
                    {character === " " ? "\u00a0" : character}
                  </span>
                ))}
              </span>
            </div>

            <div className="auth-login-brand-center relative z-10">
              <div className="auth-login-brand-eyebrow"><span aria-hidden="true" /> YOUR NEXT CHAPTER STARTS HERE</div>
              <motion.h2
                className="auth-login-tagline font-display text-4xl font-bold leading-[1.08] text-white sm:text-5xl xl:text-[3.6rem]"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.48 }}
              >
                Your ambition deserves <span>a smarter path.</span>
              </motion.h2>
              <motion.p
                className="mt-4 max-w-xl text-sm leading-7 text-blue-50/90 sm:text-base"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
              >
                Build a steady routine, learn from expert educators, and move closer to the result you’ve been working for.
              </motion.p>
              <motion.p
                className="auth-login-hindi mt-3 text-sm font-semibold text-amber-200 sm:text-base"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.76 }}
              >
                आपकी तैयारी, आपकी सफलता।
              </motion.p>
              <div className="auth-login-promise-grid" aria-label="Learning benefits">
                <div><span className="auth-login-promise-icon" aria-hidden="true">01</span><strong>Expert-led</strong><small>Live classes</small></div>
                <div><span className="auth-login-promise-icon" aria-hidden="true">02</span><strong>Exam-ready</strong><small>Mock practice</small></div>
                <div><span className="auth-login-promise-icon" aria-hidden="true">03</span><strong>Stay on track</strong><small>Clear progress</small></div>
              </div>
            </div>

            <div className="auth-login-proof relative z-10 mt-auto">
              <span className="auth-login-proof-mark" aria-hidden="true">✦</span>
              <p><strong>Small steps. Consistent effort.</strong><br />We’re here to help you make every study session count.</p>
            </div>
          </motion.aside>

          <motion.section
            className="auth-login-form-panel order-1 flex min-w-0 flex-col bg-[#0b1630] px-5 py-7 sm:px-9 sm:py-9 lg:order-2 lg:justify-center lg:px-12 lg:py-10 xl:px-16"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
          >
            <div className="auth-login-form-brand mb-7">
              <Link href="/" aria-label="Badam Singh Classes home" className="auth-login-form-logo">
                <Image src="/new-logo.webp" alt="Badam Singh Classes" width={1536} height={1024} sizes="170px" />
              </Link>
              <span className="auth-form-brand-label">STUDENT LOGIN</span>
            </div>
            {children}
          </motion.section>
        </motion.section>
      </motion.main>
    </MotionConfig>
  );

}

