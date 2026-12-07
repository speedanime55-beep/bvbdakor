"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, Clock, History, User } from "lucide-react";
import Link from "next/link";

export default function TimetableAuditPage() {
  const [audits, setAudits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/timetable/audit")
      .then((r) => r.json())
      .then((d) => {
        setAudits(d.audits || []);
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

  const getActionColor = (action: string) => {
    switch (action) {
      case "CREATE": return "text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/20 ring-green-600/20";
      case "UPDATE": return "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20 ring-blue-600/20";
      case "DELETE": return "text-rose-600 bg-rose-50 dark:text-rose-400 dark:bg-rose-900/20 ring-rose-600/20";
      default: return "text-slate-600 bg-slate-50 dark:text-slate-400 dark:bg-slate-900/20 ring-slate-600/20";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/timetable"
          className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-6 h-6 text-blue-600" />
            Timetable Audit Log
          </h1>
          <p className="text-sm text-slate-500 mt-1">Track all changes made to the timetable</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 whitespace-nowrap">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Timestamp</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Action</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Performed By</th>
                <th className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-300">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {audits.map((audit) => (
                <tr key={audit.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                      <Clock className="w-4 h-4 shrink-0 text-slate-400" />
                      {new Date(audit.timestamp).toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-bold ring-1 ring-inset ${getActionColor(audit.action)}`}>
                      {audit.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                        <User className="w-3 h-3 text-slate-500" />
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">{audit.performedByName}</div>
                        <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500">{audit.performedByRole}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-xs text-slate-600 dark:text-slate-400 max-w-md truncate">
                      {audit.changes ? (
                        <div className="font-mono text-[10px] bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-slate-200 dark:border-slate-800 overflow-x-auto">
                          {audit.changes}
                        </div>
                      ) : (
                        <span className="italic">No details available</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {audits.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                    No audit logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
