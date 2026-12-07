"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const feeData = [
  { department: "CSE", paid: 48.5, pending: 8.2 },
  { department: "IT", paid: 42.0, pending: 6.5 },
  { department: "BCA", paid: 28.4, pending: 4.1 },
  { department: "B.Com", paid: 34.0, pending: 5.8 },
  { department: "BBA", paid: 31.2, pending: 4.9 },
  { department: "Science", paid: 22.5, pending: 3.2 },
];

export function FeesBarChart() {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={feeData}
          margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
          <XAxis
            dataKey="department"
            stroke="#94a3b8"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#94a3b8"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `₹${val}L`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0f172a",
              borderColor: "#1e293b",
              borderRadius: "0.75rem",
              color: "#f8fafc",
              fontSize: "12px",
            }}
            formatter={(value: any) => [`₹${value} Lakhs`, ""]}
          />
          <Legend
            verticalAlign="top"
            height={36}
            formatter={(value) => (
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300 capitalize">
                {value === "paid" ? "Fees Collected (₹)" : "Fees Outstanding (₹)"}
              </span>
            )}
          />
          <Bar dataKey="paid" fill="#1e3a8a" radius={[6, 6, 0, 0]} />
          <Bar dataKey="pending" fill="#f59e0b" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const gradeData = [
  { grade: "A+ (90-100%)", count: 45, color: "#10b981" },
  { grade: "A (80-89%)", count: 78, color: "#3b82f6" },
  { grade: "B (70-79%)", count: 62, color: "#6366f1" },
  { grade: "C (60-69%)", count: 34, color: "#f59e0b" },
  { grade: "D (50-59%)", count: 18, color: "#f97316" },
  { grade: "Fail (<50%)", count: 6, color: "#ef4444" },
];

export function PerformanceChart() {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={gradeData}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
          <XAxis
            dataKey="grade"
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
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0f172a",
              borderColor: "#1e293b",
              borderRadius: "0.75rem",
              color: "#f8fafc",
              fontSize: "12px",
            }}
            formatter={(value: any) => [`${value} Students`, "Count"]}
          />
          <Bar dataKey="count" fill="#1e3a8a" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
