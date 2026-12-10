"use client";

import React, { useEffect, useState } from "react";
import { FolderDown, Upload, Trash2, FileText, Download } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";

export default function TeacherMaterialsPage() {
  const [data, setData] = useState<any>({ materials: [], subjects: [] });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "", subjectId: "", file: "" });
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const fetchMaterials = () => {
    fetch("/api/teacher/materials")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const res = await fetch("/api/teacher/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const resData = await res.json();
      
      if (res.ok) {
        toast.success("Study material uploaded");
        setModalOpen(false);
        setFormData({ title: "", description: "", subjectId: "", file: "" });
        fetchMaterials();
      } else {
        toast.error(resData.error || "Failed to upload material");
      }
    } catch (err) {
      toast.error("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { materials = [], subjects = [] } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Study Materials</h1>
          <p className="text-sm text-slate-500 mt-1">Manage and upload study resources for your classes</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Upload className="w-4 h-4 mr-2" /> Upload Material
        </Button>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {materials.length > 0 ? (
          materials.map((material: any) => (
            <div key={material.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-5 flex flex-col group">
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
                  {new Date(material.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </div>
                <a 
                  href={material.file} 
                  target="_blank" 
                  rel="noreferrer"
                  className="p-2 bg-slate-50 dark:bg-slate-800 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-colors"
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
            <FolderDown className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Study Materials</h3>
            <p className="text-sm text-slate-500 mt-1">Upload files, notes, and resources for your students.</p>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Upload Study Material">
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <Input
            label="Material Title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Subject</label>
            <select
              required
              value={formData.subjectId}
              onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-white"
            >
              <option value="">Select a Subject</option>
              {subjects.map((s: any) => (
                <option key={s.id} value={s.id}>
                  {s.subjectName} — {s.course?.courseName || s.subjectId} (Sem {s.semester})
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Description (Optional)"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <Input
            label="File URL"
            type="url"
            required
            placeholder="https://drive.google.com/..."
            value={formData.file}
            onChange={(e) => setFormData({ ...formData, file: e.target.value })}
          />
          <div className="pt-4 flex gap-3">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setModalOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={submitting}>
              {submitting ? "Uploading..." : "Upload"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
