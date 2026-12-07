"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, User, Building2 } from "lucide-react";

export default function StudentSubjectsPage() {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/subjects")
      .then((r) => r.json())
      .then((d) => {
        setSubjects(d.subjects || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Enrolled Subjects</h1>
        <p className="text-sm text-slate-500 mt-1">Current semester curriculum and faculty details</p>
      </div>

      {subjects.length > 0 ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <div key={subject.id} className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div className="text-right">
                  <span className="inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    Sem {subject.semester}
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors leading-tight">
                  {subject.subjectName}
                </h3>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1.5 uppercase tracking-wider">
                  Code: {subject.subjectId}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <User className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                  <span className="font-medium truncate">{subject.teacher?.name || "Faculty Pending"}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <Building2 className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                  <span className="font-medium truncate">{subject.course?.courseName}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 border border-slate-100 dark:border-slate-800 text-center shadow-sm">
          <BookOpen className="w-12 h-12 text-slate-600 dark:text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Subjects Found</h3>
          <p className="text-sm text-slate-500 mt-1">You are not currently enrolled in any subjects for this semester.</p>
        </div>
      )}
    </div>
  );
}
