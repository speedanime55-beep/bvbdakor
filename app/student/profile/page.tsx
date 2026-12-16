"use client";

import React, { useEffect, useState } from "react";
import {
  User, Mail, Phone, MapPin, BookOpen, GraduationCap, Building2, Hash, Calendar, ShieldCheck,
} from "lucide-react";
import { normalizeStudentCategory } from "@/lib/studentCategories";

function InfoRow({ icon: Icon, label, value }: any) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-50 dark:border-slate-800 last:border-0">
      <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-blue-600" />
      </div>
      <div>
        <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5">{value || "—"}</p>
      </div>
    </div>
  );
}

export default function StudentProfilePage() {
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

  const student = user?.studentProfile;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">My Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Your academic profile at BHARATIY VIDHYA BHAVAN DAKOR</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Avatar Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-slate-900 dark:text-white text-4xl font-extrabold mb-4 shadow-lg">
            {student?.name?.charAt(0) || user?.name?.charAt(0) || "S"}
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{student?.name || user?.name}</h2>
          <p className="text-xs text-slate-500 mt-1">{student?.email || user?.email}</p>
          <div className="mt-3 flex flex-wrap gap-2 justify-center">
            <span className="text-[10px] font-semibold bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full">
              {student?.studentId}
            </span>
            <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">
              Semester {student?.semester}
            </span>
          </div>
          <div className="mt-4 w-full pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-left">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Enrollment No.</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">{student?.enrollmentNumber}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Year</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">Year {student?.year}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Category / Caste</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {normalizeStudentCategory(student?.category)}
              </span>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Personal Information</h3>
          <InfoRow icon={User} label="Full Name" value={student?.name} />
          <InfoRow icon={ShieldCheck} label="Category / Caste" value={normalizeStudentCategory(student?.category)} />
          <InfoRow icon={Mail} label="Email Address" value={student?.email} />
          <InfoRow icon={Phone} label="Phone Number" value={student?.phone} />
          <InfoRow icon={MapPin} label="Address" value={student?.address} />

          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-5 mb-2">Academic Information</h3>
          <InfoRow icon={Building2} label="Department" value={student?.department?.name} />
          <InfoRow icon={BookOpen} label="Course" value={student?.course?.courseName} />
          <InfoRow icon={GraduationCap} label="Semester / Year" value={`Semester ${student?.semester} / Year ${student?.year}`} />
          <InfoRow icon={Hash} label="Student ID" value={student?.studentId} />
          <InfoRow icon={Calendar} label="Enrollment Number" value={student?.enrollmentNumber} />
        </div>
      </div>
    </div>
  );
}
