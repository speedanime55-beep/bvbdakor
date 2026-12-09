"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  BookOpen,
  CalendarCheck,
  FileText,
  Clock,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  FolderDown,
  Plus,
  QrCode,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { StatCard } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { AttendancePieChart } from "@/components/charts/AttendancePieChart";
import { PerformanceChart } from "@/components/charts/FeesBarChart";

export default function TeacherDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/teacher/dashboard")
      .then((res) => res.json())
      .then((resData) => {
        setData(resData);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  if (isLoading || !data) {
    return (
      <div className="space-y-8 animate-pulse">
        <Header
          title="Faculty Overview Dashboard"
          subtitle="Loading your academic overview..."
        />
        <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-3xl"></div>
      </div>
    );
  }

  const stats = data.stats;
  const teacher = data.teacher;

  return (
    <div className="space-y-8">
      <Header
        title="Faculty Overview Dashboard"
        subtitle={`Welcome back, ${teacher?.name || "Faculty"}`}
      />

      {/* 1. KEY TEACHER STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Assigned Classes"
          value={stats.assignedClasses}
          icon={<BookOpen className="w-5 h-5" />}
          change="Active Term"
          isPositive={true}
          colorVariant="blue"
          subtitle="B.Tech & BCA"
        />
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          icon={<Users className="w-5 h-5" />}
          change="Enrolled in your courses"
          isPositive={true}
          colorVariant="emerald"
          subtitle="CSE Sem 5"
        />
        <StatCard
          title="Pending Submissions"
          value={stats.pendingSubmissions}
          icon={<FileText className="w-5 h-5" />}
          change="To evaluate"
          isPositive={false}
          colorVariant="amber"
          subtitle="Assignments review"
        />
        <StatCard
          title="Today's Schedule"
          value={`${stats.todayClassesCount} Lectures`}
          icon={<Clock className="w-5 h-5" />}
          change="Hall 201 & Lab 3"
          isPositive={true}
          colorVariant="indigo"
          subtitle="Mon - Fri Routine"
        />
      </div>



      {/* 3. TODAY'S TEACHING SCHEDULE & QUICK ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Teaching Actions */}
        <div className="bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-900 text-white p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Teaching Workspace</span>
            </div>
            <h3 className="text-lg font-black tracking-tight text-white">
              Instructor Quick Actions
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Mark today's attendance, create new lab assignments, and grade student submissions.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <Link href="/teacher/qr-attendance" className="block">
              <Button size="sm" className="w-full justify-between bg-emerald-600 hover:bg-emerald-500 text-white border-0">
                <span>Generate Attendance QR</span>
                <QrCode className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/teacher/assignments" className="block">
              <Button variant="outline" size="sm" className="w-full justify-between border-slate-700 text-slate-200 hover:bg-slate-800">
                <span>Post New Assignment</span>
                <Plus className="w-4 h-4 text-amber-400" />
              </Button>
            </Link>
            <Link href="/teacher/materials" className="block">
              <Button variant="outline" size="sm" className="w-full justify-between border-slate-700 text-slate-200 hover:bg-slate-800">
                <span>Upload Study Handouts</span>
                <FolderDown className="w-4 h-4 text-blue-400" />
              </Button>
            </Link>
          </div>
              <Link href="/teacher/results" className="block">
                <Button variant="outline" size="sm" className="w-full justify-between border-slate-700 text-slate-200 hover:bg-slate-800">
                  <span>Generate Results</span>
                  <FileText className="w-4 h-4 text-emerald-400" />
                </Button>
              </Link>
        </div>

        {/* Schedule List */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Daily Lecture Schedule
              </h3>
            </div>
            <Link href="/teacher/timetable" className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline">
              Full Timetable
            </Link>
          </div>

          <div className="space-y-3">
            {data?.todaySchedule?.length > 0 ? (
              data.todaySchedule.map((ts: any) => (
                <div
                  key={ts.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-sm text-slate-900 dark:text-white block">
                      {ts.subject?.subjectName} ({ts.subject?.subjectId})
                    </span>
                    <span className="text-xs text-slate-400">
                      {ts.course?.courseName} • Room: <strong className="text-amber-600">{ts.room}</strong>
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 block font-mono">
                      {ts.startTime} - {ts.endTime}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">{ts.day}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">
                No classes scheduled for today.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Events Section */}
      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Upcoming College Events
              </h3>
            </div>
          </div>
          <div className="space-y-3">
            {data?.events?.length > 0 ? (
              data.events.map((e: any) => (
                <div key={e.id} className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800/30 flex justify-between items-center">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{e.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">{e.description}</p>
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-2">{e.location}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-600 block bg-emerald-100 dark:bg-emerald-900/50 px-2 py-1 rounded-md">
                      {new Date(e.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">No upcoming events scheduled.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
