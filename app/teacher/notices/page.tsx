"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Bell, Plus, Edit2, Trash2, GraduationCap, AlertCircle } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/ToastProvider";

interface AssignedClassOption {
  courseId: string;
  courseCode: string;
  courseName: string;
  semester: number;
  label: string;
}

export default function TeacherNoticesPage() {
  const toast = useToast();
  const [notices, setNotices] = useState<any[]>([]);
  const [assignedClasses, setAssignedClasses] = useState<AssignedClassOption[]>([]);
  const [teacherId, setTeacherId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [activeNotice, setActiveNotice] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [classKey, setClassKey] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const fetchNotices = useCallback(async () => {
    try {
      const res = await fetch("/api/teacher/notices");
      const d = await res.json();
      if (res.ok) {
        setNotices(d.notices || []);
        setAssignedClasses(d.assignedClasses || []);
        setTeacherId(d.teacherId || "");
      }
    } catch {
      toast.error("Failed to load notices");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  const openAddModal = () => {
    if (assignedClasses.length === 0) {
      toast.error("No Assigned Classes", "Only classes assigned to you can receive your notices.");
      return;
    }
    const first = assignedClasses[0];
    setClassKey(`${first.courseId}::${first.semester}`);
    setTitle("");
    setDescription("");
    setAddModalOpen(true);
  };

  const openEditModal = (notice: any) => {
    setActiveNotice(notice);
    setClassKey(`${notice.courseId}::${notice.semester}`);
    setTitle(notice.title);
    setDescription(notice.description);
    setEditModalOpen(true);
  };

  const parseClassKey = (key: string) => {
    const [courseId, semStr] = key.split("::");
    return { courseId, semester: Number(semStr) };
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const { courseId, semester } = parseClassKey(classKey);
    if (!courseId || !semester) {
      toast.error("Select one of your assigned classes");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/teacher/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, courseId, semester }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error("Failed", json.error || "Could not publish notice");
        return;
      }
      const cls = assignedClasses.find((c) => c.courseId === courseId && c.semester === semester);
      toast.success("Class Notice Published", `Sent to ${cls?.label || "your assigned class"}.`);
      setAddModalOpen(false);
      await fetchNotices();
    } catch {
      toast.error("Network error publishing notice");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNotice) return;
    const { courseId, semester } = parseClassKey(classKey);
    setSubmitting(true);
    try {
      const res = await fetch(`/api/teacher/notices/${activeNotice.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, courseId, semester }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error("Failed", json.error || "Could not update notice");
        return;
      }
      toast.success("Notice Updated", "Your class notice has been updated.");
      setEditModalOpen(false);
      await fetchNotices();
    } catch {
      toast.error("Network error updating notice");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!activeNotice) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/teacher/notices/${activeNotice.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error("Failed", json.error || "Could not delete notice");
        return;
      }
      toast.success("Notice Deleted", "Your class notice was removed.");
      setDeleteDialogOpen(false);
      await fetchNotices();
    } catch {
      toast.error("Network error deleting notice");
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

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Header
          title="Notices & Class Circulars"
          subtitle="View college circulars and send notices strictly to your assigned classes"
        />
        <Button
          onClick={openAddModal}
          disabled={assignedClasses.length === 0}
          leftIcon={<Plus className="w-4 h-4" />}
          className="shrink-0"
        >
          Send Class Notice
        </Button>
      </div>

      {assignedClasses.length === 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 text-xs text-amber-700 dark:text-amber-300 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            You currently have no assigned subjects/classes. Notice publishing unlocks once Admin assigns a class to you.
          </span>
        </div>
      )}

      {notices.length > 0 ? (
        <div className="space-y-4">
          {notices.map((notice) => {
            const isOwnNotice = Boolean(teacherId && notice.teacherId === teacherId);
            const scopeLabel = notice.course
              ? `${notice.course.courseId} • Sem ${notice.semester}`
              : notice.department?.name || "All Departments";

            return (
              <div
                key={notice.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                    {notice.title}
                  </h2>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full inline-flex items-center gap-1 ${
                        notice.course
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
                          : "bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {notice.course && <GraduationCap className="w-3 h-3" />}
                      {scopeLabel}
                    </span>
                    <div className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 px-3 py-1 rounded-full">
                      <Bell className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold tracking-wider">
                        {isOwnNotice ? "MY NOTICE" : "ADMIN"}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 whitespace-pre-wrap">
                  {notice.description}
                </p>
                <div className="flex items-center justify-between gap-4 text-xs font-semibold text-slate-500 pt-4 border-t border-slate-50 dark:border-slate-800">
                  <div className="flex items-center gap-4">
                    <span>By: {notice.createdBy}</span>
                    <span>•</span>
                    <span>
                      {new Date(notice.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  {isOwnNotice && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(notice)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Edit Notice"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveNotice(notice);
                          setDeleteDialogOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Delete Notice"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center shadow-sm border border-slate-100 dark:border-slate-800">
          <Bell className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Notices Available</h3>
        </div>
      )}

      {/* Send Class Notice Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Send Notice to Assigned Class"
        maxWidth="lg"
      >
        <form onSubmit={handlePublish} className="space-y-4">
          <Select
            label="Select Assigned Class"
            required
            value={classKey}
            onChange={(e) => setClassKey(e.target.value)}
            options={assignedClasses.map((c) => ({
              value: `${c.courseId}::${c.semester}`,
              label: c.label,
            }))}
            helperText="Only your assigned courses & semesters appear here."
          />

          <Input
            label="Notice Title"
            required
            placeholder="e.g. Tomorrow's Lab Viva Guidelines"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <Textarea
            label="Notice Message"
            required
            rows={5}
            placeholder="Write your announcement for students of this class..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" type="button" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Publish to Class
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Class Notice Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Class Notice"
        maxWidth="lg"
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <Select
            label="Select Assigned Class"
            required
            value={classKey}
            onChange={(e) => setClassKey(e.target.value)}
            options={assignedClasses.map((c) => ({
              value: `${c.courseId}::${c.semester}`,
              label: c.label,
            }))}
          />
          <Input
            label="Notice Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            label="Notice Message"
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" type="button" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Class Notice"
        message={`Are you sure you want to delete "${activeNotice?.title}"?`}
        confirmText="Yes, Delete"
        isLoading={submitting}
      />
    </div>
  );
}
