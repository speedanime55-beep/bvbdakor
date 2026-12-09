"use client";

import React, { useEffect, useState, useCallback } from "react";
import QRCode from "qrcode";
import { Header } from "@/components/layout/Header";
import { useToast } from "@/components/ui/ToastProvider";
import {
  QrCode,
  Download,
  RefreshCw,
  Clock,
  CheckCircle2,
  Users,
  FileSpreadsheet,
  Lock,
  Unlock,
  Trash2,
  Copy,
  Plus,
  BookOpen,
} from "lucide-react";

const LECTURE_PRESETS = [
  "Lecture 1",
  "Lecture 2",
  "Lecture 3",
  "Lecture 4",
  "Lab Session",
  "Practical / Tutorial",
];

export default function TeacherQRAttendancePage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  // Generator Form State
  const [showForm, setShowForm] = useState(true);
  const [courseId, setCourseId] = useState("");
  const [semester, setSemester] = useState<number>(1);
  const [subjectId, setSubjectId] = useState("");
  const [lectureTitle, setLectureTitle] = useState("Lecture 1");
  const [durationMinutes, setDurationMinutes] = useState<number>(15);
  const [creating, setCreating] = useState(false);

  const fetchData = useCallback(async (keepSelected = true) => {
    try {
      const res = await fetch("/api/teacher/qr-attendance");
      const data = await res.json();
      if (res.ok) {
        setCourses(data.courses || []);
        setSessions(data.sessions || []);
        if (!courseId && data.courses?.length > 0) {
          setCourseId(data.courses[0].id);
        }
        if (!keepSelected && data.sessions?.length > 0) {
          setSelectedSessionId(data.sessions[0].id);
        } else if (data.sessions?.length > 0) {
          setSelectedSessionId((prev) => prev || data.sessions[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchData(false);
  }, []);

  const selectedSession = sessions.find((s) => s.id === selectedSessionId) || null;

  // Auto-refresh live attendance table every 5 seconds while viewing an active session
  useEffect(() => {
    if (!selectedSession) return;
    const isOpen =
      selectedSession.isActive && new Date(selectedSession.expiresAt) > new Date();
    if (!isOpen) return;

    const timer = setInterval(() => {
      fetchData(true);
    }, 5000);
    return () => clearInterval(timer);
  }, [selectedSession, fetchData]);

  // Generate QR Data URL whenever selected session changes
  useEffect(() => {
    if (!selectedSession?.qrToken) {
      setQrDataUrl("");
      return;
    }
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const qrPayload = `${origin}/student/qr-attendance?token=${encodeURIComponent(
      selectedSession.qrToken
    )}`;
    QRCode.toDataURL(qrPayload, {
      width: 340,
      margin: 2,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error("QR generate error:", err));
  }, [selectedSession?.qrToken]);

  const selectedCourseObj = courses.find((c) => c.id === courseId);
  const filteredSubjects = (selectedCourseObj?.subjects || []).filter(
    (s: any) => Number(s.semester) === Number(semester)
  );

  const handleGenerateQR = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) {
      toast.error("Please select a course");
      return;
    }
    if (!lectureTitle.trim()) {
      toast.error("Please enter a lecture name");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/teacher/qr-attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          semester,
          subjectId: subjectId || null,
          lectureTitle: lectureTitle.trim(),
          durationMinutes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to generate QR");
        return;
      }
      toast.success(
        "QR Code Generated!",
        `${data.session.course.courseName} • Sem ${data.session.semester} • ${data.session.lectureTitle}`
      );
      setSessions((prev) => [data.session, ...prev]);
      setSelectedSessionId(data.session.id);
      setShowForm(false);
    } catch {
      toast.error("Network error generating QR");
    } finally {
      setCreating(false);
    }
  };

  const handleToggleSession = async (session: any) => {
    try {
      const res = await fetch("/api/teacher/qr-attendance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: session.id, isActive: !session.isActive }),
      });
      if (res.ok) {
        toast.success(session.isActive ? "QR Session Closed" : "QR Session Reopened");
        fetchData(true);
      }
    } catch {
      toast.error("Failed to update session");
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (!window.confirm("Delete this attendance session and its records?")) return;
    try {
      const res = await fetch(`/api/teacher/qr-attendance?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Session deleted");
        const remaining = sessions.filter((s) => s.id !== id);
        setSessions(remaining);
        if (selectedSessionId === id) {
          setSelectedSessionId(remaining[0]?.id || null);
        }
      }
    } catch {
      toast.error("Failed to delete session");
    }
  };

  const handleDownloadQrPng = () => {
    if (!qrDataUrl || !selectedSession) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `attendance-qr-${selectedSession.course?.courseId || "class"}-sem${selectedSession.semester}-${selectedSession.lectureTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}.png`;
    a.click();
    toast.success("QR PNG downloaded");
  };

  const handleCopyCode = () => {
    if (!selectedSession?.qrToken) return;
    navigator.clipboard.writeText(selectedSession.qrToken);
    toast.success("QR Code Token copied!");
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Header
          title="QR Code Attendance"
          subtitle="Loading class courses and QR sessions..."
        />
        <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  const isSessionOpen =
    selectedSession &&
    selectedSession.isActive &&
    new Date(selectedSession.expiresAt) > new Date();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Header
          title="QR Code Attendance System"
          subtitle="Generate class-wise lecture QR codes and track live student attendance"
        />
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 transition shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{showForm ? "Hide QR Form" : "Generate New Class QR"}</span>
        </button>
      </div>

      {/* 1. CLASS & LECTURE QR GENERATOR FORM */}
      {showForm && (
        <form
          onSubmit={handleGenerateQR}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Select Class & Lecture to Generate Attendance QR
              </h2>
              <p className="text-xs text-slate-500">
                Choose the exact course, semester, and lecture (e.g. B.Com • Sem 1 • Lecture 1)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Course */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Course / Class *
              </label>
              <select
                value={courseId}
                onChange={(e) => {
                  setCourseId(e.target.value);
                  setSubjectId("");
                }}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.courseName} ({c.courseId})
                  </option>
                ))}
              </select>
            </div>

            {/* Semester */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Semester *
              </label>
              <select
                value={semester}
                onChange={(e) => {
                  setSemester(Number(e.target.value));
                  setSubjectId("");
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject (Optional) */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Subject (Optional)
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All / General Class</option>
                {filteredSubjects.map((sub: any) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.subjectName} ({sub.subjectId})
                  </option>
                ))}
              </select>
            </div>

            {/* Validity */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                QR Expiry Time
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={5}>5 Minutes (Strict)</option>
                <option value={10}>10 Minutes</option>
                <option value={15}>15 Minutes (Recommended)</option>
                <option value={30}>30 Minutes</option>
                <option value={60}>60 Minutes (Full Lecture)</option>
              </select>
            </div>
          </div>

          {/* Lecture Name + Quick Presets */}
          <div className="space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Lecture Number / Topic *
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={lectureTitle}
                onChange={(e) => setLectureTitle(e.target.value)}
                placeholder="e.g. Lecture 1 or Accounting Basics - Lecture 1"
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={creating}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-emerald-600/20 inline-flex items-center justify-center gap-2 transition"
              >
                <QrCode className="w-4 h-4" />
                <span>{creating ? "Generating..." : "Generate Attendance QR"}</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {LECTURE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLectureTitle(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                    lectureTitle === preset
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </form>
      )}

      {/* 2. ACTIVE QR DISPLAY + LIVE ATTENDANCE SHEET */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Scannable QR Display */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col items-center text-center space-y-4">
          {!selectedSession ? (
            <div className="py-16 space-y-2 text-slate-400">
              <QrCode className="w-14 h-14 mx-auto opacity-40" />
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                No QR Session Selected
              </p>
              <p className="text-xs">
                Use the form above to select a Course, Semester & Lecture to generate a QR code.
              </p>
            </div>
          ) : (
            <>
              <div className="w-full flex items-center justify-between">
                <span
                  className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                    isSessionOpen
                      ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                      : "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800"
                  }`}
                >
                  {isSessionOpen ? "● Live • Accepting Scans" : "Closed / Expired"}
                </span>
                <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Until {new Date(selectedSession.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>

              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {selectedSession.course?.courseName}
                </h3>
                <p className="text-xs font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                  Semester {selectedSession.semester} • {selectedSession.lectureTitle}
                  {selectedSession.subject ? ` (${selectedSession.subject.subjectName})` : ""}
                </p>
              </div>

              {/* Crisp White QR Box */}
              <div className="p-4 bg-white rounded-2xl border-2 border-slate-200 shadow-inner">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Attendance QR Code"
                    className="w-60 h-60 object-contain"
                  />
                ) : (
                  <div className="w-60 h-60 flex items-center justify-center text-xs text-slate-400">
                    Rendering QR...
                  </div>
                )}
              </div>

              <div className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-slate-700 dark:text-slate-300 truncate">
                  {selectedSession.qrToken}
                </span>
                <button
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-[10px] font-bold hover:opacity-80"
                >
                  <Copy className="w-3 h-3" />
                  Copy
                </button>
              </div>

              <div className="w-full grid grid-cols-2 gap-2.5 pt-1">
                <button
                  onClick={handleDownloadQrPng}
                  className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download QR</span>
                </button>
                <button
                  onClick={() => handleToggleSession(selectedSession)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 border ${
                    selectedSession.isActive
                      ? "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800"
                      : "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                  }`}
                >
                  {selectedSession.isActive ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Close QR</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Reopen QR</span>
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Right: Live Student Attendance Sheet */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-500" />
                <span>
                  Live Attendance Sheet ({selectedSession?.records?.length || 0} Present)
                </span>
              </h3>
              <p className="text-[11px] text-slate-500">
                Students scanning the QR appear here automatically with timestamp
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchData(true)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                title="Refresh Sheet"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              {selectedSession && (
                <a
                  href={`/api/teacher/qr-attendance?sessionId=${encodeURIComponent(
                    selectedSession.id
                  )}&format=csv`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Export Sheet (CSV)</span>
                </a>
              )}
            </div>
          </div>

          {!selectedSession || selectedSession.records?.length === 0 ? (
            <div className="flex-1 py-16 text-center space-y-2 text-slate-400">
              <CheckCircle2 className="w-10 h-10 mx-auto opacity-30" />
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Waiting for students to scan this QR code...
              </p>
              <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                Students in {selectedSession?.course?.courseName || "selected class"} (Sem{" "}
                {selectedSession?.semester || "-"}) can open QR Scanner on their Dashboard to mark attendance.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-950 text-[10px] uppercase font-bold text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">Student Name</th>
                    <th className="py-2.5 px-3">Roll / ID</th>
                    <th className="py-2.5 px-3">Timestamp</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {selectedSession.records.map((rec: any) => (
                    <tr key={rec.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                        {rec.student?.name}
                        <span className="block text-[10px] font-normal text-slate-400 font-mono">
                          {rec.student?.enrollmentNumber}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-300">
                        {rec.student?.studentId}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 text-[11px]">
                        {new Date(rec.markedAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">
                          {rec.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 3. RECENT LECTURE QR SESSIONS HISTORY */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-500" />
            <span>Generated Class QR History ({sessions.length})</span>
          </h3>
        </div>

        {sessions.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No attendance QR sessions created yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {sessions.map((s) => {
              const active = s.isActive && new Date(s.expiresAt) > new Date();
              const isSelected = s.id === selectedSessionId;
              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedSessionId(s.id)}
                  className={`cursor-pointer p-4 rounded-2xl border transition flex items-start justify-between gap-2 ${
                    isSelected
                      ? "bg-blue-50/70 dark:bg-blue-950/30 border-blue-500"
                      : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-400"
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          active ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                        }`}
                      />
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {s.course?.courseName}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                      Sem {s.semester} • {s.lectureTitle}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {new Date(s.createdAt).toLocaleDateString()} • {s.records?.length || 0} Present
                    </p>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSession(s.id);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                    title="Delete Session"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
