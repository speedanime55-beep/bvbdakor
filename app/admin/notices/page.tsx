"use client";

import React, { useState, useEffect } from "react";
import {
  Bell,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  Send,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/ToastProvider";
import { DepartmentItem, NoticeItem } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function AdminNoticesPage() {
  const toast = useToast();
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [activeNotice, setActiveNotice] = useState<NoticeItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    noticeId: "",
    title: "",
    description: "",
    createdBy: "Principal's Office",
    departmentId: "",
    date: "",
  });

  const fetchNotices = async () => {
    setIsLoading(true);
    try {
      const [noticeRes, deptRes] = await Promise.all([
        fetch("/api/admin/notices"),
        fetch("/api/admin/departments"),
      ]);
      const data = await noticeRes.json();
      const deptData = await deptRes.json();
      if (data.notices) setNotices(data.notices);
      if (deptData.departments) setDepartments(deptData.departments);
    } catch (err) {
      toast.error("Failed to load notices");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const openAddModal = () => {
    const nextNum = notices.length + 1;
    setFormData({
      noticeId: `NTC-2026-${String(nextNum).padStart(3, "0")}`,
      title: "",
      description: "",
      createdBy: "Controller of Examinations",
      departmentId: "",
      date: new Date().toISOString().split("T")[0],
    });
    setAddModalOpen(true);
  };

  const openEditModal = (n: NoticeItem) => {
    setActiveNotice(n);
    setFormData({
      noticeId: n.noticeId,
      title: n.title,
      description: n.description,
      createdBy: n.createdBy,
      departmentId: n.departmentId || "",
      date: new Date(n.date).toISOString().split("T")[0],
    });
    setEditModalOpen(true);
  };

  const openDeleteDialog = (n: NoticeItem) => {
    setActiveNotice(n);
    setDeleteDialogOpen(true);
  };

  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to publish notice");
        setIsSubmitting(false);
        return;
      }

      const targetName = departments.find((d) => d.id === formData.departmentId)?.name;
      toast.success(
        "Notice Published",
        targetName
          ? `Circular sent exclusively to ${targetName} department.`
          : "Campus circular is now live for all departments."
      );
      setAddModalOpen(false);
      fetchNotices();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNotice) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/notices/${activeNotice.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to update notice");
        setIsSubmitting(false);
        return;
      }

      toast.success("Notice Updated", "Circular updated successfully.");
      setEditModalOpen(false);
      fetchNotices();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteNotice = async () => {
    if (!activeNotice) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/notices/${activeNotice.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Error", "Failed to delete notice");
        setIsSubmitting(false);
        return;
      }

      toast.success("Notice Removed", "Notice deleted.");
      setDeleteDialogOpen(false);
      fetchNotices();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<NoticeItem>[] = [
    {
      header: "Notice Title & Summary",
      cell: (n) => (
        <div className="max-w-md">
          <span className="font-bold text-slate-900 dark:text-white block text-xs leading-snug">
            {n.title}
          </span>
          <span className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{n.description}</span>
        </div>
      ),
    },
    {
      header: "Target Audience",
      cell: (n) => {
        if (n.course) {
          return (
            <Badge variant="warning" size="sm">
              {n.course.courseId} Sem {n.semester} (Faculty)
            </Badge>
          );
        }
        return (
          <Badge variant={n.department ? "info" : "success"} size="sm">
            {n.department?.name || "All Departments"}
          </Badge>
        );
      },
    },
    {
      header: "Issued By",
      cell: (n) => (
        <Badge variant="gold" size="sm">
          {n.createdBy}
        </Badge>
      ),
    },
    {
      header: "Date Published",
      cell: (n) => (
        <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
          {formatDate(n.date)}
        </span>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (n) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => openEditModal(n)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => openDeleteDialog(n)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Header
        title="Campus Notices & Circulars"
        subtitle="Publish institutional circulars, exam notifications, and campus news"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin/dashboard" },
          { label: "Notices" },
        ]}
        user={{ name: "Dr. K. N. Trivedi", email: "admin@college.com", role: "ADMIN" }}
      />

      <DataTable
        data={notices}
        columns={columns}
        searchPlaceholder="Search notices..."
        searchKey={(n) => `${n.title} ${n.description} ${n.createdBy} ${n.course?.courseId || n.department?.name || "All Departments"}`}
        isLoading={isLoading}
        emptyMessage="No notices published."
        actionButton={
          <Button
            variant="primary"
            onClick={openAddModal}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Publish Notice
          </Button>
        }
      />

      {/* Add Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Publish Official Notice"
        maxWidth="lg"
      >
        <form onSubmit={handleAddNotice} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Notice ID"
              required
              value={formData.noticeId}
              onChange={(e) => setFormData({ ...formData, noticeId: e.target.value })}
            />
            <Input
              label="Issuing Authority"
              placeholder="e.g. Dean of Academic Affairs"
              required
              value={formData.createdBy}
              onChange={(e) => setFormData({ ...formData, createdBy: e.target.value })}
            />
          </div>

          <Select
            label="Target Department"
            value={formData.departmentId}
            onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
            options={[
              { value: "", label: "All Departments (Campus-Wide)" },
              ...departments.map((d) => ({ value: d.id, label: d.name })),
            ]}
          />

          <Input
            label="Notice Title"
            placeholder="e.g. Schedule for Mid-Term Examination 2026"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <Textarea
            label="Detailed Notice Content"
            placeholder="Write the full announcement text here..."
            required
            rows={5}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Broadcast Notice
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Notice"
        maxWidth="lg"
      >
        <form onSubmit={handleEditNotice} className="space-y-4">
          <Input label="Notice ID" disabled value={formData.noticeId} />
          <Input
            label="Issuing Authority"
            required
            value={formData.createdBy}
            onChange={(e) => setFormData({ ...formData, createdBy: e.target.value })}
          />
          <Select
            label="Target Department"
            value={formData.departmentId}
            onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
            options={[
              { value: "", label: "All Departments (Campus-Wide)" },
              ...departments.map((d) => ({ value: d.id, label: d.name })),
            ]}
          />
          <Input
            label="Notice Title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
          <Textarea
            label="Notice Content"
            required
            rows={5}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteNotice}
        title="Delete Notice"
        message={`Are you sure you want to delete "${activeNotice?.title}"?`}
        confirmText="Yes, Delete"
        isLoading={isSubmitting}
      />
    </div>
  );
}
