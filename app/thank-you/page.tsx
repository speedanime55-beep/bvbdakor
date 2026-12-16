import Link from "next/link";
import { GraduationCap, CheckCircle2, ArrowRight, Home } from "lucide-react";

export const metadata = {
  title: "Thank You | BVB Dakor",
  description: "Your message has been received. We will get back to you shortly.",
  robots: { index: false, follow: false }, // noindex as per checklist
};

export default function ThankYouPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-navy-950 via-slate-900 to-slate-950 text-white px-4">
      {/* Logo */}
      <div className="mb-8 flex flex-col items-center gap-3">
        <div className="w-16 h-16 rounded-full bg-white p-1 flex items-center justify-center shadow-xl overflow-hidden">
          <img src="/bvb-logo.png" alt="Bhartiya Vidya Bhavan" className="w-full h-full object-contain" />
        </div>
        <div className="text-center">
          <div className="font-extrabold text-sm text-white">BHARTIYA VIDYA BHAVAN</div>
          <div className="text-[11px] font-semibold text-amber-400 uppercase tracking-widest">Dakor Campus</div>
        </div>
      </div>

      {/* Success */}
      <div className="text-center space-y-5 max-w-md">
        <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10 text-emerald-400" />
        </div>
        <h1 className="text-3xl font-black text-white">Thank You!</h1>
        <p className="text-slate-300 text-sm leading-relaxed">
          Your message has been received by the BVB Dakor team. We typically respond within <strong className="text-white">1–2 working days</strong> during office hours (Mon–Sat, 8:30 AM – 5:00 PM).
        </p>
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 text-left space-y-2">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">What happens next?</p>
          {[
            "Our team will review your enquiry",
            "You'll receive a response on your registered email",
            "For urgent matters, call +91 2699 244455",
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-slate-300">
              <span className="w-5 h-5 rounded-full bg-blue-600/40 text-blue-400 text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</span>
              {step}
            </div>
          ))}
        </div>
      </div>

      {/* Nav */}
      <div className="mt-10 flex flex-col sm:flex-row gap-3">
        <Link href="/" className="flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors">
          <Home className="w-4 h-4" /> Back to Home
        </Link>
        <Link href="/#notices" className="flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition-colors border border-slate-700">
          View Notices <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <p className="mt-10 text-xs text-slate-600">© 2026 Bhartiya Vidya Bhavan Dakor. All Rights Reserved.</p>
    </div>
  );
}
