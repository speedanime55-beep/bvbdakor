"use client";

import React, { useEffect, useState } from "react";
import { Bell } from "lucide-react";

export default function StudentNoticesPage() {
  const [notices, setNotices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/notices")
      .then((r) => r.json())
      .then((d) => {
        setNotices(d.notices || []);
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
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Official Notices</h1>
        <p className="text-sm text-slate-500 mt-1">Updates and announcements from the college</p>
      </div>

      {notices.length > 0 ? (
        <div className="space-y-4">
          {notices.map((notice) => (
            <div key={notice.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4 mb-3">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{notice.title}</h2>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400">
                    {notice.course
                      ? `${notice.course.courseId} • Sem ${notice.semester}`
                      : notice.department?.name || "All Departments"}
                  </span>
                  <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 px-3 py-1 rounded-full">
                    <Bell className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-bold tracking-wider">NEW</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 whitespace-pre-wrap">
                {notice.description}
              </p>
              <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 pt-4 border-t border-slate-50 dark:border-slate-800">
                <span>By: {notice.createdBy}</span>
                <span>•</span>
                <span>{new Date(notice.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center shadow-sm border border-slate-100 dark:border-slate-800">
          <Bell className="w-12 h-12 text-slate-600 dark:text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Notices Available</h3>
        </div>
      )}
    </div>
  );
}
