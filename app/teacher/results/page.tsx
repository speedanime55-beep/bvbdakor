"use client";

import React, { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { useToast } from "@/components/ui/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Award, UserCircle, Search, Edit2, Download } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import {
  STUDENT_CATEGORIES,
  getCategoryBadgeVariant,
  normalizeStudentCategory,
} from "@/lib/studentCategories";

function calculateGrade(marks: number, total: number) {
  const pct = (marks / total) * 100;
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "F";
}

export default function TeacherResultsPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [examName, setExamName] = useState("Mid-Term 2026");
  const [students, setStudents] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [activeStudent, setActiveStudent] = useState<any>(null);
  const [formData, setFormData] = useState({ marksObtained: "", totalMarks: "100", remarks: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetch("/api/teacher/results")
      .then((r) => r.json())
      .then((d) => {
        if (d.subjects) {
          setSubjects(d.subjects);
          if (d.subjects.length > 0) setSelectedSubject(d.subjects[0].id);
        }
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!selectedSubject) return;
    setLoading(true);
    fetch(`/api/teacher/results?subjectId=${selectedSubject}`)
      .then((r) => r.json())
      .then((d) => {
        setStudents(d.students || []);
        setResults(d.results || []);
        setLoading(false);
      });
  }, [selectedSubject]);

  const handleEditMarks = (student: any) => {
    const existing = results.find(
      (r) => r.studentId === student.id && r.examName === examName
    );
    setActiveStudent(student);
    setFormData({
      marksObtained: existing ? String(existing.marksObtained) : "",
      totalMarks: existing ? String(existing.totalMarks) : "100",
      remarks: existing ? existing.remarks || "" : "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent || !selectedSubject) return;

    const m = Number(formData.marksObtained);
    const t = Number(formData.totalMarks);
    if (m < 0 || m > t) return toast.error("Invalid marks entered.");

    setIsSubmitting(true);
    const grade = calculateGrade(m, t);

    try {
      const res = await fetch("/api/teacher/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: activeStudent.id,
          subjectId: selectedSubject,
          examName,
          marksObtained: m,
          totalMarks: t,
          grade,
          remarks: formData.remarks,
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Marks saved successfully!");
        setResults((prev) => {
          const others = prev.filter((r) => !(r.studentId === activeStudent.id && r.examName === examName));
          return [...others, data.result];
        });
        setModalOpen(false);
      } else {
        toast.error(data.error || "Failed to save marks.");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading && subjects.length === 0) {
    return (
      <div className="space-y-6 animate-pulse">
        <Header title="Manage Results" subtitle="Enter and publish student marks" />
        <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-2xl w-full"></div>
      </div>
    );
  }

  const filteredStudents = students.filter((s) =>
    selectedCategory ? normalizeStudentCategory(s.category) === selectedCategory : true
  );

  return (
    <div className="space-y-6">
      <Header title="Manage Results" subtitle="Record student performance and grades" />

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Select Subject &amp; Class</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 outline-none focus:border-blue-500"
            >
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.subjectName} — {sub.course?.courseName || "Class"} (Sem {sub.semester})
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Exam Type / Name</label>
            <input
              type="text"
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
              className="w-full text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 outline-none focus:border-blue-500"
              placeholder="e.g. Mid-Term 2026"
            />
          </div>
          <div className="w-full sm:w-48">
            <label className="block text-xs font-semibold text-slate-500 mb-1">Filter by Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 outline-none focus:border-blue-500"
            >
              <option value="">All Categories</option>
              {STUDENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
        {subjects.find((s) => s.id === selectedSubject) && (
          <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 pt-1">
            <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold">
              Class: {subjects.find((s) => s.id === selectedSubject)?.course?.courseName || "N/A"} • Semester{" "}
              {subjects.find((s) => s.id === selectedSubject)?.semester}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono">
              Code: {subjects.find((s) => s.id === selectedSubject)?.subjectId}
            </span>
          </div>
        )}
      </div>
          <div className="flex flex-col sm:flex-row gap-2 mt-4 sm:mt-0">
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={async () => {
                if (!examName || students.length === 0) {
                  toast.error("Nothing to publish", "Please enter an exam name and ensure students are listed.");
                  return;
                }
                setIsSubmitting(true);
                try {
                  const res = await fetch("/api/teacher/results/publish", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ subjectId: selectedSubject, examName }),
                  });
                  const data = await res.json();
                  if (res.ok) {
                    toast.success("Results Published", `Successfully published ${data.count} results.`);
                    window.location.reload();
                  } else {
                    toast.error("Error", data.error);
                  }
                } catch (e) {
                  toast.error("Network error");
                } finally {
                  setIsSubmitting(false);
                }
              }}
              isLoading={isSubmitting}
            >
              Publish Results
            </Button>
            <Button
              variant="primary"
              className="w-full sm:w-auto"



              onClick={() => {
                if (!examName || students.length === 0) {
                  toast.error("Nothing to generate", "Please enter an exam name and ensure students are listed.");
                  return;
                }
                toast.success("Results Generated", "Result marksheet has been generated successfully.");
                setTimeout(() => {
                  const activeSub = subjects.find(sub => sub.id === selectedSubject);
                  const csvData = [
                    ["Student Name", "Student ID", "Category", "Class", "Semester", "Subject", "Exam", "Marks", "Grade"],
                    ...filteredStudents.map(s => {
                      const r = results.find(res => res.studentId === s.id && res.examName === examName);
                      const marksStr = r && r.marksObtained !== undefined ? `${r.marksObtained}/${r.totalMarks}` : "Not Entered";
                      return [
                        s.name,
                        s.studentId,
                        normalizeStudentCategory(s.category),
                        activeSub?.course?.courseName || "",
                        `Sem ${activeSub?.semester || ""}`,
                        activeSub?.subjectName || "",
                        examName,
                        marksStr,
                        r?.grade || "-",
                      ];
                    })
                  ].map(e => e.join(",")).join("\n");
                  
                  const blob = new Blob([csvData], { type: 'text/csv' });
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.setAttribute('hidden', '');
                  a.setAttribute('href', url);
                  a.setAttribute('download', `Results_${examName}.csv`);
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                }, 1000);
              }}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Generate Results
            </Button>
          </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Student Name</th>
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Student ID</th>
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Category</th>
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Marks</th>
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase">Grade</th>
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase text-right">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredStudents.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-500">No students match the selected class/category filter.</td></tr>
              ) : (
                filteredStudents.map((student) => {
                  const res = results.find((r) => r.studentId === student.id && r.examName === examName);
                  return (
                    <tr key={student.id} className="border-b border-slate-50 dark:border-slate-800 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                        {student.name}
                      </td>
                      <td className="py-3 px-4 text-slate-500 font-mono text-xs">{student.studentId}</td>
                      <td className="py-3 px-4">
                        <Badge variant={getCategoryBadgeVariant(student.category)} size="sm">
                          {normalizeStudentCategory(student.category)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        {res ? (
                          <span className="font-bold text-blue-600 dark:text-blue-400">{res.marksObtained} / {res.totalMarks}</span>
                        ) : (
                          <span className="text-slate-400 italic text-xs">Not Entered</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {res ? (
                          <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-md text-xs">
                            {res.grade}
                          </span>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button variant="outline" size="sm" onClick={() => handleEditMarks(student)} leftIcon={<Edit2 className="w-3.5 h-3.5" />}>
                          {res ? "Edit" : "Enter Marks"}
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`Enter Marks - ${activeStudent?.name}`}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm mb-4">
            <span className="font-bold">Exam:</span> {examName}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">Marks Obtained</label>
              <input type="number" required value={formData.marksObtained} onChange={(e) => setFormData({ ...formData, marksObtained: e.target.value })} className="w-full text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 outline-none focus:border-blue-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">Total Marks</label>
              <input type="number" required value={formData.totalMarks} onChange={(e) => setFormData({ ...formData, totalMarks: e.target.value })} className="w-full text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 outline-none focus:border-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">Remarks (Optional)</label>
            <input type="text" value={formData.remarks} onChange={(e) => setFormData({ ...formData, remarks: e.target.value })} className="w-full text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 outline-none focus:border-blue-500" />
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>Save Results</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
