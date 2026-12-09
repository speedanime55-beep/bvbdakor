"use client";

import React, { useEffect, useState } from "react";
import { User, Activity, BookOpen, GraduationCap, MapPin, Sparkles, Trophy, Calendar, Bell, Shield, Brain, Briefcase, Library, Users, CreditCard, QrCode, ScanLine } from "lucide-react";
import Link from "next/link";

export default function StudentDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/dashboard")
      .then(r => r.json())
      .then(d => {
        setData(d);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500 animate-pulse">Loading Digital Campus...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Gamification Banner */}
      <div className="bg-gradient-to-r from-indigo-900 to-purple-900 rounded-2xl p-8 border border-indigo-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Trophy className="w-48 h-48" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 bg-indigo-500/20 rounded-full flex items-center justify-center border-4 border-indigo-400/30">
            <User className="w-12 h-12 text-indigo-300" />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Welcome back, {data?.student?.name || "Student"}!</h1>
            <div className="flex items-center gap-4 text-indigo-200">
              <span className="flex items-center gap-1 bg-indigo-950/50 px-3 py-1 rounded-full text-sm border border-indigo-800">
                <Trophy className="w-4 h-4 text-yellow-400" /> Level {data?.student?.xpLevel || 1}
              </span>
              <span className="flex items-center gap-1 bg-purple-950/50 px-3 py-1 rounded-full text-sm border border-purple-800">
                <Sparkles className="w-4 h-4 text-purple-400" /> {data?.student?.xpPoints || 0} XP
              </span>
            </div>
            {true && (
              <div className="mt-4 w-full md:w-96 bg-indigo-950/50 rounded-full h-2 border border-indigo-800">
                <div 
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full" 
                  style={{ width: `${Math.min(100, ((data.student.xpPoints || 0) / (Math.pow(data.student.xpLevel + 1, 2) * 100)) * 100)}%` }}
                ></div>
              </div>
            )}
          </div>
          <Link
            href="/student/qr-attendance"
            className="shrink-0 flex items-center gap-3 px-5 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/25 transition-all transform active:scale-95"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-950/15 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div className="text-left">
              <span className="block leading-tight">Scan QR</span>
              <span className="block text-[10px] font-bold opacity-80">Mark Attendance</span>
            </div>
          </Link>
        </div>
      </div>

      {/* AI & Smart Campus Quick Actions */}
      <h2 className="text-xl font-bold flex items-center gap-2 mt-8"><Sparkles className="w-6 h-6 text-indigo-500" /> Smart Campus Tools</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link href="/student/qr-attendance" className="bg-white dark:bg-slate-900 border-2 border-emerald-500/40 dark:border-emerald-500/30 p-6 rounded-xl hover:border-emerald-500 transition group">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center mb-4 group-hover:scale-110 transition">
            <ScanLine className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg mb-1">QR Attendance Scanner</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Scan teacher's class QR to mark attendance</p>
        </Link>
        <Link href="/student/fees" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl hover:border-emerald-500/50 transition group">
          <CreditCard className="w-8 h-8 text-emerald-500 mb-4 group-hover:scale-110 transition" />
          <h3 className="font-bold text-lg mb-1">Fees & Receipts</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Pay fee online & download receipt</p>
        </Link>
        <Link href="/student/study-buddy" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl hover:border-indigo-500/50 transition group">
          <Brain className="w-8 h-8 text-indigo-400 mb-4 group-hover:scale-110 transition" />
          <h3 className="font-bold text-lg mb-1">AI Study Buddy</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Ask questions, get summaries & quizzes</p>
        </Link>
        <Link href="/student/resume" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl hover:border-blue-500/50 transition group">
          <Briefcase className="w-8 h-8 text-blue-400 mb-4 group-hover:scale-110 transition" />
          <h3 className="font-bold text-lg mb-1">Resume Builder</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">AI-generated professional CV</p>
        </Link>
        <Link href="/student/campus" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl hover:border-emerald-500/50 transition group">
          <MapPin className="w-8 h-8 text-emerald-400 mb-4 group-hover:scale-110 transition" />
          <h3 className="font-bold text-lg mb-1">Campus Present</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Check-in and Digital ID verification</p>
        </Link>
        <Link href="/student/notes" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl hover:border-amber-500/50 transition group">
          <Library className="w-8 h-8 text-amber-400 mb-4 group-hover:scale-110 transition" />
          <h3 className="font-bold text-lg mb-1">Notes Hub</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Earn XP by sharing study materials</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
        {/* Stats */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2"><BookOpen className="w-6 h-6 text-slate-500 dark:text-slate-400" /> Academic Overview</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl">
              <h4 className="text-sm text-slate-500 font-bold mb-1">ATTENDANCE</h4>
              <p className="text-3xl font-black text-slate-900 dark:text-white">{data?.stats?.attendancePercentage || 0}%</p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl">
              <h4 className="text-sm text-slate-500 font-bold mb-1">PENDING ASSIGNMENTS</h4>
              <p className="text-3xl font-black text-slate-900 dark:text-white">{data?.stats?.pendingAssignments || 0}</p>
            </div>
          </div>
        </div>

        {/* Community / Badges */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2"><Shield className="w-6 h-6 text-slate-500 dark:text-slate-400" /> My Badges</h2>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl">
            {data?.student?.badges?.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {data.student.badges.map((b: any) => (
                  <div key={b.id} className="flex flex-col items-center text-center p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                    <img src={b.badge.imageUrl} alt={b.badge.name} className="w-12 h-12 mb-2" />
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{b.badge.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 text-center py-4">Complete actions to earn badges!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

