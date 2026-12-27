"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { clearExpiredAuth, getDefaultRouteForUser, getSafeRedirectPath, getToken, getUser, saveAuth } from "@/lib/auth";
import LoginShowcase from "@/components/LoginShowcase";

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm7 9a7 7 0 0 0-14 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path d="M7 10V8a5 5 0 0 1 10 0v2m-9 0h8a2 2 0 0 1 2 2v7H6v-7a2 2 0 0 1 2-2Zm4 4v2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EyeIcon({ hidden }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path d="M3.5 12s3-5 8.5-5 8.5 5 8.5 5-3 5-8.5 5-8.5-5-8.5-5Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" fill="none" stroke="currentColor" strokeWidth="1.7" />
      {hidden ? <path d="M4 20 20 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /> : null}
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
      <path d="M7 3.75h10a1.75 1.75 0 0 1 1.75 1.75v13A1.75 1.75 0 0 1 17 20.25H7a1.75 1.75 0 0 1-1.75-1.75v-13A1.75 1.75 0 0 1 7 3.75Z" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M10 17.25h4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function Spinner() {
  return <span aria-hidden="true" className="login-spinner inline-block h-4 w-4 rounded-full border-2 border-current border-r-transparent" />;
}

const countryOptions = [
  { code: "+91", country: "India" }
];

export default function LoginPage() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(() => searchParams.get("email") || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginMode, setLoginMode] = useState("mobile");
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(() => {
    if (searchParams.get("registered") === "1") {
      return "Account created successfully. Please login to continue.";
    }
    if (searchParams.get("reset") === "1") {
      return "Password reset successful. Please login with your new password.";
    }
    return "";
  });
  const [busy, setBusy] = useState("");
  const otpInputs = useRef([]);
  const loginTabRefs = useRef([]);
  const redirectTarget = getSafeRedirectPath(searchParams.get("redirect"), "");
  const phoneDigits = phone.replace(/[^0-9]/g, "");
  const isIndianNumber = countryCode === "+91";
  const phoneIsValid = isIndianNumber
    ? phoneDigits.length === 10
    : phoneDigits.length >= 7 && phoneDigits.length <= 12;
  const isBusy = Boolean(busy);

  useEffect(() => {
    let cancelled = false;
    const cameFromSignupOrReset = searchParams.get("registered") === "1" || searchParams.get("reset") === "1";

    if (cameFromSignupOrReset) {
      clearExpiredAuth();
      return undefined;
    }

    const existingUser = getUser();
    const token = getToken();
    if (!existingUser || !token) {
      return undefined;
    }

    const validateExistingSession = async () => {
      try {
        const data = await apiFetch("/auth/me");
        const validUser = data?.user || existingUser;
        if (!cancelled) {
          window.location.href = redirectTarget || getDefaultRouteForUser(validUser);
        }
      } catch {
        if (!cancelled) {
          clearExpiredAuth();
        }
      }
    };

    validateExistingSession();
    return () => {
      cancelled = true;
    };
  }, [redirectTarget, searchParams]);

  useEffect(() => {
    if (!otpSent || resendSeconds <= 0) return undefined;
    const timeout = window.setTimeout(() => {
      setResendSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => window.clearTimeout(timeout);
  }, [otpSent, resendSeconds]);

  useEffect(() => {
    if (otpSent) otpInputs.current[0]?.focus();
  }, [otpSent]);

  const completeLogin = (data) => {
    if (!data?.token || !data?.user) {
      throw new Error("The sign-in service returned an incomplete response. Please try again.");
    }
    saveAuth(data.token, data.user);
    const destination = getSafeRedirectPath(
      searchParams.get("redirect"),
      getDefaultRouteForUser(data.user)
    );
    window.location.assign(destination || getDefaultRouteForUser(data.user));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy("email");
    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      });
      completeLogin(data);
    } catch (err) {
      setError(String(err.message || "Login service unavailable. Please try again later."));
    } finally {
      setBusy("");
    }
  };

  const handleSendOtp = async (event) => {
    if (event) event.preventDefault();
    setError("");
    setNotice("");
    if (!phoneIsValid) {
      setError(isIndianNumber ? "Enter a valid 10-digit mobile number." : "Enter a valid mobile number.");
      return;
    }

    setBusy("send-otp");
    try {
      await apiFetch("/auth/login/otp/send", {
        method: "POST",
        body: JSON.stringify({ phone: countryCode + phoneDigits })
      });
      setOtp("");
      setOtpSent(true);
      setResendSeconds(45);
      setNotice("If this number is registered, a verification code was sent to " + countryCode + " " + phoneDigits + ".");
    } catch (err) {
      setError(String(err.message || "Unable to send a code right now. Please try again."));
    } finally {
      setBusy("");
    }
  };

  const handleOtpChange = (index, value) => {
    const digit = value.replace(/[^0-9]/g, "").slice(-1);
    setOtp((current) => {
      const digits = current.padEnd(6, " ").split("");
      digits[index] = digit || " ";
      return digits.join("").replace(/\s+$/, "");
    });
    if (digit && index < 5) otpInputs.current[index + 1]?.focus();
  };

  const handleOtpPaste = (event) => {
    const pasted = event.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    setOtp(pasted);
    otpInputs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleOtpKeyDown = (index, event) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) otpInputs.current[index - 1]?.focus();
    if (event.key === "ArrowLeft" && index > 0) otpInputs.current[index - 1]?.focus();
    if (event.key === "ArrowRight" && index < 5) otpInputs.current[index + 1]?.focus();
  };

  const handleLoginTabKeyDown = (index, event) => {
    let nextIndex = index;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") nextIndex = (index + 1) % 2;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = 1;
    else return;

    event.preventDefault();
    setLoginMode(nextIndex === 0 ? "mobile" : "email");
    setError("");
    setNotice("");
    loginTabRefs.current[nextIndex]?.focus();
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the 6-digit verification code.");
      return;
    }

    setBusy("verify-otp");
    try {
      const data = await apiFetch("/auth/login/otp", {
        method: "POST",
        body: JSON.stringify({ phone: countryCode + phoneDigits, code: otp })
      });
      setOtp("");
      completeLogin(data);
    } catch (err) {
      setError(String(err.message || "Code verification failed. Please try again."));
    } finally {
      setBusy("");
    }
  };

  const changePhoneNumber = () => {
    setOtpSent(false);
    setOtp("");
    setResendSeconds(0);
    setError("");
    setNotice("");
  };

  const signupHref = redirectTarget
    ? "/signup?redirect=" + encodeURIComponent(redirectTarget)
    : "/signup";

  return (
    <LoginShowcase>
      <div className="auth-login-content mx-auto w-full max-w-[29rem]">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-300">Welcome back</p>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-white sm:text-[2.15rem]">Good to see you again.</h1>
          <p className="mt-2 text-sm leading-6 text-slate-300">Sign in to continue your preparation.</p>
        </div>

        <div className="login-mode-switch mb-6" role="tablist" aria-label="Choose login method">
          <motion.span
            className="login-mode-indicator"
            animate={{ x: loginMode === "mobile" ? "0%" : "100%" }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            aria-hidden="true"
          />
          <button
            id="mobile-login-tab"
            ref={(element) => { loginTabRefs.current[0] = element; }}
            type="button"
            role="tab"
            tabIndex={loginMode === "mobile" ? 0 : -1}
            aria-selected={loginMode === "mobile"}
            aria-controls="mobile-login-panel"
            onKeyDown={(event) => handleLoginTabKeyDown(0, event)}
            onClick={() => { setLoginMode("mobile"); setError(""); setNotice(""); }}
            className={"login-mode-option " + (loginMode === "mobile" ? "is-active" : "")}
          >
            Mobile / OTP
          </button>
          <button
            id="email-login-tab"
            ref={(element) => { loginTabRefs.current[1] = element; }}
            type="button"
            role="tab"
            tabIndex={loginMode === "email" ? 0 : -1}
            aria-selected={loginMode === "email"}
            aria-controls="email-login-panel"
            onKeyDown={(event) => handleLoginTabKeyDown(1, event)}
            onClick={() => { setLoginMode("email"); setError(""); setNotice(""); }}
            className={"login-mode-option " + (loginMode === "email" ? "is-active" : "")}
          >
            Email / Password
          </button>
        </div>

        {error ? <div className="login-message login-message-error" role="alert" aria-live="assertive">{error}</div> : null}
        {notice ? <div className="login-message login-message-success" role="status" aria-live="polite">{notice}</div> : null}

        <AnimatePresence mode="wait" initial={false}>
          {loginMode === "mobile" ? (
            <motion.div
              key="mobile-login"
              id="mobile-login-panel"
              role="tabpanel"
              aria-labelledby="mobile-login-tab"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {!otpSent ? (
                <form onSubmit={handleSendOtp} noValidate>
                  <label className="login-field-label" htmlFor="login-phone">Mobile number</label>
                  <div className="login-input-shell login-phone-shell">
                    <PhoneIcon />
                    <select
                      aria-label="Country calling code"
                      value={countryCode}
                      onChange={(event) => setCountryCode(event.target.value)}
                      className="login-country-select"
                    >
                      {countryOptions.map((option) => (
                        <option key={option.code} value={option.code}>{option.code} {option.country}</option>
                      ))}
                    </select>
                    <input
                      id="login-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={isIndianNumber ? 10 : 12}
                      placeholder={isIndianNumber ? "10-digit mobile number" : "Mobile number"}
                      value={phone}
                      onChange={(event) => setPhone(event.target.value.replace(/[^0-9]/g, "").slice(0, isIndianNumber ? 10 : 12))}
                      className="login-text-input"
                      required
                    />
                  </div>
                  <p className="login-field-hint">We’ll send a one-time verification code to your registered number.</p>
                  <motion.button
                    type="submit"
                    disabled={isBusy}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.985 }}
                    className="login-primary-button mt-6"
                  >
                    {busy === "send-otp" ? <><Spinner /> Sending code…</> : <>Get OTP <span aria-hidden="true">→</span></>}
                  </motion.button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp}>
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <div>
                      <label className="login-field-label" id="otp-field-label">Enter verification code</label>
                    <p className="mt-1 text-sm text-slate-300">Sent to {countryCode} {phoneDigits}</p>
                    </div>
                    <button type="button" onClick={changePhoneNumber} className="login-text-action">Change number</button>
                  </div>
                  <div className="login-otp-grid" role="group" aria-labelledby="otp-field-label">
                    {Array.from({ length: 6 }, (_, index) => (
                      <input
                        key={index}
                        ref={(element) => { otpInputs.current[index] = element; }}
                        aria-label={"Verification digit " + (index + 1)}
                        autoComplete={index === 0 ? "one-time-code" : "off"}
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        value={otp[index] === " " ? "" : otp[index] || ""}
                        onChange={(event) => handleOtpChange(index, event.target.value)}
                        onKeyDown={(event) => handleOtpKeyDown(index, event)}
                        onPaste={index === 0 ? handleOtpPaste : undefined}
                        className="login-otp-input"
                      />
                    ))}
                  </div>
                  <div className="mt-4 flex min-h-6 items-center justify-between text-sm">
                    <span className="text-slate-400">{resendSeconds > 0 ? "Resend code in 00:" + String(resendSeconds).padStart(2, "0") : "Didn’t receive the code?"}</span>
                    <button type="button" onClick={handleSendOtp} disabled={resendSeconds > 0 || isBusy} className="login-text-action disabled:cursor-not-allowed disabled:text-slate-400">
                      {busy === "send-otp" ? "Sending…" : "Resend OTP"}
                    </button>
                  </div>
                  <motion.button
                    type="submit"
                    disabled={isBusy}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.985 }}
                    className="login-primary-button mt-5"
                  >
                    {busy === "verify-otp" ? <><Spinner /> Verifying…</> : <>Verify &amp; Login <span aria-hidden="true">→</span></>}
                  </motion.button>
                </form>
              )}
            </motion.div>
          ) : (
            <motion.form
              key="email-login"
              id="email-login-panel"
              role="tabpanel"
              aria-labelledby="email-login-tab"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              <label className="login-field-label" htmlFor="login-email">Email address</label>
              <div className="login-input-shell">
                <UserIcon />
                <input id="login-email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} className="login-text-input" />
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <label className="login-field-label" htmlFor="login-password">Password</label>
                <Link href={"/forgot-password" + (email ? "?email=" + encodeURIComponent(email.trim()) : "")} className="login-text-action">Forgot password?</Link>
              </div>
              <div className="login-input-shell">
                <LockIcon />
                <input id="login-password" type={showPassword ? "text" : "password"} required autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} className="login-text-input" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} className="login-password-toggle" aria-label={showPassword ? "Hide password" : "Show password"}>
                  <EyeIcon hidden={!showPassword} />
                </button>
              </div>
              <motion.button
                type="submit"
                disabled={isBusy}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                className="login-primary-button mt-6"
              >
                {busy === "email" ? <><Spinner /> Signing in…</> : <>Secure Login{redirectTarget ? " & Continue" : ""} <span aria-hidden="true">→</span></>}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="mt-6 border-t border-white/10 pt-5 text-center">
          <p className="text-sm text-slate-300">New student? <Link href={signupHref} className="font-bold text-amber-300 hover:text-amber-200">Create an account</Link></p>
          <p className="mt-4 text-xs leading-5 text-slate-400">
            By continuing, you agree to our <Link href="/terms" className="font-semibold text-amber-300 underline-offset-2 hover:underline">Terms &amp; Conditions</Link> and <Link href="/privacy" className="font-semibold text-amber-300 underline-offset-2 hover:underline">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </LoginShowcase>
  );
}

