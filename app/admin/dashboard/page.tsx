"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  BookOpen,
  Building2,
  CreditCard,
  AlertCircle,
  CalendarCheck,
  Award,
  ArrowUpRight,
  TrendingUp,
  Bell,
  Calendar,
  Plus,
  ArrowRight,
  Sparkles,
  CheckCircle,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { StatCard } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EnrollmentChart } from "@/components/charts/EnrollmentChart";
import { formatDate } from "@/lib/utils";

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboard = () => {
    setIsLoading(true);
    setError(null);
    fetch("/api/admin/dashboard")
      .then(async (res) => {
        const resData = await res.json();
        if (!res.ok || !resData?.stats) {
          throw new Error(resData?.error || "Failed to load dashboard data");
        }
        setData(resData);
        setIsLoading(false);
      })
      .catch((err: any) => {
        console.error(err);
        setError(err?.message || "Unable to load Admin Dashboard");
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <Header
          title="Admin Overview Dashboard"
          subtitle="Real-time institutional metrics & academic monitoring for BVB Dakor"
        />
        <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-3xl"></div>
      </div>
    );
  }

  if (error || !data?.stats) {
    return (
      <div className="space-y-6">
        <Header
          title="Admin Overview Dashboard"
          subtitle="Real-time institutional metrics & academic monitoring for BVB Dakor"
        />
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/40 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Could not load dashboard metrics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {error || "Please try reloading or signing in again."}
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button size="sm" onClick={loadDashboard}>
              Retry
            </Button>
            <Link href="/admin/login">
              <Button variant="outline" size="sm">
                Back to Admin Login
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const stats = data.stats;

  return (
    <div className="space-y-8">
      <Header
        title="Admin Overview Dashboard"
        subtitle="Real-time institutional metrics & academic monitoring for BVB Dakor"
      />

      {/* 1. KEY STATISTICS CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          icon={<Users className="w-5 h-5" />}
          change="Live database count"
          isPositive={true}
          colorVariant="blue"
          subtitle="Enrolled UG/PG"
        />
        <StatCard
          title="Total Faculty"
          value={stats.totalTeachers}
          icon={<UserCheck className="w-5 h-5" />}
          change="Active records"
          isPositive={true}
          colorVariant="amber"
          subtitle={`Across ${stats.totalDepartments} Departments`}
        />
        <StatCard
          title="Total Courses"
          value={stats.totalCourses}
          icon={<BookOpen className="w-5 h-5" />}
          change="Live catalog"
          isPositive={true}
          colorVariant="emerald"
          subtitle="Across all semesters"
        />
        <StatCard
          title="Total Departments"
          value={stats.totalDepartments}
          icon={<Building2 className="w-5 h-5" />}
          change="Fully operational"
          isPositive={true}
          colorVariant="indigo"
          subtitle="Academic Branches"
        />
      </div>

      {/* 2. RECHARTS VISUALIZATION GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Department & Course Enrollment Chart */}
        <div className="lg:col-span-12 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Live Enrollment &amp; Academic Distribution
              </h2>
              <p className="text-xs text-slate-500">
                Real-time counts of enrolled students, faculty &amp; courses across departments and programmes
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200 dark:border-blue-900">
              Total Enrolled: {stats.totalStudents}
            </span>
          </div>
          <EnrollmentChart
            departments={data.departments || []}
            courses={data.courses || []}
          />
        </div>
      </div>

      {/* 3. QUICK ACTIONS & RECENT NOTICES/EVENTS WIDGETS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Admin Navigation Actions */}
        <div className="bg-gradient-to-br from-navy-950 to-slate-900 text-white p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Administrative Tools</span>
            </div>
            <h3 className="text-lg font-black tracking-tight text-white">
              Institutional Quick Actions
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Fast shortcuts for registering students, publishing official circulars, and downloading comprehensive reports.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <Link href="/admin/students" className="block">
              <Button variant="primary" size="sm" className="w-full justify-between bg-blue-600 hover:bg-blue-700">
                <span>Manage Students</span>
                <Users className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/admin/notices" className="block">
              <Button variant="outline" size="sm" className="w-full justify-between border-slate-700 text-slate-200 hover:bg-slate-800">
                <span>Publish Notice</span>
                <Plus className="w-4 h-4 text-amber-400" />
              </Button>
            </Link>
            <Link href="/admin/courses" className="block">
              <Button variant="outline" size="sm" className="w-full justify-between border-slate-700 text-slate-200 hover:bg-slate-800">
                <span>Manage Courses</span>
                <ArrowRight className="w-4 h-4 text-emerald-400" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Live Notices Feed */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Circulars</h3>
            </div>
            <Link href="/admin/notices" className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {data?.recentNotices?.slice(0, 3).map((n: any) => (
              <div key={n.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-400 text-[10px]">
                  <span className="font-bold text-amber-600">{n.createdBy}</span>
                  <span>{formatDate(n.date)}</span>
                </div>
                <p className="font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">{n.title}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Events Feed */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Upcoming Events</h3>
            </div>
            <Link href="/admin/events" className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {data?.recentEvents?.slice(0, 3).map((e: any) => (
              <div key={e.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs space-y-1">
                <div className="flex items-center justify-between text-[10px] text-blue-600 dark:text-blue-400 font-semibold">
                  <span>{formatDate(e.date)}</span>
                  <span className="text-slate-400">{(e.location || "").split(",")[0]}</span>
                </div>
                <p className="font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">{e.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. RECENT FEE VERIFICATIONS WIDGET (DEVLOPER ONLY) */}
      {data?.isSuperAdmin && (
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Recent Fee Verifications & Semester Promotions</h3>
            </div>
            <Link href="/admin/students" className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold">
              Manage Students
            </Link>
          </div>
          {data?.recentFeePayments?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800">
                    <th className="py-2 text-[10px] font-semibold text-slate-400 uppercase">Student Name</th>
                    <th className="py-2 text-[10px] font-semibold text-slate-400 uppercase">Student ID</th>
                    <th className="py-2 text-[10px] font-semibold text-slate-400 uppercase">Amount Paid</th>
                    <th className="py-2 text-[10px] font-semibold text-slate-400 uppercase">Verified Date</th>
                    <th className="py-2 text-[10px] font-semibold text-slate-400 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="text-xs text-slate-700 dark:text-slate-300">
                  {data.recentFeePayments.map((fee: any) => (
                    <tr key={fee.id} className="border-b border-slate-50 dark:border-slate-800 last:border-0">
                      <td className="py-3 font-semibold">{fee.student?.name}</td>
                      <td className="py-3 text-slate-500 font-mono">{fee.student?.studentId}</td>
                      <td className="py-3 text-emerald-600 font-semibold">₹{fee.paidFee}</td>
                      <td className="py-3">{formatDate(fee.updatedAt)}</td>
                      <td className="py-3">
                        <span className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold text-[10px]">
                          VERIFIED
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-4 text-center">No recent fee verifications found.</p>
          )}
        </div>
      </div>
      )}
    </div>
  );
}
