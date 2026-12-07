"use client";

import React, { useState, useEffect } from "react";
import {
  UserCheck,
  Plus,
  Edit2,
  Trash2,
  Eye, Lock,
  Mail,
  Phone,
  Building2,
  BookOpen,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/ToastProvider";
import { TeacherItem, DepartmentItem, CourseItem } from "@/lib/types";

export default function AdminTeachersPage() {
  const toast = useToast();
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [activeTeacher, setActiveTeacher] = useState<TeacherItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedDept, setSelectedDept] = useState("");

  const [formData, setFormData] = useState({
    teacherId: "",
    name: "",
    email: "",
    phone: "",
    departmentId: "",
    password: "",
    isClassTeacher: false,
    classTeacherCourseId: "",
    classTeacherSemester: "" as number | string,
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [tchRes, deptRes, coursesRes] = await Promise.all([
        fetch("/api/admin/teachers"),
        fetch("/api/admin/departments"),
        fetch("/api/admin/courses"),
      ]);
      const tchData = await tchRes.json();
      const deptData = await deptRes.json();
      const coursesData = await coursesRes.json();

      if (tchData.teachers) setTeachers(tchData.teachers);
      if (deptData.departments) setDepartments(deptData.departments);
      if (coursesData.courses) setCourses(coursesData.courses);
    } catch (err) {
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    const nextNum = teachers.length + 101;
    setFormData({
      teacherId: `TCH-${nextNum}`,
      name: "",
      email: "",
      phone: "+91 98250 00000",
      departmentId: departments[0]?.id || "",
      password: "teacher123",
      isClassTeacher: false,
      classTeacherCourseId: "",
      classTeacherSemester: "",
    });
    setAddModalOpen(true);
  };

  const openEditModal = (teacher: TeacherItem) => {
    setActiveTeacher(teacher);
    setFormData({
      teacherId: teacher.teacherId,
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone || "",
      departmentId: teacher.departmentId,
      password: "",
      isClassTeacher: teacher.isClassTeacher || false,
      classTeacherCourseId: teacher.classTeacherCourseId || "",
      classTeacherSemester: teacher.classTeacherSemester || "",
    });
    setEditModalOpen(true);
  };

  const openViewModal = (teacher: TeacherItem) => {
    setActiveTeacher(teacher);
    setViewModalOpen(true);
  };

  const openDeleteDialog = (teacher: TeacherItem) => {
    setActiveTeacher(teacher);
    setDeleteDialogOpen(true);
  };


  const openPasswordModal = (teacher: TeacherItem) => {
    setActiveTeacher(teacher);
    setNewPassword("");
    setPasswordModalOpen(true);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !activeTeacher?.userId) return;
    
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/users/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: activeTeacher.userId, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Password Updated", "Faculty password changed successfully.");
        setPasswordModalOpen(false);
      } else {
        toast.error("Failed to change password", data.error);
      }
    } catch (err) {
      toast.error("Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.departmentId) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to add faculty member.");
        setIsSubmitting(false);
        return;
      }

      toast.success("Faculty Registered", `${formData.name} has been appointed.`);
      setAddModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTeacher) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/teachers/${activeTeacher.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to update faculty.");
        setIsSubmitting(false);
        return;
      }

      toast.success("Faculty Updated", "Information updated successfully.");
      setEditModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTeacher = async () => {
    if (!activeTeacher) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/teachers/${activeTeacher.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Error", "Failed to delete teacher record.");
        setIsSubmitting(false);
        return;
      }

      toast.success("Faculty Removed", "Faculty member record was deleted.");
      setDeleteDialogOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTeachers = teachers.filter((t) => {
    if (selectedDept && t.departmentId !== selectedDept) return false;
    return true;
  });

  const columns: Column<TeacherItem>[] = [
    {
      header: "Faculty Member",
      cell: (t) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center text-xs shrink-0 border border-amber-200 dark:border-amber-900">
            {t.name.charAt(0)}
          </div>
          <div>
            <span className="font-bold text-slate-900 dark:text-white block">{t.name}</span>
            <span className="text-xs text-slate-400 font-mono">{t.teacherId}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Department",
      cell: (t) => (
        <Badge variant="gold" size="sm">
          {t.department?.name || "N/A"}
        </Badge>
      ),
    },
    {
      header: "Assigned Subjects",
      cell: (t) => (
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {t.subjects?.length ? `${t.subjects.length} Subjects` : "0 Subjects"}
        </span>
      ),
    },
    {
      header: "Contact Info",
      cell: (t) => (
        <div className="text-xs text-slate-500">
          <p className="truncate max-w-[200px]">{t.email}</p>
          <p className="text-[11px] text-slate-400">{t.phone || "No phone"}</p>
        </div>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (t) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => openViewModal(t)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="View Profile"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => openEditModal(t)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Edit Faculty"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => openPasswordModal(t)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-purple-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Change Password"
          >
            <Lock className="w-4 h-4" />
          </button>
          <button
            onClick={() => openDeleteDialog(t)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Delete Faculty"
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
        title="Teacher & Faculty Management"
        subtitle="Manage professor designations, departments, assignments, and subjects"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin/dashboard" },
          { label: "Teachers" },
        ]}
        user={{ name: "Dr. K. N. Trivedi", email: "admin@college.com", role: "ADMIN" }}
      />

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-3">
        <div className="w-56">
          <Select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
        </div>
        {selectedDept && (
          <Button variant="ghost" size="sm" onClick={() => setSelectedDept("")}>
            Reset Filter
          </Button>
        )}
      </div>

      <DataTable
        data={filteredTeachers}
        columns={columns}
        searchPlaceholder="Search by name, ID, or email..."
        searchKey={(t) => `${t.name} ${t.teacherId} ${t.email}`}
        isLoading={isLoading}
        emptyMessage="No faculty members found."
        actionButton={
          <Button
            variant="gold"
            onClick={openAddModal}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add New Faculty
          </Button>
        }
      />

      {/* Add Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Appoint New Faculty Member"
        maxWidth="lg"
      >
        <form onSubmit={handleAddTeacher} className="space-y-4">
          <Input
            label="Teacher ID"
            required
            value={formData.teacherId}
            onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
          />
          <Input
            label="Full Name"
            placeholder="e.g. Dr. Rajesh Sharma"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <Input
            label="Email Address (Login ID)"
            type="email"
            placeholder="dr.sharma@college.com"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <Input
            label="Contact Phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Select
            label="Academic Department"
            required
            value={formData.departmentId}
            onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
          >
            <option value="">Select Department</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
          <div className="flex items-center gap-2 mt-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <input
              type="checkbox"
              id="isClassTeacher"
              checked={formData.isClassTeacher}
              onChange={(e) => setFormData({ ...formData, isClassTeacher: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
            />
            <label htmlFor="isClassTeacher" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Assign as Class Teacher
            </label>
          </div>
          {formData.isClassTeacher && (
            <div className="grid grid-cols-2 gap-4 mt-2">
              <Select
                label="Class Course"
                value={formData.classTeacherCourseId}
                onChange={(e) => setFormData({ ...formData, classTeacherCourseId: e.target.value })}
              >
                <option value="">Select Course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.courseName}
                  </option>
                ))}
              </Select>
              <Input
                label="Class Semester"
                type="number"
                value={formData.classTeacherSemester}
                onChange={(e) => setFormData({ ...formData, classTeacherSemester: e.target.value ? Number(e.target.value) : "" })}
                placeholder="e.g. 1"
              />
            </div>
          )}
          <Input
            label="Default Password"
            required
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" isLoading={isSubmitting}>
              Register Faculty
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Faculty Member"
        maxWidth="lg"
      >
        <form onSubmit={handleEditTeacher} className="space-y-4">
          <Input label="Teacher ID" disabled value={formData.teacherId} />
          <Input
            label="Full Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <Input
            label="Email Address"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <Input
            label="Contact Phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Select
            label="Department"
            value={formData.departmentId}
            onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
          <div className="flex items-center gap-2 mt-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <input
              type="checkbox"
              id="isClassTeacher"
              checked={formData.isClassTeacher}
              onChange={(e) => setFormData({ ...formData, isClassTeacher: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
            />
            <label htmlFor="isClassTeacher" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Assign as Class Teacher
            </label>
          </div>
          {formData.isClassTeacher && (
            <div className="grid grid-cols-2 gap-4 mt-2">
              <Select
                label="Class Course"
                value={formData.classTeacherCourseId}
                onChange={(e) => setFormData({ ...formData, classTeacherCourseId: e.target.value })}
              >
                <option value="">Select Course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.courseName}
                  </option>
                ))}
              </Select>
              <Input
                label="Class Semester"
                type="number"
                value={formData.classTeacherSemester}
                onChange={(e) => setFormData({ ...formData, classTeacherSemester: e.target.value ? Number(e.target.value) : "" })}
                placeholder="e.g. 1"
              />
            </div>
          )}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" isLoading={isSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        title="Faculty Profile Details"
        maxWidth="md"
      >
        {activeTeacher && (
          <div className="space-y-5">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">
              <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white font-bold flex items-center justify-center text-xl shrink-0 shadow-md">
                {activeTeacher.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                  {activeTeacher.name}
                </h3>
                <p className="text-xs text-amber-600 font-semibold">{activeTeacher.teacherId}</p>
                <p className="text-xs text-slate-400 mt-0.5">{activeTeacher.department?.name}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <span>{activeTeacher.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>{activeTeacher.phone || "No phone registered"}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <Button variant="secondary" onClick={() => setViewModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteTeacher}
        title="Remove Faculty Member"
        message={`Are you sure you want to remove ${activeTeacher?.name} (${activeTeacher?.teacherId})? All assigned subjects will be unassigned.`}
        confirmText="Yes, Remove"
        isLoading={isSubmitting}
      />
      {/* PASSWORD RESET MODAL */}
      <Modal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Password"
      >
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm mb-4">
            <span className="font-bold">Faculty:</span> {activeTeacher?.name} ({activeTeacher?.teacherId})
          </div>
          <Input
            label="New Password"
            type="text"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            placeholder="Enter new password"
          />
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setPasswordModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
