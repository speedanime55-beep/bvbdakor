"use client";

import React, { useEffect, useState } from "react";
import { Server, Activity, ShieldAlert, Sparkles, CheckCircle, XCircle } from "lucide-react";

export default function AIControlPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/ai-control")
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-6 text-center text-slate-500 animate-pulse">Loading AI Control Center...</div>;
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-500" /> AI Control Center
          </h1>
          <p className="text-slate-400 text-sm">Manage GenAI models, limits, and monitoring</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gemini Provider Status */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl relative overflow-hidden">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-bold text-white">Google Gemini</h3>
            {data?.config?.geminiStatus === 'Connected' ? (
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            ) : (
              <XCircle className="w-5 h-5 text-red-500" />
            )}
          </div>
          <div className="space-y-2 text-sm">
            <p className="flex justify-between text-slate-400">Status <span className={data?.config?.geminiStatus === 'Connected' ? 'text-emerald-400' : 'text-red-400'}>{data?.config?.geminiStatus}</span></p>
            <p className="flex justify-between text-slate-400">Model <span className="text-white">{data?.config?.geminiModel}</span></p>
          </div>
        </div>

        {/* Groq Provider Status */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl relative overflow-hidden">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-bold text-white">Groq API</h3>
            {data?.config?.groqStatus === 'Connected' ? (
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            ) : (
              <XCircle className="w-5 h-5 text-red-500" />
            )}
          </div>
          <div className="space-y-2 text-sm">
            <p className="flex justify-between text-slate-400">Status <span className={data?.config?.groqStatus === 'Connected' ? 'text-emerald-400' : 'text-red-400'}>{data?.config?.groqStatus}</span></p>
            <p className="flex justify-between text-slate-400">Model <span className="text-white">{data?.config?.groqModel}</span></p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-white">Today's Usage</h3>
          </div>
          <p className="text-3xl font-black text-white">{data?.stats?.todayRequests || 0}</p>
          <p className="text-xs text-slate-500 mt-1">requests across all models</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-white">Global Rate Limit</h3>
          </div>
          <p className="text-3xl font-black text-white">{data?.config?.rateLimit || 100}</p>
          <p className="text-xs text-slate-500 mt-1">req / student / day</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-800">
          <h2 className="font-bold text-lg">Recent AI Logs</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-slate-300">
            <thead className="text-xs text-slate-400 uppercase bg-slate-950 border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Time</th>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Provider</th>
                <th className="px-6 py-4">Feature</th>
                <th className="px-6 py-4">Tokens</th>
              </tr>
            </thead>
            <tbody>
              {data?.recentLogs?.map((log: any) => (
                <tr key={log.id} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                  <td className="px-6 py-4">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="px-6 py-4">{log.user?.name || 'Unknown'}</td>
                  <td className="px-6 py-4">
                    <span className={"px-2 py-1 rounded-full text-xs font-bold " + (log.provider === "gemini" ? "bg-blue-900/50 text-blue-400" : "bg-orange-900/50 text-orange-400")}>
                      {log.provider}
                    </span>
                  </td>
                  <td className="px-6 py-4">{log.feature}</td>
                  <td className="px-6 py-4 text-slate-500">{log.inputTokens || '-'}</td>
                </tr>
              ))}
              {data?.recentLogs?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No AI usage recorded yet</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
