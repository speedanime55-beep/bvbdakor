"use client";

import Link from "next/link";
import { GraduationCap, Home, ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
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

      {/* 404 Display */}
      <div className="text-center space-y-4 max-w-md">
        <div className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200">
          404
        </div>
        <h1 className="text-2xl font-bold text-white">Page Not Found</h1>
        <p className="text-slate-400 text-sm leading-relaxed">
          The page you are looking for doesn't exist, may have been moved, or is temporarily unavailable. Please use the navigation below to find what you need.
        </p>
      </div>

      {/* Quick Links */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-sm">
        <Link
          href="/"
          className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors justify-center"
        >
          <Home className="w-4 h-4" />
          Go to Home
        </Link>
        <Link
          href="/login"
          className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition-colors justify-center border border-slate-700"
        >
          <GraduationCap className="w-4 h-4 text-amber-400" />
          Student Portal
        </Link>
        <Link
          href="/#notices"
          className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition-colors justify-center border border-slate-700"
        >
          <Search className="w-4 h-4" />
          Notices
        </Link>
        <Link
          href="/library"
          className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition-colors justify-center border border-slate-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Library
        </Link>
      </div>

      <p className="mt-10 text-xs text-slate-600">
        © 2026 Bhartiya Vidya Bhavan Dakor. All Rights Reserved.
      </p>
    </div>
  );
}
