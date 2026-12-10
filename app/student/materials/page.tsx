"use client";

import React, { useEffect, useState } from "react";
import { FolderDown, Search, Download, FileText, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/Input";

export default function StudentMaterialsPage() {
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("ALL");

  useEffect(() => {
    fetch("/api/student/materials")
      .then((r) => r.json())
      .then((d) => {
        setMaterials(d.materials || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Extract unique subjects for filter
  const subjects = Array.from(new Set(materials.map(m => m.subjectId))).map(id => {
    return materials.find(m => m.subjectId === id)?.subject;
  }).filter(Boolean);

  const filteredMaterials = materials.filter((m) => {
    const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (m.description || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = selectedSubject === "ALL" || m.subjectId === selectedSubject;
    return matchesSearch && matchesSubject;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Study Materials</h1>
          <p className="text-sm text-slate-500 mt-1">Access lecture notes, slides, and reference materials</p>
        </div>
      </div>

      {materials.length > 0 ? (
        <>
          <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 dark:text-slate-400" />
              <input
                type="text"
                placeholder="Search materials by title or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-white"
              />
            </div>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-white min-w-[200px]"
            >
              <option value="ALL">All Subjects</option>
              {subjects.map((sub: any) => (
                <option key={sub.id} value={sub.id}>{sub.subjectName}</option>
              ))}
            </select>
          </div>

          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredMaterials.length > 0 ? (
              filteredMaterials.map((material) => (
                <div key={material.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-5 flex flex-col hover:shadow-md transition-shadow group">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 flex items-center justify-center shrink-0">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-900 dark:text-white truncate">{material.title}</h3>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1 truncate">
                        {material.subject?.subjectName}
                      </p>
                    </div>
                  </div>
                  
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 line-clamp-2 flex-1">
                    {material.description || "No description provided."}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
                    <div className="text-xs text-slate-500">
                      <span className="block text-slate-500 dark:text-slate-400">Uploaded by</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">{material.teacher?.name || "Faculty"}</span>
                    </div>
                    <a 
                      href={material.file} 
                      target="_blank" 
                      rel="noreferrer"
                      className="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-600 dark:hover:bg-blue-600 hover:text-white dark:hover:text-white rounded-lg transition-colors"
                      title="Download/View"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-slate-500">
                No materials match your search criteria.
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 border border-slate-100 dark:border-slate-800 text-center shadow-sm">
          <FolderDown className="w-12 h-12 text-slate-600 dark:text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Study Materials</h3>
          <p className="text-sm text-slate-500 mt-1">Teachers have not uploaded any materials for your subjects yet.</p>
        </div>
      )}
    </div>
  );
}
