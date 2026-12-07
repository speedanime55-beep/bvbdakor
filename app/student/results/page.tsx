"use client";

import React, { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Award, BookOpen, Download } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function StudentResultsPage() {
  const [results, setResults] = useState<any[]>([]);
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/results")
      .then((r) => r.json())
      .then((d) => {
        setResults(d.results || []);
        setStudent(d.student || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Header title="My Results" subtitle="Academic performance & marksheets" />
        <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-2xl w-full"></div>
      </div>
    );
  }

  // Group by Exam Name
  const groupedResults = results.reduce((acc: any, curr: any) => {
    if (!acc[curr.examName]) acc[curr.examName] = [];
    acc[curr.examName].push(curr);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Header title="My Results" subtitle="Academic performance & official marksheets" />
        <Button onClick={handlePrint} variant="outline" leftIcon={<Download className="w-4 h-4" />}>
          Download / Print
        </Button>
      </div>

      {Object.keys(groupedResults).length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-10 border border-slate-200 dark:border-slate-800 text-center">
          <Award className="w-12 h-12 text-slate-600 dark:text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">No Results Found</h3>
          <p className="text-slate-500 text-sm mt-1">Your academic results have not been published yet.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.keys(groupedResults).map((examName) => {
            const examResults = groupedResults[examName];
            const totalObtained = examResults.reduce((sum: number, r: any) => sum + r.marksObtained, 0);
            const totalMax = examResults.reduce((sum: number, r: any) => sum + r.totalMarks, 0);
            const percentage = ((totalObtained / totalMax) * 100).toFixed(2);

            return (
              <div key={examName} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden print:shadow-none print:border-black">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-6 border-b border-slate-200 dark:border-slate-800 print:bg-white print:border-b-2 print:border-black">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white print:text-black">{examName}</h3>
                      <p className="text-sm text-slate-500 print:text-gray-700 mt-1">Semester {student?.semester}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-blue-600 print:text-black">{percentage}%</p>
                      <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Overall</p>
                    </div>
                  </div>
                </div>

                <div className="p-0 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 print:border-black">
                        <th className="py-3 px-6 text-xs font-semibold text-slate-500 uppercase print:text-black">Subject</th>
                        <th className="py-3 px-6 text-xs font-semibold text-slate-500 uppercase print:text-black">Instructor</th>
                        <th className="py-3 px-6 text-xs font-semibold text-slate-500 uppercase text-right print:text-black">Marks</th>
                        <th className="py-3 px-6 text-xs font-semibold text-slate-500 uppercase text-center print:text-black">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm">
                      {examResults.map((r: any) => (
                        <tr key={r.id} className="border-b border-slate-50 dark:border-slate-800 last:border-0 print:border-gray-300">
                          <td className="py-4 px-6 font-semibold text-slate-900 dark:text-slate-100 print:text-black">
                            <div className="flex items-center gap-2">
                              <BookOpen className="w-4 h-4 text-slate-500 dark:text-slate-400 hidden sm:block print:hidden" />
                              {r.subject?.subjectName}
                            </div>
                          </td>
                          <td className="py-4 px-6 text-slate-600 dark:text-slate-400 print:text-black">
                            {r.teacher?.name}
                          </td>
                          <td className="py-4 px-6 text-right font-mono font-bold text-slate-700 dark:text-slate-200 print:text-black">
                            {r.marksObtained} <span className="text-slate-500 dark:text-slate-400 font-normal">/ {r.totalMarks}</span>
                          </td>
                          <td className="py-4 px-6 text-center">
                            <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 font-bold px-3 py-1 rounded-md print:bg-transparent print:text-black print:border print:border-black">
                              {r.grade}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
