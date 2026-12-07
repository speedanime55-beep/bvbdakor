"use client";

import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { year: "2020", students: 3200, btech: 1400, bca: 800, commerce: 1000 },
  { year: "2021", students: 3800, btech: 1700, bca: 950, commerce: 1150 },
  { year: "2022", students: 4300, btech: 2000, bca: 1100, commerce: 1200 },
  { year: "2023", students: 4850, btech: 2350, bca: 1200, commerce: 1300 },
  { year: "2024", students: 5400, btech: 2650, bca: 1350, commerce: 1400 },
  { year: "2025", students: 6100, btech: 3050, bca: 1500, commerce: 1550 },
  { year: "2026", students: 6850, btech: 3500, bca: 1650, commerce: 1700 },
];

export function EnrollmentChart() {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1e3a8a" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#1e3a8a" stopOpacity={0.0} />
            </linearGradient>
            <linearGradient id="colorBtech" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#d97706" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#d97706" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
          <XAxis
            dataKey="year"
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
            tickFormatter={(value) => `${value}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0f172a",
              borderColor: "#1e293b",
              borderRadius: "0.75rem",
              color: "#f8fafc",
              fontSize: "12px",
            }}
          />
          <Area
            type="monotone"
            dataKey="students"
            name="Total Students"
            stroke="#1e3a8a"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorStudents)"
          />
          <Area
            type="monotone"
            dataKey="btech"
            name="Engineering"
            stroke="#d97706"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorBtech)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
