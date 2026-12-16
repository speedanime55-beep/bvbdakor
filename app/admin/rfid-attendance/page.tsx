"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { useToast } from "@/components/ui/ToastProvider";
import {
  Cpu,
  Wifi,
  CheckCircle2,
  AlertTriangle,
  Search,
  RefreshCw,
  Volume2,
  Save,
  Trash2,
  Code2,
  Copy,
  Play,
  Link2,
  X,
} from "lucide-react";

export default function AdminRfidAttendancePage() {
  const toast = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingUids, setEditingUids] = useState<Record<string, string>>({});
  const [savingStudentId, setSavingStudentId] = useState<string | null>(null);

  // Hardware simulator
  const [simUid, setSimUid] = useState("E2 80 6F 1A");
  const [simDevice, setSimDevice] = useState("NodeMCU-Gate-01");
  const [simulating, setSimulating] = useState(false);
  const [lcdState, setLcdState] = useState<{
    line1: string;
    line2: string;
    status: string;
    beepCount: number;
  }>({
    line1: "RFID Ready!",
    line2: "Tap Your ID Card",
    status: "IDLE",
    beepCount: 0,
  });

  // Hardware code modal
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [selectedUnknownUid, setSelectedUnknownUid] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/rfid");
      const json = await res.json();
      if (res.ok) {
        setData(json);
        const map: Record<string, string> = {};
        (json.students || []).forEach((s: any) => {
          map[s.id] = s.rfidUid || "";
        });
        setEditingUids(map);
      }
    } catch {
      toast.error("Failed to load RFID data");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveCard = async (studentId: string, uidOverride?: string) => {
    const uid = uidOverride !== undefined ? uidOverride : editingUids[studentId] || "";
    setSavingStudentId(studentId);
    try {
      const res = await fetch("/api/admin/rfid", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, rfidUid: uid }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not assign RFID card");
        return;
      }
      toast.success(
        json.student.rfidUid ? "RFID Card Linked!" : "RFID Card Unlinked",
        json.student.rfidUid
          ? `${json.student.name} -> ${json.student.rfidUid}`
          : `${json.student.name} card removed`
      );
      setSelectedUnknownUid(null);
      await loadData();
    } catch {
      toast.error("Network error updating RFID card");
    } finally {
      setSavingStudentId(null);
    }
  };

  const handleSimulateTap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simUid.trim() || simulating) return;
    setSimulating(true);
    try {
      const res = await fetch("/api/admin/rfid", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "simulate",
          cardUid: simUid.trim(),
          deviceName: simDevice.trim() || "Admin-Simulator",
        }),
      });
      const json = await res.json();
      setLcdState({
        line1: json.line1 || "BVB Dakor",
        line2: json.line2 || "Checked",
        status: json.status || "ERROR",
        beepCount: json.beepCount || 1,
      });

      if (json.status === "PRESENT") {
        toast.success("Attendance Marked PRESENT", `${json.studentName} (${json.cardUid})`);
      } else if (json.status === "ALREADY_MARKED") {
        toast.info("Already Marked!", `${json.studentName} already tapped for this session.`);
      } else {
        toast.error("Unknown Card! Access Denied", `Card UID ${json.cardUid} is unregistered.`);
      }
      await loadData();
    } catch {
      toast.error("Simulator network error");
    } finally {
      setSimulating(false);
    }
  };

  const handleClearUnknown = async () => {
    await fetch("/api/admin/rfid", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "clear_unknown" }),
    });
    await loadData();
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Header title="IoT Smart RFID Attendance" subtitle="Loading hardware scanner & card mappings..." />
        <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  const students = data?.students || [];
  const todayAttendance = data?.todayAttendance || [];
  const unknownScans = data?.unknownScans || [];
  const endpointUrl = data?.scannerConfig?.endpointUrl || "https://bvbdakor-2n8q.vercel.app/api/rfid/scan";
  const secretHint = data?.scannerConfig?.secretHint || "bvb_rfid_2026";
  const linkedCount = students.filter((s: any) => Boolean(s.rfidUid)).length;

  const filteredStudents = students.filter((s: any) => {
    const q = search.toLowerCase();
    return (
      s.name?.toLowerCase().includes(q) ||
      s.studentId?.toLowerCase().includes(q) ||
      s.enrollmentNumber?.toLowerCase().includes(q) ||
      (s.rfidUid || "").toLowerCase().includes(q)
    );
  });

  const arduinoSnippet = `const char* SERVER_URL  = "${endpointUrl}";
const char* RFID_SECRET = "${secretHint}";
// Download full sketch: hardware/nodemcu_rfid_attendance/nodemcu_rfid_attendance.ino`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Header
          title="IoT Smart RFID Attendance System"
          subtitle="NodeMCU ESP8266 + RC522 Card Mapping, Hardware Simulator & Live Attendance Log"
        />
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowCodeModal(true)}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-2 shadow-md transition"
          >
            <Code2 className="w-4 h-4" />
            <span>NodeMCU Wiring &amp; API</span>
          </button>
          <button
            onClick={loadData}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-slate-600 dark:text-slate-300"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-[10px] font-bold uppercase text-slate-500">Linked RFID Cards</p>
          <p className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">
            {linkedCount} <span className="text-xs font-medium text-slate-400">/ {students.length}</span>
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-[10px] font-bold uppercase text-slate-500">Present Today (IST)</p>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {todayAttendance.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-[10px] font-bold uppercase text-slate-500">Unknown Card Alerts</p>
          <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
            {unknownScans.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <p className="text-[10px] font-bold uppercase text-slate-500">Hardware API Status</p>
          <p className="text-sm font-black text-emerald-500 mt-2 flex items-center gap-1.5">
            <Wifi className="w-4 h-4" /> Online (/api/rfid/scan)
          </p>
        </div>
      </div>

      {/* Unknown Card Quick Assign Banner */}
      {unknownScans.length > 0 && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 text-xs font-bold">
              <AlertTriangle className="w-4 h-4" />
              <span>Unregistered RFID Cards Tapped Recently (Click a UID to assign to a student)</span>
            </div>
            <button
              onClick={handleClearUnknown}
              className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear Alerts
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {unknownScans.map((u: any) => (
              <button
                key={u.id}
                onClick={() => {
                  setSelectedUnknownUid(u.cardUid);
                  setSimUid(u.cardUid);
                  toast.info("Card Selected", `Now click "Use Scanned" next to any student for ${u.cardUid}`);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition ${
                  selectedUnknownUid === u.cardUid
                    ? "bg-amber-500 text-slate-950 border-amber-400"
                    : "bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-300 border-rose-300 dark:border-rose-800 hover:border-rose-500"
                }`}
              >
                {u.cardUid} • {u.deviceName} ({new Date(u.scannedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Simulator + Today's Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Hardware Tap Simulator & 16x2 I2C LCD Preview */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                NodeMCU Hardware Tap Simulator
              </h2>
              <p className="text-[11px] text-slate-500">
                Test card taps, 16x2 I2C LCD output &amp; anti-cheat duplicate block
              </p>
            </div>
          </div>

          {/* 16x2 Green/Blue I2C LCD Screen Simulation */}
          <div className="p-4 rounded-2xl bg-slate-950 border-4 border-slate-800 shadow-inner space-y-3">
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>16x2 I2C LCD PREVIEW</span>
              <span className="inline-flex items-center gap-1 text-amber-400">
                <Volume2 className="w-3.5 h-3.5" />
                {lcdState.beepCount > 0 ? `${lcdState.beepCount}x Buzzer Beep` : "Buzzer Ready"}
              </span>
            </div>
            <div
              className={`p-3.5 rounded-xl font-mono text-sm sm:text-base tracking-wider leading-relaxed border ${
                lcdState.status === "PRESENT"
                  ? "bg-emerald-950/90 border-emerald-500/40 text-emerald-300"
                  : lcdState.status === "ALREADY_MARKED"
                  ? "bg-amber-950/80 border-amber-500/40 text-amber-300"
                  : lcdState.status === "UNKNOWN_CARD"
                  ? "bg-rose-950/80 border-rose-500/40 text-rose-300"
                  : "bg-blue-950/70 border-blue-500/30 text-cyan-300"
              }`}
            >
              <div className="truncate">&gt; {lcdState.line1.padEnd(16, " ")}</div>
              <div className="truncate">&gt; {lcdState.line2.padEnd(16, " ")}</div>
            </div>
          </div>

          <form onSubmit={handleSimulateTap} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  RFID Card UID
                </label>
                <input
                  type="text"
                  value={simUid}
                  onChange={(e) => setSimUid(e.target.value)}
                  placeholder="E2 80 6F 1A"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Scanner Device Name
                </label>
                <input
                  type="text"
                  value={simDevice}
                  onChange={(e) => setSimDevice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={simulating || !simUid.trim()}
              className="w-full px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition"
            >
              <Play className="w-4 h-4" />
              <span>{simulating ? "Scanning..." : "Simulate RFID Card Tap"}</span>
            </button>
          </form>
        </div>

        {/* Today's Live Marked Attendance */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Today&apos;s RFID Attendance Log ({data?.todayKey})</span>
              </h2>
              <p className="text-[11px] text-slate-500">
                Real-time entries captured from RC522 hardware &amp; active lecture sessions
              </p>
            </div>
          </div>

          {todayAttendance.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              No RFID card taps recorded today yet.
            </div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {todayAttendance.map((rec: any) => (
                <div
                  key={rec.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">
                      {rec.student?.name}{" "}
                      <span className="text-slate-400 font-mono font-normal">
                        ({rec.student?.enrollmentNumber})
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {rec.subjectName || "Daily Campus"} • Card:{" "}
                      <span className="font-mono text-blue-500">{rec.cardUid}</span> • {rec.deviceName}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-bold text-[10px]">
                      PRESENT
                    </span>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {new Date(rec.markedAt).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* One-Time Student RFID Card UID Mapping */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Link2 className="w-4 h-4 text-blue-500" />
              <span>One-Time Student Card UID Mapping</span>
            </h2>
            <p className="text-xs text-slate-500">
              Assign each student&apos;s 13.56 MHz MIFARE card UID (e.g. E2 80 6F 1A). Duplicate cards are blocked automatically.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or Card UID..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase text-[10px]">
                <th className="py-3 pr-4">Student</th>
                <th className="py-3 pr-4">Course &amp; Sem</th>
                <th className="py-3 pr-4">Assigned RFID Card UID</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredStudents.map((stu: any) => (
                <tr key={stu.id}>
                  <td className="py-3 pr-4">
                    <p className="font-bold text-slate-900 dark:text-white">{stu.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {stu.studentId} • {stu.enrollmentNumber}
                    </p>
                  </td>
                  <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                    {stu.course?.courseId} (Sem {stu.semester})
                  </td>
                  <td className="py-3 pr-4">
                    <input
                      type="text"
                      value={editingUids[stu.id] || ""}
                      onChange={(e) =>
                        setEditingUids((prev) => ({ ...prev, [stu.id]: e.target.value }))
                      }
                      placeholder="e.g. E2 80 6F 1A"
                      className="w-48 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-900 dark:text-white"
                    />
                  </td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    {selectedUnknownUid && (
                      <button
                        type="button"
                        onClick={() => handleSaveCard(stu.id, selectedUnknownUid)}
                        disabled={savingStudentId === stu.id}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px]"
                      >
                        Use {selectedUnknownUid}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSaveCard(stu.id)}
                      disabled={savingStudentId === stu.id}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] inline-flex items-center gap-1"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingStudentId === stu.id ? "Saving..." : "Save UID"}</span>
                    </button>
                    {stu.rfidUid && (
                      <button
                        type="button"
                        onClick={() => handleSaveCard(stu.id, "")}
                        disabled={savingStudentId === stu.id}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold text-[11px]"
                      >
                        Unlink
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hardware Wiring & API Modal */}
      {showCodeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-4 text-slate-100 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold flex items-center gap-2 text-amber-400">
                <Cpu className="w-5 h-5" />
                <span>NodeMCU ESP8266 + RC522 Hardware Setup</span>
              </h3>
              <button
                onClick={() => setShowCodeModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <p className="text-[10px] font-bold uppercase text-slate-400">API Endpoint (POST)</p>
                <p className="font-mono text-emerald-400 break-all">{endpointUrl}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <p className="text-[10px] font-bold uppercase text-slate-400">Header: x-rfid-secret</p>
                <p className="font-mono text-amber-400">{secretHint}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
              <p className="font-bold text-white">Exact NodeMCU Pin Wiring</p>
              <div className="grid grid-cols-2 gap-2 text-slate-300 font-mono text-[11px]">
                <span>RC522 RST -&gt; D3</span>
                <span>RC522 SDA/SS -&gt; D4</span>
                <span>RC522 SCK -&gt; D5</span>
                <span>RC522 MISO -&gt; D6</span>
                <span>RC522 MOSI -&gt; D7</span>
                <span>RC522 Power -&gt; 3.3V &amp; GND</span>
                <span>16x2 I2C LCD -&gt; D1(SCL), D2(SDA)</span>
                <span>Active Buzzer -&gt; D8 (+) &amp; GND</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300">Arduino Sketch Config Snippet</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(arduinoSnippet);
                    toast.success("Copied!", "Endpoint & secret snippet copied.");
                  }}
                  className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold inline-flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy Config
                </button>
              </div>
              <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-300 overflow-x-auto">
                {arduinoSnippet}
              </pre>
              <p className="text-[11px] text-slate-400">
                Full upload-ready Arduino `.ino` file repo me{" "}
                <code className="text-amber-300">hardware/nodemcu_rfid_attendance/nodemcu_rfid_attendance.ino</code>{" "}
                par saved hai.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
