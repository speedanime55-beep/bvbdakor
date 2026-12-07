"use client";

import React, { useState, useEffect } from "react";
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  Users,
  BookOpen,
  UserCheck,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Input, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/ToastProvider";
import { DepartmentItem } from "@/lib/types";

export default function AdminDepartmentsPage() {
  const toast = useToast();
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [activeDept, setActiveDept] = useState<DepartmentItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const fetchDepartments = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/departments");
      const data = await res.json();
      if (data.departments) setDepartments(data.departments);
    } catch (err) {
      toast.error("Failed to load departments");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const openAddModal = () => {
    setName("");
    setDescription("");
    setAddModalOpen(true);
  };

  const openEditModal = (dept: DepartmentItem) => {
    setActiveDept(dept);
    setName(dept.name);
    setDescription(dept.description || "");
    setEditModalOpen(true);
  };

  const openDeleteDialog = (dept: DepartmentItem) => {
    setActiveDept(dept);
    setDeleteDialogOpen(true);
  };

  const handleAddDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to create department");
        setIsSubmitting(false);
        return;
      }

      toast.success("Department Created", `${name} has been added.`);
      setAddModalOpen(false);
      fetchDepartments();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDept || !name.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/departments/${activeDept.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to update department");
        setIsSubmitting(false);
        return;
      }

      toast.success("Department Updated", "Department details updated.");
      setEditModalOpen(false);
      fetchDepartments();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteDept = async () => {
    if (!activeDept) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/departments/${activeDept.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Error", "Failed to delete department");
        setIsSubmitting(false);
        return;
      }

      toast.success("Department Deleted", "Department removed.");
      setDeleteDialogOpen(false);
      fetchDepartments();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<DepartmentItem>[] = [
    {
      header: "Department Name",
      cell: (d) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">{d.name}</span>
          <span className="text-xs text-slate-500 line-clamp-1">{d.description || "No description"}</span>
        </div>
      ),
    },
    {
      header: "Faculty",
      cell: (d) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
          <UserCheck className="w-3.5 h-3.5" />
          {d._count?.teachers || 0} Faculty
        </span>
      ),
    },
    {
      header: "Courses Offered",
      cell: (d) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
          <BookOpen className="w-3.5 h-3.5" />
          {d._count?.courses || 0} Courses
        </span>
      ),
    },
    {
      header: "Enrolled Students",
      cell: (d) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          <Users className="w-3.5 h-3.5" />
          {d._count?.students || 0} Students
        </span>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (d) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => openEditModal(d)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => openDeleteDialog(d)}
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
        title="Department Management"
        subtitle="Manage academic departments, faculties, and degree branches"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin/dashboard" },
          { label: "Departments" },
        ]}
        user={{ name: "Dr. K. N. Trivedi", email: "admin@college.com", role: "ADMIN" }}
      />

      <DataTable
        data={departments}
        columns={columns}
        searchPlaceholder="Search departments..."
        searchKey={(d) => d.name}
        isLoading={isLoading}
        emptyMessage="No departments found."
        actionButton={
          <Button
            variant="primary"
            onClick={openAddModal}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Department
          </Button>
        }
      />

      {/* Add Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Create Academic Department"
        maxWidth="md"
      >
        <form onSubmit={handleAddDept} className="space-y-4">
          <Input
            label="Department Name"
            placeholder="e.g. Mechanical Engineering"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Textarea
            label="Description"
            placeholder="Describe the department's core focus and research areas..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Create Department
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Department"
        maxWidth="md"
      >
        <form onSubmit={handleEditDept} className="space-y-4">
          <Input
            label="Department Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Textarea
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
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
        onConfirm={handleDeleteDept}
        title="Delete Department"
        message={`Are you sure you want to delete ${activeDept?.name}? All associated courses, subjects, and student enrollments will also be removed.`}
        confirmText="Yes, Delete"
        isLoading={isSubmitting}
      />
    </div>
  );
}
