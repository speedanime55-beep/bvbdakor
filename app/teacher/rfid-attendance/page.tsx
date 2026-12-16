"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { useToast } from "@/components/ui/ToastProvider";
import { Cpu, CheckCircle2, Play, Square, RefreshCw, Users, CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  STUDENT_CATEGORIES,
  getCategoryBadgeVariant,
  normalizeStudentCategory,
} from "@/lib/studentCategories";

export default function TeacherRfidAttendancePage() {
  const toast = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [lectureTitle, setLectureTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/teacher/rfid-attendance");
      const json = await res.json();
      if (res.ok) {
        setData(json);
        if (json.subjects?.length > 0 && !selectedSubjectId) {
          setSelectedSubjectId(json.subjects[0].id);
        }
      }
    } catch {
      toast.error("Failed to load RFID attendance");
    } finally {
      setLoading(false);
    }
  }, [toast, selectedSubjectId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStartSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const subj = (data?.subjects || []).find((s: any) => s.id === selectedSubjectId);
    if (!subj) {
      toast.error("Please select a subject");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/teacher/rfid-attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: subj.courseId,
          subjectId: subj.id,
          semester: subj.semester,
          lectureTitle: lectureTitle.trim() || subj.subjectName,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not start lecture RFID session");
        return;
      }
      toast.success("RFID Lecture Session Active!", "Hardware taps will now mark attendance for this lecture.");
      setLectureTitle("");
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  const handleStopSession = async (sessionId: string) => {
    await fetch("/api/teacher/rfid-attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "stop", sessionId }),
    });
    toast.info("RFID Lecture Session Closed");
    await loadData();
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Header title="Smart RFID Attendance" subtitle="Loading live class RFID attendance..." />
        <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  const subjects = data?.subjects || [];
  const sessions = data?.sessions || [];
  const activeSession = sessions.find((s: any) => s.isActive);
  const todayRecords = data?.todayRecords || [];
  const classStudents = data?.classStudents || [];
  const filteredClassStudents = classStudents.filter((stu: any) =>
    selectedCategory ? normalizeStudentCategory(stu.category) === selectedCategory : true
  );
  const presentIds = new Set(todayRecords.map((r: any) => r.student?.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Header
          title="Smart RFID Class Attendance"
          subtitle="Live student attendance from NodeMCU + RC522 RFID Hardware Scanner"
        />
        <button
          onClick={loadData}
          className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-xs font-bold inline-flex items-center gap-2 self-start"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh Live Logs</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Optional Lecture RFID Binding */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Lecture RFID Session Control
              </h2>
              <p className="text-[11px] text-slate-500">
                Link incoming RFID card taps to your live lecture (prevents duplicate taps)
              </p>
            </div>
          </div>

          {activeSession ? (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950">
                  LIVE HARDWARE CAPTURE
                </span>
                <button
                  onClick={() => handleStopSession(activeSession.id)}
                  className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <Square className="w-3.5 h-3.5" /> End Session
                </button>
              </div>
              <p className="font-bold text-slate-900 dark:text-white text-sm">
                {activeSession.lectureTitle}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {activeSession.course?.courseName} • Semester {activeSession.semester}
              </p>
            </div>
          ) : (
            <form onSubmit={handleStartSession} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Select Subject &amp; Class
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                >
                  {subjects.length === 0 ? (
                    <option value="">No assigned subjects</option>
                  ) : (
                    subjects.map((s: any) => (
                      <option key={s.id} value={s.id}>
                        {s.subjectName} — {s.course?.courseId} Sem {s.semester}
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Lecture Topic (Optional)
                </label>
                <input
                  type="text"
                  value={lectureTitle}
                  onChange={(e) => setLectureTitle(e.target.value)}
                  placeholder="e.g. Unit 2 - Data Structures"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={submitting || subjects.length === 0}
                className="w-full px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                <span>{submitting ? "Starting..." : "Start Lecture RFID Session"}</span>
              </button>
            </form>
          )}
        </div>

        {/* Live Student Roster & Today's Status */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-500" />
              <span>Today&apos;s Class Status ({data?.todayKey})</span>
            </h2>
            <div className="flex items-center gap-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <option value="">All Categories</option>
                {STUDENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <span className="text-xs font-bold text-emerald-500">
                {todayRecords.length} / {filteredClassStudents.length} Present
              </span>
            </div>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {filteredClassStudents.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">No students match this filter.</p>
            ) : (
              filteredClassStudents.map((stu: any) => {
                const isPresent = presentIds.has(stu.id);
                return (
                  <div
                    key={stu.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-slate-900 dark:text-white">{stu.name}</p>
                        <Badge variant={getCategoryBadgeVariant(stu.category)} size="sm">
                          {normalizeStudentCategory(stu.category)}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-500 flex items-center gap-2">
                        <span>{stu.enrollmentNumber}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 font-mono">
                          <CreditCard className="w-3 h-3" />
                          {stu.rfidUid || "No Card Linked"}
                        </span>
                      </p>
                    </div>
                    {isPresent ? (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 font-bold text-[10px] inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> PRESENT
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-500 font-bold text-[10px]">
                        NOT TAPPED
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
