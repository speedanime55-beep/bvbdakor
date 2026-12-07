"use client";

import React, { useEffect, useState } from "react";
import { Clock, MapPin, Users, Edit } from "lucide-react";

export default function TeacherTimetablePage() {
  const [timetable, setTimetable] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    day: "",
    startTime: "",
    endTime: "",
    room: "",
  });

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = () => {
    setLoading(true);
    fetch("/api/teacher/timetable")
      .then((r) => r.json())
      .then((d) => {
        setTimetable(d.timetable || d.timetables || []); // Handled both just in case
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const handleEditClick = (cls: any) => {
    setEditingId(cls.id);
    setEditForm({
      day: cls.day,
      startTime: cls.startTime,
      endTime: cls.endTime,
      room: cls.room,
    });
  };

  const handleSave = async (id: string) => {
    try {
      const res = await fetch(`/api/teacher/timetable/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      if (res.ok) {
        setEditingId(null);
        fetchTimetable();
      } else {
        const error = await res.json();
        alert(error.error || "Failed to update timetable");
      }
    } catch (err) {
      alert("An error occurred");
    }
  };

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
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Teaching Schedule</h1>
        <p className="text-sm text-slate-500 mt-1">Your weekly class timetable</p>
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
                  <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {dayClasses.map((cls) => (
                      <div key={cls.id} className="p-5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:border-indigo-200 dark:hover:border-indigo-900 hover:shadow-sm transition-all group relative">
                        
                        {editingId === cls.id ? (
                          <div className="space-y-3">
                            <input
                              type="text"
                              value={editForm.startTime}
                              onChange={(e) => setEditForm({ ...editForm, startTime: e.target.value })}
                              placeholder="Start Time (e.g. 09:00 AM)"
                              className="w-full text-sm border-slate-300 rounded-md"
                            />
                            <input
                              type="text"
                              value={editForm.endTime}
                              onChange={(e) => setEditForm({ ...editForm, endTime: e.target.value })}
                              placeholder="End Time (e.g. 10:00 AM)"
                              className="w-full text-sm border-slate-300 rounded-md"
                            />
                            <input
                              type="text"
                              value={editForm.room}
                              onChange={(e) => setEditForm({ ...editForm, room: e.target.value })}
                              placeholder="Room"
                              className="w-full text-sm border-slate-300 rounded-md"
                            />
                            <select
                              value={editForm.day}
                              onChange={(e) => setEditForm({ ...editForm, day: e.target.value })}
                              className="w-full text-sm border-slate-300 rounded-md"
                            >
                              {days.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleSave(cls.id)}
                                className="px-3 py-1 bg-indigo-600 text-white rounded-md text-xs font-semibold"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="px-3 py-1 bg-slate-200 text-slate-800 rounded-md text-xs font-semibold"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEditClick(cls)}
                              className="absolute top-4 right-4 text-slate-400 hover:text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <div className="flex items-center gap-2 mb-3">
                              <Clock className="w-4 h-4 text-indigo-600" />
                              <span className="text-sm font-black text-slate-900 dark:text-white">
                                {cls.startTime} - {cls.endTime}
                              </span>
                            </div>
                            <h4 className="font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 transition-colors mb-4">
                              {cls.subject?.subjectName}
                            </h4>
                            <div className="space-y-2.5">
                              <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                                <MapPin className="w-4 h-4 shrink-0 text-slate-400" />
                                <span className="truncate">Room: {cls.room}</span>
                              </div>
                              <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                                <Users className="w-4 h-4 shrink-0 text-slate-400" />
                                <span className="truncate">{cls.course?.courseName} • Sem {cls.subject?.semester}</span>
                              </div>
                            </div>
                          </>
                        )}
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
          <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Classes Scheduled</h3>
          <p className="text-sm text-slate-500 mt-1">You don't have any classes assigned in the timetable.</p>
        </div>
      )}
    </div>
  );
}
