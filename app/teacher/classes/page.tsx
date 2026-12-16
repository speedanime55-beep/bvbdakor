"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  BookOpen,
  CalendarCheck,
  Mail,
  Phone,
  Eye,
  GraduationCap,
  Search,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { SubjectItem, StudentItem } from "@/lib/types";
import {
  STUDENT_CATEGORIES,
  getCategoryBadgeVariant,
  normalizeStudentCategory,
} from "@/lib/studentCategories";

export default function TeacherClassesPage() {
  const toast = useToast();
  const [subjects, setSubjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState<any | null>(null);
  const [activeStudent, setActiveStudent] = useState<any | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    fetch("/api/teacher/classes")
      .then((res) => res.json())
      .then((data) => {
        if (data.subjects) {
          setSubjects(data.subjects);
          setSelectedSubject(data.subjects[0] || null);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        toast.error("Failed to load assigned classes");
        setIsLoading(false);
      });
  }, []);

  const enrolledStudents = selectedSubject?.course?.students || [];
  const categoryCounts = STUDENT_CATEGORIES.reduce<Record<string, number>>((acc, cat) => {
    acc[cat] = enrolledStudents.filter((st: any) => normalizeStudentCategory(st.category) === cat).length;
    return acc;
  }, {});
  const filteredStudents = enrolledStudents.filter((st: any) => {
    const matchesCategory =
      selectedCategory === "ALL" || normalizeStudentCategory(st.category) === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      st.name?.toLowerCase().includes(q) ||
      st.studentId?.toLowerCase().includes(q) ||
      st.enrollmentNumber?.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <Header
        title="My Classes & Enrolled Students"
        subtitle="Manage student rosters, course syllabi, and individual performance"
        breadcrumbs={[
          { label: "Dashboard", href: "/teacher/dashboard" },
          { label: "My Classes" },
        ]}
        user={{ name: "Dr. Rajesh Sharma", email: "dr.sharma@college.com", role: "TEACHER" }}
      />

      {/* Class Selector Tabs */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2">
        {subjects.map((sub) => {
          const active = selectedSubject?.id === sub.id;
          return (
            <button
              key={sub.id}
              onClick={() => setSelectedSubject(sub)}
              className={`p-4 rounded-2xl border text-left min-w-[240px] transition-all ${
                active
                  ? "bg-amber-600 text-white border-amber-600 shadow-md shadow-amber-600/20"
                  : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono opacity-90">
                  {sub.subjectId}
                </span>
                <Badge variant={active ? "outline" : "gold"} size="sm">
                  Sem {sub.semester}
                </Badge>
              </div>
              <h4 className="font-bold text-sm leading-snug truncate">{sub.subjectName}</h4>
              <p className={`text-xs mt-1 ${active ? "text-amber-100" : "text-slate-400"}`}>
                {sub.course?.courseName} ({sub.course?.students?.length || 0} Students)
              </p>
            </button>
          );
        })}
      </div>

      {/* Students List for selected class */}
      {selectedSubject && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Class Roster: {selectedSubject.subjectName} ({selectedSubject.subjectId})
              </h3>
              <p className="text-xs text-slate-500">
                {selectedSubject.course?.courseName} • Showing {filteredStudents.length} of {enrolledStudents.length} Students
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student, ID, roll no..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Category / Caste Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Filter by Caste / Category:
            </span>
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border ${
                selectedCategory === "ALL"
                  ? "bg-amber-600 text-white border-amber-600 shadow-sm"
                  : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400"
              }`}
            >
              All ({enrolledStudents.length})
            </button>
            {STUDENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border ${
                  selectedCategory === cat
                    ? "bg-amber-600 text-white border-amber-600 shadow-sm"
                    : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400"
                }`}
              >
                {cat} ({categoryCounts[cat] || 0})
              </button>
            ))}
          </div>

          {filteredStudents.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No students found in {selectedCategory === "ALL" ? "this class" : `${selectedCategory} category`}.
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStudents.map((st: any) => (
              <div
                key={st.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center text-xs shrink-0">
                    {st.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {st.name}
                      </h4>
                      <Badge variant={getCategoryBadgeVariant(st.category)} size="sm">
                        {normalizeStudentCategory(st.category)}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-400 font-mono">{st.studentId}</p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      Roll: {st.enrollmentNumber}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Sem {st.semester}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveStudent(st)}
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                  >
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      )}

      {/* Student View Modal */}
      <Modal
        isOpen={!!activeStudent}
        onClose={() => setActiveStudent(null)}
        title="Student Profile"
        maxWidth="md"
      >
        {activeStudent && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
              <div className="w-12 h-12 rounded-xl bg-amber-500 text-white font-bold flex items-center justify-center text-lg">
                {activeStudent.name.charAt(0)}
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  {activeStudent.name}
                </h4>
                <p className="text-amber-600 font-semibold">{activeStudent.studentId}</p>
                <p className="text-slate-400 font-mono">Roll: {activeStudent.enrollmentNumber}</p>
              </div>
            </div>

            <div className="space-y-2 text-slate-600 dark:text-slate-300">
              <p className="flex items-center gap-2">
                Category / Caste:{" "}
                <Badge variant={getCategoryBadgeVariant(activeStudent.category)} size="sm">
                  {normalizeStudentCategory(activeStudent.category)}
                </Badge>
              </p>
              <p>
                Email: <span className="font-semibold text-slate-800 dark:text-slate-200">{activeStudent.email}</span>
              </p>
              <p>
                Phone: <span className="font-semibold text-slate-800 dark:text-slate-200">{activeStudent.phone || "N/A"}</span>
              </p>
              <p>
                Address: <span className="font-semibold text-slate-800 dark:text-slate-200">{activeStudent.address}</span>
              </p>
            </div>

            <div className="pt-3 flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => setActiveStudent(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
