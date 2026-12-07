"use client";

import React, { useEffect, useState } from "react";
import { User, Mail, Phone, BookOpen, Building2 } from "lucide-react";

export default function TeacherProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => { setUser(d.user); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const teacher = user?.teacherProfile;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Faculty Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Your details and assigned subjects</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Avatar Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-600 flex items-center justify-center text-white text-4xl font-extrabold mb-4 shadow-lg">
            {teacher?.name?.charAt(0) || user?.name?.charAt(0) || "T"}
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{teacher?.name || user?.name}</h2>
          <p className="text-xs text-slate-500 mt-1">{teacher?.email || user?.email}</p>
          <div className="mt-3">
            <span className="text-[10px] font-bold bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-full uppercase tracking-wider">
              Faculty Member
            </span>
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">Personal Information</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</p>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5">{teacher?.name || "—"}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</p>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5">{teacher?.email || "—"}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</p>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5">{teacher?.phone || "—"}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department</p>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5">{teacher?.department?.name || "—"}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
