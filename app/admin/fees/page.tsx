"use client";

import React, { useEffect, useState } from "react";
import {
  CreditCard,
  Search,
  Printer,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Filter,
  Users,
  Receipt,
  FileSpreadsheet,
  SlidersHorizontal,
  X,
  Save,
  Check,
  AlertCircle,
  BookOpen,
  GraduationCap,
  Layers,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/ToastProvider";
import { FeeReceiptModal } from "@/components/fees/FeeReceiptModal";

export default function FeeManagementPage() {
  const toast = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedReceipt, setSelectedReceipt] = useState<{ payment: any; student: any; fee: any } | null>(null);
  const [activeTab, setActiveTab] = useState<"students" | "courses">("students");
  const [editingStudent, setEditingStudent] = useState<any | null>(null);
  const [editTotalFee, setEditTotalFee] = useState<number>(0);
  const [editPaidFee, setEditPaidFee] = useState<number>(0);
  const [savingFee, setSavingFee] = useState<boolean>(false);

  // Course fee structure state
  const [editingCourse, setEditingCourse] = useState<any | null>(null);
  const [courseFeeInput, setCourseFeeInput] = useState<number>(0);
  const [applyToEnrolled, setApplyToEnrolled] = useState<boolean>(true);
  const [savingCourseFee, setSavingCourseFee] = useState<boolean>(false);

  const loadData = () => {
    fetch("/api/admin/fees")
      .then((r) => r.json())
      .then((res) => {
        if (res.error) toast.error(res.error);
        else setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to load fee management data");
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const openSetFeeModal = (stu: any) => {
    setEditingStudent(stu);
    setEditTotalFee(stu.totalFee || 0);
    setEditPaidFee(stu.paidFee || 0);
  };

  const handleSaveFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setSavingFee(true);

    try {
      const res = await fetch("/api/admin/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: editingStudent.id,
          totalFee: Number(editTotalFee),
          paidFee: Number(editPaidFee),
        }),
      });

      const result = await res.json();
      if (!res.ok || result.error) {
        toast.error(result.error || "Failed to update fee");
      } else {
        toast.success(`Fee structure updated for ${editingStudent.name}`);
        setEditingStudent(null);
        loadData();
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update fee");
    } finally {
      setSavingFee(false);
    }
  };

  const openEditCourseFeeModal = (course: any) => {
    setEditingCourse(course);
    setCourseFeeInput(course.semesterFee || 45000);
    setApplyToEnrolled(true);
  };

  const handleSaveCourseFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    setSavingCourseFee(true);

    try {
      const res = await fetch("/api/admin/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: editingCourse.id,
          semesterFee: Number(courseFeeInput),
          applyToAllStudents: applyToEnrolled,
        }),
      });

      const result = await res.json();
      if (!res.ok || result.error) {
        toast.error(result.error || "Failed to update course fee");
      } else {
        toast.success(
          `Fee Structure updated for ${editingCourse.courseName}${
            result.updatedStudentsCount ? ` (${result.updatedStudentsCount} students updated)` : ""
          }`
        );
        setEditingCourse(null);
        loadData();
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update course fee");
    } finally {
      setSavingCourseFee(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-64" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const stats = data?.stats || { totalInvoiced: 0, totalCollected: 0, totalPending: 0, totalTransactions: 0 };
  const students = data?.students || [];
  const courses = data?.courses || [];

  const filteredStudents = students.filter((s: any) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId.toLowerCase().includes(search.toLowerCase()) ||
      s.enrollmentNumber.toLowerCase().includes(search.toLowerCase()) ||
      (s.course && s.course.toLowerCase().includes(search.toLowerCase()));

    const matchStatus =
      statusFilter === "ALL"
        ? true
        : statusFilter === "PAID"
        ? s.paymentStatus === "PAID"
        : s.paymentStatus !== "PAID";

    return matchSearch && matchStatus;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center text-amber-400 shadow-md">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Fee Management & Course Structure</h1>
            <p className="text-xs text-slate-500">
              Institutional Fee Invoicing, Course Fee Master & Verified E-Receipts
            </p>
          </div>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab("students")}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === "students"
              ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Student Fee Register</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {students.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("courses")}
          className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === "courses"
              ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Course Fee Structure Master (B.Tech, B.Com, BBA, etc.)</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-black">
            {courses.length} Courses
          </span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Invoiced</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1 font-mono">
            {formatCurrency(stats.totalInvoiced)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Across all registered students</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Collections Received</p>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 font-mono">
            {formatCurrency(stats.totalCollected)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">{stats.totalTransactions} Verified E-Transactions</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider">Pending Dues</p>
          <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1 font-mono">
            {formatCurrency(stats.totalPending)}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Outstanding semester balance</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Recovery Ratio</p>
          <p className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1 font-mono">
            {stats.totalInvoiced > 0 ? Math.round((stats.totalCollected / stats.totalInvoiced) * 100) : 0}%
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Institutional Collection Efficiency</p>
        </div>
      </div>

      {activeTab === "students" ? (
        <>
          {/* Search & Filter Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search student, ID, or course..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-semibold">
                <button
                  onClick={() => setStatusFilter("ALL")}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    statusFilter === "ALL"
                      ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  All ({students.length})
                </button>
                <button
                  onClick={() => setStatusFilter("PAID")}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    statusFilter === "PAID"
                      ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-sm"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Paid
                </button>
                <button
                  onClick={() => setStatusFilter("PENDING")}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    statusFilter === "PENDING"
                      ? "bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-sm"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Pending
                </button>
              </div>
            </div>
          </div>

          {/* Students Fee Register Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Program & Sem</th>
                    <th className="py-3 px-4">Total Invoiced</th>
                    <th className="py-3 px-4">Paid Amount</th>
                    <th className="py-3 px-4">Pending Due</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500">
                        No student records match the search filter.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((stu: any) => (
                      <tr key={stu.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900 dark:text-white uppercase">{stu.name}</p>
                          <p className="text-[10px] text-slate-500 font-mono">
                            {stu.enrollmentNumber} • {stu.studentId}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                          <p className="font-semibold">{stu.course}</p>
                          <p className="text-[10px] text-slate-400">Semester {stu.semester}</p>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-medium text-slate-900 dark:text-white">
                          {formatCurrency(stu.totalFee)}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(stu.paidFee)}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-rose-600 dark:text-rose-400">
                          {formatCurrency(stu.pendingFee)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              stu.paymentStatus === "PAID"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900"
                                : stu.paymentStatus === "PARTIALLY_PAID"
                                ? "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400 border border-amber-200 dark:border-amber-900"
                                : "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400 border border-rose-200 dark:border-rose-900"
                            }`}
                          >
                            {stu.paymentStatus === "PAID" ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            <span>{stu.paymentStatus}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openSetFeeModal(stu)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-400 font-bold text-xs transition-colors"
                              title="Set or update student fee structure"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" />
                              <span>Set Fee</span>
                            </button>

                            {stu.payments && stu.payments.length > 0 ? (
                              <button
                                onClick={() =>
                                  setSelectedReceipt({
                                    payment: stu.payments[0],
                                    student: stu,
                                    fee: { totalFee: stu.totalFee, paidFee: stu.paidFee, pendingFee: stu.pendingFee },
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-600 dark:text-blue-400 font-bold text-xs transition-colors"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>Receipt</span>
                              </button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* Course Fee Structure Master Tab */
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-purple-900/20 p-6 rounded-3xl border border-blue-500/20">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-500" />
              <span>Official Institutional Course Fee Structure</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
              Yahan se College Management har program (B.Tech, B.Com, BBA, BCA, M.Sc) ki standard semester fee set aur update kar sakti hai. Jab aap yahan se fee change karenge, toh aap ek click me us course ke sabhi students ki fee ko bhi sync/update kar sakte hain.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course: any) => (
              <div
                key={course.id}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 font-mono text-[11px] font-bold border border-blue-200 dark:border-blue-900/50">
                      {course.courseId}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      Duration: {course.duration}
                    </span>
                  </div>

                  <h3 className="text-base font-black text-slate-900 dark:text-white leading-snug">
                    {course.courseName}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Department: <span className="font-medium text-slate-700 dark:text-slate-300">{course.department}</span>
                  </p>

                  <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800">
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                      Standard Semester Tuition Fee
                    </p>
                    <p className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono mt-1">
                      {formatCurrency(course.semesterFee || 45000)}
                      <span className="text-xs text-slate-400 font-normal"> / semester</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Enrolled Students: <strong className="text-slate-900 dark:text-white">{course.studentsCount || 0} Students</strong>
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => openEditCourseFeeModal(course)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm transition-all"
                  >
                    <SlidersHorizontal className="w-4 h-4" />
                    <span>Configure / Change Course Fee</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Set / Edit Fee Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-blue-700 to-indigo-800 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Set Student Fee Structure</h3>
                <p className="text-xs text-blue-100">BVB Dakor Official Fee Configuration</p>
              </div>
              <button
                onClick={() => setEditingStudent(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFee} className="p-6 space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                <p className="font-bold text-slate-900 dark:text-white uppercase">{editingStudent.name}</p>
                <p className="text-slate-500 font-mono mt-0.5">
                  Roll: {editingStudent.enrollmentNumber} • ID: {editingStudent.studentId}
                </p>
                <p className="text-blue-600 dark:text-blue-400 font-medium mt-0.5">
                  {editingStudent.course} (Sem {editingStudent.semester})
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                  Total Invoiced Fee (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  required
                  value={editTotalFee}
                  onChange={(e) => setEditTotalFee(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-bold text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <p className="text-[11px] text-slate-400 mt-1">Total semester tuition + laboratory fee.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                  Pre-paid / Scholarship / Waiver (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  max={editTotalFee}
                  step="500"
                  value={editPaidFee}
                  onChange={(e) => setEditPaidFee(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-bold text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <p className="text-[11px] text-slate-400 mt-1">Amount already paid or deducted via fee waiver.</p>
              </div>

              {/* Dynamic Calculation Preview */}
              <div className="bg-blue-50/60 dark:bg-blue-950/40 p-4 rounded-2xl border border-blue-200/60 dark:border-blue-900/40 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Net Pending Due:</span>
                  <span className="font-mono font-black text-rose-600 dark:text-rose-400">
                    {formatCurrency(Math.max(0, Number(editTotalFee || 0) - Number(editPaidFee || 0)))}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Calculated Status:</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400 uppercase text-[11px]">
                    {Math.max(0, Number(editTotalFee || 0) - Number(editPaidFee || 0)) === 0
                      ? "PAID"
                      : Number(editPaidFee || 0) > 0
                      ? "PARTIALLY_PAID"
                      : "PENDING"}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingFee}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white font-bold text-xs shadow-md transition-all disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingFee ? "Saving..." : "Save Fee"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Course Fee Structure Configuration Modal */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-blue-700 to-indigo-800 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Configure Course Fee Structure</h3>
                <p className="text-xs text-blue-100">BVB Dakor Academic Fee Master</p>
              </div>
              <button
                onClick={() => setEditingCourse(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCourseFee} className="p-6 space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                <p className="font-bold text-slate-900 dark:text-white">{editingCourse.courseName}</p>
                <p className="text-slate-500 font-mono mt-0.5">
                  Code: {editingCourse.courseId} • Department: {editingCourse.department}
                </p>
                <p className="text-blue-600 dark:text-blue-400 font-medium mt-0.5">
                  Currently Enrolled: {editingCourse.studentsCount || 0} Students
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
                  Semester Tuition & Training Fee (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="500"
                  required
                  value={courseFeeInput}
                  onChange={(e) => setCourseFeeInput(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono font-bold text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Har naye admission aur semester renewal par yeh fee automatic apply hogi.
                </p>
              </div>

              <div className="bg-amber-50/70 dark:bg-amber-950/30 p-3.5 rounded-2xl border border-amber-200/70 dark:border-amber-900/40">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyToEnrolled}
                    onChange={(e) => setApplyToEnrolled(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-amber-900 dark:text-amber-200">
                      Sync to existing enrolled students
                    </span>
                    <p className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5">
                      Check karne par is course ke sabhi {editingCourse.studentsCount || 0} students ki total invoiced fee turant update ho jayegi.
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCourseFee}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-600 hover:to-indigo-600 text-white font-bold text-xs shadow-md transition-all disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingCourseFee ? "Saving..." : "Save Course Fee"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Printable Receipt Modal for Admin */}
      {selectedReceipt && (
        <FeeReceiptModal
          isOpen={!!selectedReceipt}
          onClose={() => setSelectedReceipt(null)}
          payment={selectedReceipt.payment}
          student={selectedReceipt.student}
          fee={selectedReceipt.fee}
        />
      )}
    </div>
  );
}
