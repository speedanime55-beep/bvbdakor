"use client";

import React, { useState, useEffect } from "react";
import {
  BookMarked,
  Plus,
  Edit2,
  Trash2,
  UserCheck,
  BookOpen,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/ToastProvider";
import { SubjectItem, CourseItem, TeacherItem } from "@/lib/types";

export default function AdminSubjectsPage() {
  const toast = useToast();
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [activeSubject, setActiveSubject] = useState<SubjectItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedCourseFilter, setSelectedCourseFilter] = useState("");

  const [formData, setFormData] = useState({
    subjectId: "",
    subjectName: "",
    courseId: "",
    semester: 1,
    teacherId: "",
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [subRes, crsRes, tchRes] = await Promise.all([
        fetch("/api/admin/subjects"),
        fetch("/api/admin/courses"),
        fetch("/api/admin/teachers"),
      ]);
      const subData = await subRes.json();
      const crsData = await crsRes.json();
      const tchData = await tchRes.json();

      if (subData.subjects) setSubjects(subData.subjects);
      if (crsData.courses) setCourses(crsData.courses);
      if (tchData.teachers) setTeachers(tchData.teachers);
    } catch (err) {
      toast.error("Failed to load subjects");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setFormData({
      subjectId: "",
      subjectName: "",
      courseId: courses[0]?.id || "",
      semester: 1,
      teacherId: teachers[0]?.id || "",
    });
    setAddModalOpen(true);
  };

  const openEditModal = (s: SubjectItem) => {
    setActiveSubject(s);
    setFormData({
      subjectId: s.subjectId,
      subjectName: s.subjectName,
      courseId: s.courseId,
      semester: s.semester,
      teacherId: s.teacherId || "",
    });
    setEditModalOpen(true);
  };

  const openDeleteDialog = (s: SubjectItem) => {
    setActiveSubject(s);
    setDeleteDialogOpen(true);
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subjectId || !formData.subjectName || !formData.courseId) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to create subject");
        setIsSubmitting(false);
        return;
      }

      toast.success("Subject Registered", `${formData.subjectName} added.`);
      setAddModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubject) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/subjects/${activeSubject.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to update subject");
        setIsSubmitting(false);
        return;
      }

      toast.success("Subject Updated", "Subject details saved.");
      setEditModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSubject = async () => {
    if (!activeSubject) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/subjects/${activeSubject.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Error", "Failed to delete subject");
        setIsSubmitting(false);
        return;
      }

      toast.success("Subject Deleted", "Subject removed.");
      setDeleteDialogOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredSubjects = subjects.filter((s) => {
    if (selectedCourseFilter && s.courseId !== selectedCourseFilter) return false;
    return true;
  });

  const columns: Column<SubjectItem>[] = [
    {
      header: "Subject Code & Name",
      cell: (s) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">{s.subjectName}</span>
          <span className="text-xs text-slate-400 font-mono">{s.subjectId}</span>
        </div>
      ),
    },
    {
      header: "Course & Semester",
      cell: (s) => (
        <div>
          <span className="font-semibold text-slate-800 dark:text-slate-200 block text-xs">
            {s.course?.courseName}
          </span>
          <Badge variant="outline" size="sm" className="mt-0.5">
            Semester {s.semester}
          </Badge>
        </div>
      ),
    },
    {
      header: "Assigned Faculty",
      cell: (s) =>
        s.teacher ? (
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {s.teacher.name}
            </span>
          </div>
        ) : (
          <span className="text-xs text-slate-400 italic">Unassigned</span>
        ),
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (s) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => openEditModal(s)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => openDeleteDialog(s)}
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
        title="Subject Management"
        subtitle="Manage curricula modules, semester mappings, and faculty course allocations"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin/dashboard" },
          { label: "Subjects" },
        ]}
        user={{ name: "Dr. K. N. Trivedi", email: "admin@college.com", role: "ADMIN" }}
      />

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-3">
        <div className="w-56">
          <Select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
          >
            <option value="">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.courseName}
              </option>
            ))}
          </Select>
        </div>
        {selectedCourseFilter && (
          <Button variant="ghost" size="sm" onClick={() => setSelectedCourseFilter("")}>
            Reset Filter
          </Button>
        )}
      </div>

      <DataTable
        data={filteredSubjects}
        columns={columns}
        searchPlaceholder="Search subjects by name or code..."
        searchKey={(s) => `${s.subjectName} ${s.subjectId}`}
        isLoading={isLoading}
        emptyMessage="No subjects found."
        actionButton={
          <Button
            variant="primary"
            onClick={openAddModal}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Subject
          </Button>
        }
      />

      {/* Add Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Register Course Subject"
        maxWidth="lg"
      >
        <form onSubmit={handleAddSubject} className="space-y-4">
          <Input
            label="Subject Code / ID"
            placeholder="e.g. CS501"
            required
            value={formData.subjectId}
            onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
          />
          <Input
            label="Subject Name"
            placeholder="e.g. Data Structures & Algorithms"
            required
            value={formData.subjectName}
            onChange={(e) => setFormData({ ...formData, subjectName: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Course"
              required
              value={formData.courseId}
              onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.courseName}
                </option>
              ))}
            </Select>
            <Select
              label="Semester"
              value={formData.semester}
              onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sm) => (
                <option key={sm} value={sm}>
                  Semester {sm}
                </option>
              ))}
            </Select>
          </div>
          <Select
            label="Assign Teacher / Instructor"
            value={formData.teacherId}
            onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
          >
            <option value="">Leave unassigned</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.department?.name})
              </option>
            ))}
          </Select>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Create Subject
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Subject"
        maxWidth="lg"
      >
        <form onSubmit={handleEditSubject} className="space-y-4">
          <Input
            label="Subject Code"
            required
            value={formData.subjectId}
            onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
          />
          <Input
            label="Subject Name"
            required
            value={formData.subjectName}
            onChange={(e) => setFormData({ ...formData, subjectName: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Course"
              value={formData.courseId}
              onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.courseName}
                </option>
              ))}
            </Select>
            <Select
              label="Semester"
              value={formData.semester}
              onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sm) => (
                <option key={sm} value={sm}>
                  Semester {sm}
                </option>
              ))}
            </Select>
          </div>
          <Select
            label="Assign Teacher"
            value={formData.teacherId}
            onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
          >
            <option value="">Leave unassigned</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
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
        onConfirm={handleDeleteSubject}
        title="Delete Subject"
        message={`Are you sure you want to delete ${activeSubject?.subjectName}? All attendance and exam result records for this subject will be removed.`}
        confirmText="Yes, Delete"
        isLoading={isSubmitting}
      />
    </div>
  );
}
