"use client";

import React, { useState, useEffect } from "react";
import Script from "next/script";
import Link from "next/link";
import { Cookie, X, Check } from "lucide-react";

export function AnalyticsConsent() {
  const [consent, setConsent] = useState<"accepted" | "declined" | null>(null);
  const [mounted, setMounted] = useState(false);

  const gaId = process.env.NEXT_PUBLIC_GA_ID || "G-XXXXXXXXXX";

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("bvb_cookie_consent");
    if (stored === "accepted" || stored === "declined") {
      setConsent(stored);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("bvb_cookie_consent", "accepted");
    setConsent("accepted");
  };

  const handleDecline = () => {
    localStorage.setItem("bvb_cookie_consent", "declined");
    setConsent("declined");
  };

  if (!mounted) return null;

  return (
    <>
      {/* Load GA4 script only when user has accepted (or when in production environment with consent) */}
      {consent === "accepted" && gaId && gaId !== "G-XXXXXXXXXX" && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}', {
                page_path: window.location.pathname,
              });
            `}
          </Script>
        </>
      )}

      {/* Simple, Non-intrusive Cookie Consent Banner */}
      {consent === null && (
        <aside
          aria-label="Cookie and Privacy Consent"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl animate-in slide-in-from-bottom-5 duration-300"
        >
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
              <Cookie className="w-4 h-4" />
            </div>
            <div className="flex-1 text-xs">
              <p className="font-bold text-slate-900 dark:text-white mb-1">
                Privacy & Analytics Notice
              </p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                We use privacy-friendly cookies and analytics to understand campus portal usage and improve institutional services. See our{" "}
                <Link href="/privacy-policy" className="text-blue-600 dark:text-blue-400 hover:underline">
                  Privacy Policy
                </Link>.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={handleAccept}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors flex items-center gap-1 shadow-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Accept All</span>
                </button>
                <button
                  onClick={handleDecline}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors"
                >
                  Essential Only
                </button>
              </div>
            </div>
            <button
              onClick={handleDecline}
              aria-label="Dismiss cookie notice"
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
