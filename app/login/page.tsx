"use client";

import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  UserCheck,
  ArrowRight,
  Sparkles,
  ArrowLeft,
  KeyRound,
  Shield,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

export default function RoleSelectionPage() {
  const router = useRouter();

  React.useEffect(() => {
    fetch("/api/auth/me")
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          const r = data.user.role;
          if (r === "SUPER_ADMIN") router.push("/developer/dashboard");
          else if (r === "ADMIN") router.push("/admin/dashboard");
          else if (r === "TEACHER") router.push("/teacher/dashboard");
          else if (r === "STUDENT") router.push("/student/dashboard");
        }
      })
      .catch(() => {});
  }, [router]);
  const roles = [
    {
      role: "Teacher / Faculty",
      title: "Faculty & Teacher Portal",
      subtitle: "Professors, Lecturers & Instructors",
      description:
        "Access your assigned classes, take attendance, publish assignments, upload study materials, evaluate exams, and enter student marks.",
      icon: UserCheck,
      href: "/teacher/login",
      accent: "from-amber-600 to-amber-800",
      buttonVariant: "gold" as const,
      badge: "Academic Suite",
    },
    {
      role: "Student",
      title: "Student Academic Portal",
      subtitle: "Enrolled Students & Scholars",
      description:
        "Check your subject attendance %, view timetable, submit assignments, download study materials, and review semester marksheets.",
      icon: GraduationCap,
      href: "/student/login",
      accent: "from-emerald-600 to-teal-800",
      buttonVariant: "secondary" as const,
      badge: "Student Hub",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Header */}
      <div className="max-w-5xl mx-auto w-full flex items-center justify-between py-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-white p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow">
            <img src="/bvb-logo.png" alt="Bhartiya Vidya Bhavan" className="w-full h-full object-contain" />
          </div>
          <span className="font-extrabold text-sm tracking-tight text-white">BVB DAKOR</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto w-full py-8 sm:py-12">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Select Academic Portal</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Bhartiya Vidya Bhavan Dakor ERP
          </h1>
          <p className="text-sm text-slate-400">
            Please select your portal below to sign in to your dashboard.
          </p>
        </div>

        {/* 2 Role Cards: Teacher & Student */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {roles.map((r, i) => {
            const Icon = r.icon;
            return (
              <div
                key={i}
                className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between hover:border-slate-700 hover:shadow-2xl transition-all duration-300 relative group overflow-hidden"
              >
                {/* Glow accent */}
                <div
                  className={`absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-br ${r.accent} opacity-20 blur-3xl rounded-full group-hover:opacity-40 transition-opacity`}
                />

                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${r.accent} flex items-center justify-center text-white shadow-lg`}
                    >
                      <Icon className="w-7 h-7" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {r.badge}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-white mb-1">{r.title}</h2>
                  <p className="text-xs font-medium text-amber-400/90 mb-4">{r.subtitle}</p>

                  <p className="text-xs text-slate-400 leading-relaxed mb-6">
                    {r.description}
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-800">
                  <Link href={r.href} className="block w-full">
                    <Button
                      variant={r.buttonVariant}
                      size="lg"
                      className="w-full justify-between"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      <span>{r.role} Login</span>
                    </Button>
                  </Link>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Footer info */}
      <div className="max-w-5xl mx-auto w-full text-center py-4 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} BHARTIYA VIDYA BHAVAN DAKOR. All Rights Reserved.</p>
      </div>
    </div>
  );
}
