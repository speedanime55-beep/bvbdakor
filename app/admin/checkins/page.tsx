"use client";

import React, { useEffect, useState } from "react";

export default function CampusCheckinsPage() {
  const [checkins, setCheckins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/checkins")
      .then(res => res.json())
      .then(data => {
        setCheckins(data.checkins || []);
        setLoading(false);
      });
  }, []);

  const handleAction = async (id: string, action: string) => {
    await fetch("/api/admin/checkins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action })
    });
    window.location.reload();
  };

  if (loading) return <div>Loading Today's Campus Present...</div>;

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold">Campus Present Verification</h1>
      
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden p-6">
        {checkins.length === 0 ? (
          <p>No check-ins found for today.</p>
        ) : (
          <div className="space-y-4">
            {checkins.map(c => (
              <div key={c.id} className="flex justify-between p-4 border border-slate-800 rounded">
                <div>
                  <p className="font-bold">{c.student?.name}</p>
                  <p className="text-sm text-slate-400">{c.status}</p>
                </div>
                {c.status === "PENDING" && (
                  <div className="flex gap-2">
                    <button onClick={() => handleAction(c.id, "APPROVE")} className="text-emerald-500">Approve</button>
                    <button onClick={() => handleAction(c.id, "REJECT")} className="text-red-500">Reject</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
