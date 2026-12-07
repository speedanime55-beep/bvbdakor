"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Users,
  BookMarked,
  Clock,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/ToastProvider";
import { CourseItem, DepartmentItem } from "@/lib/types";

export default function AdminCoursesPage() {
  const toast = useToast();
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [activeCourse, setActiveCourse] = useState<CourseItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [courseId, setCourseId] = useState("");
  const [courseName, setCourseName] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [duration, setDuration] = useState("4 Years");

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [crsRes, deptRes] = await Promise.all([
        fetch("/api/admin/courses"),
        fetch("/api/admin/departments"),
      ]);
      const crsData = await crsRes.json();
      const deptData = await deptRes.json();

      if (crsData.courses) setCourses(crsData.courses);
      if (deptData.departments) setDepartments(deptData.departments);
    } catch (err) {
      toast.error("Failed to load courses");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setCourseId("");
    setCourseName("");
    setDepartmentId(departments[0]?.id || "");
    setDuration("4 Years");
    setAddModalOpen(true);
  };

  const openEditModal = (c: CourseItem) => {
    setActiveCourse(c);
    setCourseId(c.courseId);
    setCourseName(c.courseName);
    setDepartmentId(c.departmentId);
    setDuration(c.duration);
    setEditModalOpen(true);
  };

  const openDeleteDialog = (c: CourseItem) => {
    setActiveCourse(c);
    setDeleteDialogOpen(true);
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !courseName || !departmentId) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, courseName, departmentId, duration }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to create course");
        setIsSubmitting(false);
        return;
      }

      toast.success("Course Created", `${courseName} has been registered.`);
      setAddModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse || !courseName) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/courses/${activeCourse.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, courseName, departmentId, duration }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to update course");
        setIsSubmitting(false);
        return;
      }

      toast.success("Course Updated", "Course details saved.");
      setEditModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCourse = async () => {
    if (!activeCourse) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/courses/${activeCourse.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Error", "Failed to delete course");
        setIsSubmitting(false);
        return;
      }

      toast.success("Course Deleted", "Course removed.");
      setDeleteDialogOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<CourseItem>[] = [
    {
      header: "Course Name & Code",
      cell: (c) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">{c.courseName}</span>
          <span className="text-xs text-slate-400 font-mono">{c.courseId}</span>
        </div>
      ),
    },
    {
      header: "Department",
      cell: (c) => (
        <Badge variant="outline" size="sm">
          {c.department?.name || "N/A"}
        </Badge>
      ),
    },
    {
      header: "Duration",
      cell: (c) => (
        <span className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 font-medium">
          <Clock className="w-3.5 h-3.5 text-amber-500" />
          {c.duration}
        </span>
      ),
    },
    {
      header: "Subjects",
      cell: (c) => (
        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
          {c._count?.subjects || 0} Subjects
        </span>
      ),
    },
    {
      header: "Enrolled",
      cell: (c) => (
        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          {c._count?.students || 0} Students
        </span>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (c) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => openEditModal(c)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => openDeleteDialog(c)}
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
        title="Course Management"
        subtitle="Configure degree programs, branches, and durations"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin/dashboard" },
          { label: "Courses" },
        ]}
        user={{ name: "Dr. K. N. Trivedi", email: "admin@college.com", role: "ADMIN" }}
      />

      <DataTable
        data={courses}
        columns={columns}
        searchPlaceholder="Search courses..."
        searchKey={(c) => `${c.courseName} ${c.courseId}`}
        isLoading={isLoading}
        emptyMessage="No courses found."
        actionButton={
          <Button
            variant="primary"
            onClick={openAddModal}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Course
          </Button>
        }
      />

      {/* Add Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Degree Program / Course"
        maxWidth="md"
      >
        <form onSubmit={handleAddCourse} className="space-y-4">
          <Input
            label="Course Code / ID"
            placeholder="e.g. BTECH-CSE"
            required
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
          />
          <Input
            label="Course Full Name"
            placeholder="e.g. B.Tech Computer Science & Engineering"
            required
            value={courseName}
            onChange={(e) => setCourseName(e.target.value)}
          />
          <Select
            label="Department"
            required
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
          <Select
            label="Course Duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          >
            <option value="4 Years">4 Years (8 Semesters)</option>
            <option value="3 Years">3 Years (6 Semesters)</option>
            <option value="2 Years">2 Years (4 Semesters)</option>
            <option value="1 Year">1 Year (2 Semesters)</option>
          </Select>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Create Course
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Course"
        maxWidth="md"
      >
        <form onSubmit={handleEditCourse} className="space-y-4">
          <Input label="Course Code" required value={courseId} onChange={(e) => setCourseId(e.target.value)} />
          <Input label="Course Name" required value={courseName} onChange={(e) => setCourseName(e.target.value)} />
          <Select label="Department" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
          <Select label="Duration" value={duration} onChange={(e) => setDuration(e.target.value)}>
            <option value="4 Years">4 Years</option>
            <option value="3 Years">3 Years</option>
            <option value="2 Years">2 Years</option>
          </Select>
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
        onConfirm={handleDeleteCourse}
        title="Delete Course"
        message={`Are you sure you want to delete ${activeCourse?.courseName}? All subjects and student enrollments under this course will be deleted.`}
        confirmText="Yes, Delete"
        isLoading={isSubmitting}
      />
    </div>
  );
}
