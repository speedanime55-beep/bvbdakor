"use client";

import React, { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { CreditCard, CheckCircle2, Clock, RefreshCw } from "lucide-react";

export default function StudentRfidAttendancePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    fetch("/api/student/rfid-attendance")
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Header title="RFID Attendance" subtitle="Loading your smart card attendance history..." />
        <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  const student = data?.student;
  const stats = data?.stats || {
    daysPresent: 0,
    totalScans: 0,
    totalTrackedDays: 0,
    attendancePercentage: 0,
    markedToday: false,
  };
  const records = data?.records || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Header
          title="My RFID Card & Attendance"
          subtitle={`Logged in as ${student?.name || "Student"} • ${student?.courseName || ""} (Sem ${student?.semester || ""})`}
        />
        <button
          onClick={loadData}
          className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-xs font-bold inline-flex items-center gap-2 self-start"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Assigned Card & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 bg-gradient-to-br from-navy-900 via-slate-900 to-indigo-950 text-white rounded-2xl p-5 border border-slate-800 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              Linked 13.56 MHz RFID ID Card
            </span>
            <p className="text-xl font-mono font-black tracking-wider">
              {student?.rfidUid || "Not Linked Yet"}
            </p>
            <p className="text-xs text-slate-400">
              {student?.rfidUid
                ? "Tap your RFID card on the RC522 scanner in class to mark attendance."
                : "Ask Admin to link your RFID Card UID under Admin -> RFID Attendance."}
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-[10px] font-bold uppercase text-slate-500">Attendance %</p>
          <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {stats.attendancePercentage}%
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {stats.daysPresent} / {stats.totalTrackedDays} Days Present
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <p className="text-[10px] font-bold uppercase text-slate-500">Today&apos;s Status</p>
          <p
            className={`text-lg font-black mt-2 flex items-center gap-1.5 ${
              stats.markedToday ? "text-emerald-500" : "text-amber-500"
            }`}
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>{stats.markedToday ? "PRESENT TODAY" : "PENDING TAP"}</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-1">{stats.totalScans} Total Scans</p>
        </div>
      </div>

      {/* Scan History */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-500" />
          <span>My RFID Attendance History</span>
        </h2>

        {records.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            No RFID card scans recorded yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {records.map((rec: any) => (
              <div
                key={rec.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-4 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {rec.subjectName || "Daily Campus Attendance"}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Card: <span className="font-mono text-blue-500">{rec.cardUid}</span> • Scanner:{" "}
                    {rec.deviceName}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-bold text-[10px]">
                    {rec.status}
                  </span>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {new Date(rec.markedAt).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
