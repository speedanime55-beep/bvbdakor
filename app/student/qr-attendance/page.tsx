"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { useToast } from "@/components/ui/ToastProvider";
import {
  QrCode,
  Camera,
  CameraOff,
  CheckCircle2,
  Upload,
  Clock,
  AlertCircle,
  Send,
  RefreshCw,
} from "lucide-react";

function StudentQRAttendanceContent() {
  const toast = useToast();
  const searchParams = useSearchParams();
  const urlToken = searchParams.get("token");

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [scanResultBanner, setScanResultBanner] = useState<{
    type: "success" | "info" | "error";
    message: string;
  } | null>(null);

  const scannerRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const processedUrlTokenRef = useRef<string | null>(null);

  const fetchAttendanceHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/student/qr-attendance");
      const json = await res.json();
      if (res.ok) {
        setData(json);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAttendanceHistory();
  }, [fetchAttendanceHistory]);

  const stopCamera = useCallback(async () => {
    try {
      if (scannerRef.current) {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        await scannerRef.current.clear();
        scannerRef.current = null;
      }
    } catch {
      // Ignore cleanup errors
    } finally {
      setScanning(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const submitScannedToken = useCallback(
    async (rawQrText: string) => {
      if (!rawQrText || submitting) return;
      setSubmitting(true);
      try {
        const res = await fetch("/api/student/qr-attendance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ qrInput: rawQrText }),
        });
        const json = await res.json();
        if (!res.ok) {
          setScanResultBanner({ type: "error", message: json.error || "Invalid QR Code" });
          toast.error(json.error || "Could not mark attendance");
          return;
        }

        if (json.alreadyMarked) {
          setScanResultBanner({ type: "info", message: json.message });
          toast.info(json.message);
        } else {
          setScanResultBanner({ type: "success", message: json.message });
          toast.success("Attendance Marked!", json.message);
        }
        setManualCode("");
        await fetchAttendanceHistory();
      } catch {
        setScanResultBanner({ type: "error", message: "Network error marking attendance" });
        toast.error("Network error marking attendance");
      } finally {
        setSubmitting(false);
      }
    },
    [submitting, toast, fetchAttendanceHistory]
  );

  // If opened by scanning a QR code directly with phone camera (?token=BVBQR-...)
  useEffect(() => {
    if (urlToken && processedUrlTokenRef.current !== urlToken) {
      processedUrlTokenRef.current = urlToken;
      submitScannedToken(urlToken);
    }
  }, [urlToken, submitScannedToken]);

  const startCamera = async () => {
    setScanResultBanner(null);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      await stopCamera();

      setScanning(true);
      const html5QrCode = new Html5Qrcode("qr-reader-region");
      scannerRef.current = html5QrCode;

      const onDecoded = async (decodedText: string) => {
        await stopCamera();
        await submitScannedToken(decodedText);
      };

      try {
        await html5QrCode.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          onDecoded,
          () => {}
        );
      } catch {
        // Fallback to any available camera (front webcam on laptops)
        const cameras = await Html5Qrcode.getCameras();
        if (!cameras || cameras.length === 0) {
          throw new Error("No camera detected on this device");
        }
        await html5QrCode.start(
          cameras[0].id,
          { fps: 10, qrbox: { width: 240, height: 240 } },
          onDecoded,
          () => {}
        );
      }
    } catch (err: any) {
      setScanning(false);
      const msg =
        err?.message ||
        "Camera access denied or unavailable. You can upload a QR image or enter the QR token below.";
      setScanResultBanner({ type: "error", message: msg });
      toast.error("Camera unavailable", "Use Upload QR Photo or paste QR Token below.");
    }
  };

  const handleScanImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanResultBanner(null);

    try {
      await stopCamera();
      const { Html5Qrcode } = await import("html5-qrcode");
      const tempQr = new Html5Qrcode("qr-file-temp-region");
      const decoded = await tempQr.scanFile(file, true);
      tempQr.clear();
      await submitScannedToken(decoded);
    } catch {
      setScanResultBanner({
        type: "error",
        message: "Could not read a valid QR code from that image.",
      });
      toast.error("No valid QR code found in image");
    } finally {
      e.target.value = "";
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    submitScannedToken(manualCode.trim());
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Header
          title="QR Attendance Scanner"
          subtitle="Loading your attendance scanner and history..."
        />
        <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  const student = data?.student;
  const stats = data?.stats || { attendedCount: 0, totalClassSessions: 0, attendancePercentage: 0 };
  const records = data?.records || [];

  return (
    <div className="space-y-6">
      <Header
        title="Scan QR Code for Attendance"
        subtitle={`Logged in as ${student?.name || "Student"} • ${student?.courseName || ""} (Sem ${student?.semester || ""})`}
      />

      {/* Result Feedback Banner */}
      {scanResultBanner && (
        <div
          className={`p-4 rounded-2xl border flex items-start gap-3 text-xs font-bold ${
            scanResultBanner.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300"
              : scanResultBanner.type === "info"
              ? "bg-blue-50 dark:bg-blue-950/50 border-blue-300 dark:border-blue-800 text-blue-800 dark:text-blue-300"
              : "bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300"
          }`}
        >
          {scanResultBanner.type === "error" ? (
            <AlertCircle className="w-5 h-5 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          )}
          <span>{scanResultBanner.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Working QR Scanner Box */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Live Attendance QR Scanner
                </h2>
                <p className="text-[11px] text-slate-500">
                  Point camera at teacher's screen QR or upload QR image
                </p>
              </div>
            </div>
          </div>

          {/* Camera Viewport */}
          <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 min-h-[260px] flex flex-col items-center justify-center relative">
            <div id="qr-reader-region" className="w-full" />
            <div id="qr-file-temp-region" className="hidden" />
            {!scanning && (
              <div className="p-8 text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-blue-400">
                  <Camera className="w-8 h-8" />
                </div>
                <p className="text-xs text-slate-300 font-semibold">
                  Camera Scanner Ready
                </p>
                <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                  Click "Start Camera Scan" below and aim at the lecture QR code displayed by your teacher.
                </p>
              </div>
            )}
          </div>

          {/* Scanner Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {!scanning ? (
              <button
                onClick={startCamera}
                disabled={submitting}
                className="px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition"
              >
                <Camera className="w-4 h-4" />
                <span>Start Camera Scan</span>
              </button>
            ) : (
              <button
                onClick={stopCamera}
                className="px-4 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition"
              >
                <CameraOff className="w-4 h-4" />
                <span>Stop Camera</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={submitting}
              className="px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold inline-flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700 transition"
            >
              <Upload className="w-4 h-4" />
              <span>Scan QR Image File</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleScanImageFile}
              className="hidden"
            />
          </div>

          {/* Fallback Manual QR Code Entry */}
          <form onSubmit={handleManualSubmit} className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Or Enter Teacher's QR Session Token Manually
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="e.g. BVBQR-A1B2C3D4..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={submitting || !manualCode.trim()}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Mark</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right: Student Stats & Attendance History */}
        <div className="lg:col-span-6 space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <p className="text-[10px] font-bold uppercase text-slate-500">Attendance %</p>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                {stats.attendancePercentage}%
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <p className="text-[10px] font-bold uppercase text-slate-500">Lectures Attended</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {stats.attendedCount}
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <p className="text-[10px] font-bold uppercase text-slate-500">Total Sessions</p>
              <p className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">
                {stats.totalClassSessions}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" />
                <span>My Marked Attendance ({records.length})</span>
              </h3>
              <button
                onClick={fetchAttendanceHistory}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {records.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No QR attendance marked yet. Scan your teacher's lecture QR code to record attendance!
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {records.map((rec: any) => (
                  <div
                    key={rec.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {rec.session?.lectureTitle}
                        {rec.session?.subject ? ` • ${rec.session.subject.subjectName}` : ""}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {rec.session?.course?.courseName} (Sem {rec.session?.semester}) •{" "}
                        {rec.session?.teacher?.name}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {new Date(rec.markedAt).toLocaleString()}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] shrink-0">
                      {rec.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudentQRAttendancePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500 animate-pulse">
          Loading QR Attendance Scanner...
        </div>
      }
    >
      <StudentQRAttendanceContent />
    </Suspense>
  );
}
