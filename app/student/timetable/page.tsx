"use client";

import React, { useEffect, useState } from "react";
import { Clock, MapPin, User, BookOpen } from "lucide-react";

export default function StudentTimetablePage() {
  const [timetable, setTimetable] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/timetable")
      .then((r) => r.json())
      .then((d) => {
        setTimetable(d.timetable || []);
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

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  
  // Group timetable by day
  const groupedTimetable = days.reduce((acc, day) => {
    acc[day] = timetable.filter(t => t.day === day);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Class Timetable</h1>
        <p className="text-sm text-slate-500 mt-1">Your weekly schedule for the current semester</p>
      </div>

      {timetable.length > 0 ? (
        <div className="space-y-6">
          {days.map((day) => {
            const dayClasses = groupedTimetable[day];
            if (!dayClasses || dayClasses.length === 0) return null;

            return (
              <div key={day} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-sm">{day}</h3>
                </div>
                <div className="p-4 sm:p-6">
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {dayClasses.map((cls) => (
                      <div key={cls.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:border-blue-200 dark:hover:border-blue-900 hover:shadow-sm transition-all group">
                        <div className="flex items-center gap-2 mb-3">
                          <Clock className="w-4 h-4 text-blue-600" />
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            {cls.startTime} - {cls.endTime}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors mb-3 leading-tight">
                          {cls.subject?.subjectName}
                        </h4>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{cls.room}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                            <User className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{cls.teacher?.name || "TBA"}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 border border-slate-100 dark:border-slate-800 text-center shadow-sm">
          <Clock className="w-12 h-12 text-slate-600 dark:text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Classes Scheduled</h3>
          <p className="text-sm text-slate-500 mt-1">Your timetable has not been generated for this semester yet.</p>
        </div>
      )}
    </div>
  );
}
