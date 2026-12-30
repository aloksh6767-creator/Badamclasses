"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { getDefaultRouteForUser, getToken, getUser, isAdminUser, logout } from "@/lib/auth";

const getDestination = () => `${window.location.pathname}${window.location.search}`;

export default function ProtectedRoute({ children, mode = "any" }) {
  const pathname = usePathname();
  const [state, setState] = useState("checking");
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const redirectToLogin = () => {
      if (!active) return;
      setState("redirecting");
      window.location.replace(`/login?redirect=${encodeURIComponent(getDestination())}`);
    };

    if (!getToken()) {
      redirectToLogin();
      return () => { active = false; };
    }

    apiFetch("/auth/me")
      .then((response) => {
        if (!active) return;
        const user = response?.user || response || getUser();
        if (!user || typeof user !== "object") {
          logout();
          redirectToLogin();
          return;
        }

        const staff = isAdminUser(user);
        if ((mode === "student" && staff) || (mode === "staff" && !staff)) {
          setState("redirecting");
          window.location.replace(getDefaultRouteForUser(user));
          return;
        }

        setState("ready");
      })
      .catch((error) => {
        if (!active) return;
        const detail = String(error?.message || "Unable to verify your session.").trim();
        if (/session expired|token invalid|not authorized|invalid token user/i.test(detail)) {
          logout();
          redirectToLogin();
          return;
        }
        setMessage(detail);
        setState("unavailable");
      });

    return () => { active = false; };
  }, [attempt, mode, pathname]);

  if (state === "ready") return children;

  return (
    <main className="grid min-h-[60vh] place-items-center px-5 py-16 text-center text-slate-100">
      {state === "unavailable" ? (
        <section className="max-w-lg rounded-2xl border border-white/10 bg-[#0b1634]/90 p-6">
          <h1 className="font-display text-xl font-semibold text-white">We couldn&apos;t verify your session</h1>
          <p className="mt-2 text-sm text-slate-300">{message}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => { setMessage(""); setState("checking"); setAttempt((value) => value + 1); }} className="rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white">Try again</button>
            <a href={`/login?redirect=${encodeURIComponent(pathname || "/dashboard")}`} className="rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white">Log in</a>
          </div>
        </section>
      ) : (
        <p role="status" className="text-sm text-slate-300">Checking your BadamClasses session…</p>
      )}
    </main>
  );
}
