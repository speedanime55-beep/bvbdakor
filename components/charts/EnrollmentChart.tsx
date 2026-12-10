"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface DepartmentMetric {
  id: string;
  name: string;
  _count?: {
    students: number;
    teachers: number;
    courses: number;
  };
}

interface CourseMetric {
  id: string;
  courseId: string;
  courseName: string;
  _count?: {
    students: number;
    subjects: number;
  };
}

interface EnrollmentChartProps {
  departments?: DepartmentMetric[];
  courses?: CourseMetric[];
}

function shortenLabel(label: string, maxLen = 16): string {
  if (!label) return "N/A";
  return label.length > maxLen ? `${label.slice(0, maxLen - 1)}…` : label;
}

export function EnrollmentChart({
  departments = [],
  courses = [],
}: EnrollmentChartProps) {
  const [view, setView] = useState<"departments" | "courses">("departments");

  const departmentData = useMemo(
    () =>
      departments.map((d) => ({
        label: shortenLabel(d.name, 18),
        fullName: d.name,
        students: d._count?.students ?? 0,
        teachers: d._count?.teachers ?? 0,
        courses: d._count?.courses ?? 0,
      })),
    [departments]
  );

  const courseData = useMemo(
    () =>
      courses.map((c) => ({
        label: c.courseId || shortenLabel(c.courseName, 14),
        fullName: c.courseName,
        students: c._count?.students ?? 0,
        subjects: c._count?.subjects ?? 0,
      })),
    [courses]
  );

  const activeData = view === "departments" ? departmentData : courseData;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800/80 p-1 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setView("departments")}
            className={`px-3 py-1 rounded-lg transition-colors ${
              view === "departments"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            By Department
          </button>
          <button
            type="button"
            onClick={() => setView("courses")}
            className={`px-3 py-1 rounded-lg transition-colors ${
              view === "courses"
                ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            By Course
          </button>
        </div>
      </div>

      {activeData.length === 0 ? (
        <div className="w-full h-72 flex items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-sm text-slate-400">
          No {view === "departments" ? "department" : "course"} records found in database.
        </div>
      ) : (
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={activeData}
              margin={{ top: 10, right: 16, left: -16, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
              <XAxis
                dataKey="label"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(59, 130, 246, 0.08)" }}
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#1e293b",
                  borderRadius: "0.75rem",
                  color: "#f8fafc",
                  fontSize: "12px",
                }}
                labelFormatter={(_label, payload) =>
                  payload?.[0]?.payload?.fullName || _label
                }
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              <Bar
                dataKey="students"
                name="Students"
                fill="#3b82f6"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
              {view === "departments" ? (
                <>
                  <Bar
                    dataKey="teachers"
                    name="Faculty"
                    fill="#f59e0b"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="courses"
                    name="Courses"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </>
              ) : (
                <Bar
                  dataKey="subjects"
                  name="Subjects"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
