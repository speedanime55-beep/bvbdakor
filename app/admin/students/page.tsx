"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  Eye, Lock,
  Building2,
  BookOpen,
  Mail,
  Phone,
  MapPin,
  Calendar,
  GraduationCap,
  Download,
  Upload,
} from "lucide-react";
import { readSheet } from "read-excel-file/browser";
import writeXlsxFile from "write-excel-file/browser";
import { Header } from "@/components/layout/Header";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/ToastProvider";
import { StudentItem, DepartmentItem, CourseItem } from "@/lib/types";
import {
  STUDENT_CATEGORIES,
  getCategoryBadgeVariant,
  normalizeStudentCategory,
} from "@/lib/studentCategories";

export default function AdminStudentsPage() {
  const toast = useToast();
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [promoteModalOpen, setPromoteModalOpen] = useState(false);
  const [promoteData, setPromoteData] = useState({ courseId: "", currentSemester: 1, examName: "External" });
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [activeStudent, setActiveStudent] = useState<StudentItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filters
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedSem, setSelectedSem] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    studentId: "",
    name: "",
    email: "",
    phone: "",
    departmentId: "",
    courseId: "",
    semester: 1,
    year: 1,
    enrollmentNumber: "",
    category: "General",
    address: "",
    password: "",
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [stuRes, deptRes, crsRes] = await Promise.all([
        fetch("/api/admin/students"),
        fetch("/api/admin/departments"),
        fetch("/api/admin/courses"),
      ]);
      const stuData = await stuRes.json();
      const deptData = await deptRes.json();
      const crsData = await crsRes.json();

      if (stuData.students) setStudents(stuData.students);
      setIsSuperAdmin(Boolean(stuData.isSuperAdmin));
      if (deptData.departments) setDepartments(deptData.departments);
      if (crsData.courses) setCourses(crsData.courses);
    } catch (err) {
      toast.error("Failed to load students data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    const nextNum = students.length + 1;
    setFormData({
      studentId: `STU-2026-${String(nextNum).padStart(3, "0")}`,
      name: "",
      email: "",
      phone: "",
      departmentId: departments[0]?.id || "",
      courseId: courses[0]?.id || "",
      semester: 1,
      year: 1,
      enrollmentNumber: `BVB2026${String(nextNum).padStart(4, "0")}`,
      category: "General",
      address: "Bhavan's Enclave, Station Road, Dakor, Gujarat - 388225",
      password: "student123",
    });
    setAddModalOpen(true);
  };
  const handleDownloadTemplate = async () => {
    const sheetData = [
      ["Name", "Email", "Phone", "Department", "Course", "Semester", "Year", "EnrollmentNumber", "Category", "Address"],
      [
        "Rahul Sharma",
        "rahul@example.com",
        "9876543210",
        departments[0]?.name || "Engineering",
        courses[0]?.courseName || "B.Tech CSE",
        1,
        1,
        "BVB2026001",
        "General",
        "Campus Hostel",
      ],
    ];
    await writeXlsxFile(sheetData, { sheet: "Template" }).toFile("Student_Bulk_Upload_Template.xlsx");
  };

  const handleBulkUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkFile) return toast.error("Please select an Excel file first");
    
    setIsUploading(true);
    try {
      const [headerRow, ...rows] = await readSheet(bulkFile);
      if (!headerRow) throw new Error("Workbook contains no header row.");

      const columnIndexes = new Map(
        headerRow.map((header, index) => [String(header ?? "").trim().toLowerCase(), index])
      );
      const cellValue = (row: (typeof rows)[number], column: string) => {
        const index = columnIndexes.get(column.toLowerCase());
        return index === undefined ? "" : row[index] ?? "";
      };

      const studentsPayload = rows
        .filter((row) => row.some((value) => value !== null && value !== undefined && String(value).trim() !== ""))
        .map((row) => {
          const departmentName = String(cellValue(row, "Department"));
          const courseName = String(cellValue(row, "Course"));
          const dept = departments.find((item) => item.name.toLowerCase() === departmentName.toLowerCase());
          const course = courses.find((item) => item.courseName.toLowerCase() === courseName.toLowerCase());

          const rawCategory = cellValue(row, "Category") || cellValue(row, "Caste");

          return {
            name: String(cellValue(row, "Name")).trim(),
            email: String(cellValue(row, "Email")).trim(),
            phone: String(cellValue(row, "Phone")).trim(),
            departmentId: dept?.id || departments[0]?.id,
            courseId: course?.id || courses[0]?.id,
            semester: cellValue(row, "Semester") || 1,
            year: cellValue(row, "Year") || 1,
            enrollmentNumber: String(cellValue(row, "EnrollmentNumber")).trim(),
            category: normalizeStudentCategory(String(rawCategory || "")),
            address: String(cellValue(row, "Address")).trim(),
          };
        });

      const res = await fetch("/api/admin/students/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ students: studentsPayload }),
      });
      const responseData = await res.json();

      if (!res.ok || !responseData.success) {
        toast.error(responseData.error || "Failed to upload");
        return;
      }

      toast.success("Bulk upload processed successfully!");
      setBulkModalOpen(false);
      setBulkFile(null);
      await fetchData();

      const results = Array.isArray(responseData.results) ? responseData.results : [];
      const resultHeaders = results.length ? Object.keys(results[0]) : ["Result"];
      const resultRows = results.length
        ? [resultHeaders, ...results.map((result: Record<string, unknown>) => resultHeaders.map((key) => result[key] ?? ""))]
        : [resultHeaders, ["No results"]];
      await writeXlsxFile(resultRows, { sheet: "Upload_Results" }).toFile("Generated_Student_Credentials.xlsx");
    } catch (err) {
      console.error("Student bulk upload failed:", err);
      toast.error("Error parsing the file. Make sure it is a valid Excel file.");
    } finally {
      setIsUploading(false);
    }
  };


  const openEditModal = (student: StudentItem) => {
    setActiveStudent(student);
    setFormData({
      studentId: student.studentId,
      name: student.name,
      email: student.email,
      phone: student.phone || "",
      departmentId: student.departmentId,
      courseId: student.courseId,
      semester: student.semester,
      year: student.year,
      enrollmentNumber: student.enrollmentNumber,
      category: normalizeStudentCategory(student.category),
      address: student.address || "",
      password: "",
    });
    setEditModalOpen(true);
  };

  const openViewModal = (student: StudentItem) => {
    setActiveStudent(student);
    setViewModalOpen(true);
  };

  const openDeleteDialog = (student: StudentItem) => {
    setActiveStudent(student);
    setDeleteDialogOpen(true);
  };

  const openPasswordModal = (student: StudentItem) => {
    setActiveStudent(student);
    setNewPassword("");
    setPasswordModalOpen(true);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !activeStudent?.userId) return;
    
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/users/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: activeStudent.userId, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Password Updated", "Student password changed successfully.");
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

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.departmentId || !formData.courseId) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to create student.");
        setIsSubmitting(false);
        return;
      }

      toast.success("Student Enrolled", `${formData.name} has been added successfully.`);
      setAddModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/students/${activeStudent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to update student.");
        setIsSubmitting(false);
        return;
      }

      toast.success("Student Updated", "Student information updated successfully.");
      setEditModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteStudent = async () => {
    if (!activeStudent) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/students/${activeStudent.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Error", "Failed to delete student record.");
        setIsSubmitting(false);
        return;
      }

      toast.success("Student Deleted", "Student record was removed.");
      setDeleteDialogOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePromoteStudents = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoteData.courseId || !promoteData.examName) {
      toast.error("Please fill in all fields.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/students/promote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(promoteData),
      });
      const data = await res.json();
      
      if (res.ok) {
        toast.success(
          "Promotion Complete", 
          `Promoted: ${data.promotedCount}. Failed/Held: ${data.failedCount}. No Results: ${data.noResultCount}.`
        );
        setPromoteModalOpen(false);
        fetchData();
      } else {
        toast.error("Error", data.error || "Failed to promote students.");
      }
    } catch (err) {
      toast.error("Network Error", "Could not run promotion.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered dataset
  const filteredStudents = students.filter((s) => {
    if (selectedDept && s.departmentId !== selectedDept) return false;
    if (selectedCourse && s.courseId !== selectedCourse) return false;
    if (selectedSem && s.semester !== Number(selectedSem)) return false;
    if (selectedCategory && normalizeStudentCategory(s.category) !== selectedCategory) return false;
    return true;
  });

  const columns: Column<StudentItem>[] = [
    {
      header: "Student Profile",
      cell: (s) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-bold flex items-center justify-center text-xs shrink-0 border border-blue-200 dark:border-blue-900">
            {s.name.charAt(0)}
          </div>
          <div>
            <span className="font-bold text-slate-900 dark:text-white block">{s.name}</span>
            <span className="text-xs text-slate-400 font-mono">{s.studentId}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Enrollment & Dept",
      cell: (s) => (
        <div>
          <span className="font-semibold text-slate-800 dark:text-slate-200 block text-xs">
            {s.department?.name || "N/A"}
          </span>
          <span className="text-[11px] text-slate-400">{s.enrollmentNumber}</span>
        </div>
      ),
    },
    {
      header: "Course & Sem",
      cell: (s) => (
        <div>
          <Badge variant="outline" size="sm">
            {s.course?.courseId || "Course"}
          </Badge>
          <span className="text-xs text-slate-500 dark:text-slate-400 ml-2 font-medium">
            Sem {s.semester} (Yr {s.year})
          </span>
        </div>
      ),
    },
    {
      header: "Category",
      cell: (s) => {
        const cat = normalizeStudentCategory(s.category);
        return (
          <Badge variant={getCategoryBadgeVariant(cat)} size="sm">
            {cat}
          </Badge>
        );
      },
    },
    {
      header: "Contact",
      cell: (s) => (
        <div className="text-xs text-slate-500">
          <p className="truncate max-w-[180px]">{s.email}</p>
          <p className="text-[11px] text-slate-400">{s.phone || "No phone"}</p>
        </div>
      ),
    },
    ...(isSuperAdmin
      ? [
          {
            header: "Fee Status",
            cell: (s: StudentItem) => {
              const fee = s.fee;
              const status = fee?.paymentStatus || "PENDING";
              const variant =
                status === "PAID" ? "success" : status === "PARTIALLY_PAID" ? "warning" : "danger";
              return (
                <Badge variant={variant} size="sm">
                  {status.replace("_", " ")}
                </Badge>
              );
            },
          } as Column<StudentItem>,
        ]
      : []),
    {
      header: "Actions",
      className: "text-right",
      cell: (s) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => openViewModal(s)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => openEditModal(s)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Edit Student"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => openPasswordModal(s)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-purple-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Change Password"
          >
            <Lock className="w-4 h-4" />
          </button>
          <button
            onClick={() => openDeleteDialog(s)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Delete Student"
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
        title="Student Management"
        subtitle="Manage student admissions, profiles, enrollments, and academic standings"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin/dashboard" },
          { label: "Students" },
        ]}
        user={{ name: "Dr. K. N. Trivedi", email: "admin@college.com", role: "ADMIN" }}
      />

      {/* Filter bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-3">
        <div className="w-48">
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

        <div className="w-48">
          <Select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
          >
            <option value="">All Courses</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.courseName}
              </option>
            ))}
          </Select>
        </div>

        <div className="w-36">
          <Select
            value={selectedSem}
            onChange={(e) => setSelectedSem(e.target.value)}
          >
            <option value="">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sm) => (
              <option key={sm} value={sm}>
                Semester {sm}
              </option>
            ))}
          </Select>
        </div>

        <div className="w-40">
          <Select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {STUDENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </div>

        {(selectedDept || selectedCourse || selectedSem || selectedCategory) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelectedDept("");
              setSelectedCourse("");
              setSelectedSem("");
              setSelectedCategory("");
            }}
          >
            Reset Filters
          </Button>
        )}
      </div>

      {/* Students Data Table */}
      <DataTable
        data={filteredStudents}
        columns={columns}
        searchPlaceholder="Search by name, ID, email, category or enrollment number..."
        searchKey={(s) => `${s.name} ${s.studentId} ${s.email} ${s.enrollmentNumber} ${normalizeStudentCategory(s.category)}`}
        isLoading={isLoading}
        emptyMessage="No students found matching your criteria."
        actionButton={
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:border-amber-900/50 dark:hover:bg-amber-900/20"
              onClick={() => setPromoteModalOpen(true)}
              leftIcon={<GraduationCap className="w-4 h-4" />}
            >
              Promote Students
            </Button>
            <Button
              variant="outline"
              onClick={() => setBulkModalOpen(true)}
              leftIcon={<Upload className="w-4 h-4" />}
            >
              Bulk Import (CSV)
            </Button>
            <Button
              variant="primary"
              onClick={openAddModal}
              leftIcon={<Plus className="w-4 h-4" />}
            >
              Admit New Student
            </Button>
          </div>
        }
      />
      <Modal
        isOpen={bulkModalOpen}
        onClose={() => { setBulkModalOpen(false); setBulkFile(null); }}
        title="Bulk Import Students"
        description="Upload an Excel file to bulk create students and generate credentials."
        maxWidth="lg"
      >
        <form onSubmit={handleBulkUploadSubmit} className="space-y-4">
          <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">Instructions</h4>
            <ul className="list-disc pl-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <li>Download the Excel template first.</li>
              <li>Fill in student details exactly matching the template headers.</li>
              <li>Ensure Department and Course names match exactly.</li>
              <li>For Category, use General, SC, ST, OBC, SEBC, EWS, or Other (blank defaults to General).</li>
              <li>Upload the filled Excel file below.</li>
              <li>After processing, a file with generated IDs and passwords will be downloaded automatically.</li>
            </ul>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadTemplate}
              leftIcon={<Download className="w-4 h-4" />}
              className="mt-4"
            >
              Download Template
            </Button>
          </div>
          
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
              Select Excel File
            </label>
            <input
              type="file"
              accept=".xlsx, .xls, .csv"
              onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900/30 dark:file:text-blue-400 border border-slate-200 dark:border-slate-800 rounded-xl p-2"
              required
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => { setBulkModalOpen(false); setBulkFile(null); }}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isUploading} leftIcon={<Upload className="w-4 h-4" />}>
              Start Import
            </Button>
          </div>
        </form>
      </Modal>

      {/* 1. ADD STUDENT MODAL */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Admit New Student"
        description="Create academic profile and system login account for a new student"
        maxWidth="2xl"
      >
        <form onSubmit={handleAddStudent} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Student ID"
              required
              value={formData.studentId}
              onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
            />
            <Input
              label="Enrollment / Roll Number"
              required
              value={formData.enrollmentNumber}
              onChange={(e) => setFormData({ ...formData, enrollmentNumber: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              placeholder="e.g. Yash Patel"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Input
              label="Email Address (Login ID)"
              type="email"
              placeholder="yash@college.com"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Contact Phone"
              placeholder="+91 98251 00000"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <Input
              label="Initial Password"
              type="text"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Department"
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
            <Select
              label="Course / Program"
              required
              value={formData.courseId}
              onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
            >
              <option value="">Select Course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.courseName} ({c.duration})
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Current Semester"
              value={formData.semester}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  semester: Number(e.target.value),
                  year: Math.ceil(Number(e.target.value) / 2),
                })
              }
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sm) => (
                <option key={sm} value={sm}>
                  Semester {sm}
                </option>
              ))}
            </Select>
            <Input
              label="Academic Year"
              type="number"
              min={1}
              max={4}
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Category / Caste"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              {STUDENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
            <Input
              label="Residential Address"
              placeholder="Address in Dakor or nearby..."
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Enroll Student
            </Button>
          </div>
        </form>
      </Modal>

      {/* 2. EDIT STUDENT MODAL */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Student Information"
        maxWidth="2xl"
      >
        <form onSubmit={handleEditStudent} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Student ID" disabled value={formData.studentId} />
            <Input label="Enrollment Number" disabled value={formData.enrollmentNumber} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone Number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <Select
              label="Current Semester"
              value={formData.semester}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  semester: Number(e.target.value),
                  year: Math.ceil(Number(e.target.value) / 2),
                })
              }
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sm) => (
                <option key={sm} value={sm}>
                  Semester {sm}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Category / Caste"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              {STUDENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
            <Input
              label="Residential Address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </div>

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

      {/* 3. VIEW STUDENT PROFILE MODAL */}
      <Modal
        isOpen={viewModalOpen}
        onClose={() => setViewModalOpen(false)}
        title="Student Academic Profile"
        maxWidth="lg"
      >
        {activeStudent && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800">
              <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white font-bold flex items-center justify-center text-xl shrink-0 shadow-md">
                {activeStudent.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                  {activeStudent.name}
                </h3>
                <p className="text-xs text-amber-600 font-semibold">{activeStudent.studentId}</p>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Roll: {activeStudent.enrollmentNumber}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <span className="text-slate-400 uppercase font-semibold text-[10px]">
                  Department
                </span>
                <p className="font-bold text-slate-800 dark:text-slate-200">
                  {activeStudent.department?.name}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <span className="text-slate-400 uppercase font-semibold text-[10px]">Course</span>
                <p className="font-bold text-slate-800 dark:text-slate-200">
                  {activeStudent.course?.courseName}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <span className="text-slate-400 uppercase font-semibold text-[10px]">
                  Academic Progress
                </span>
                <p className="font-bold text-slate-800 dark:text-slate-200">
                  Semester {activeStudent.semester} (Year {activeStudent.year})
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <span className="text-slate-400 uppercase font-semibold text-[10px]">
                  Category / Caste
                </span>
                <div>
                  <Badge variant={getCategoryBadgeVariant(activeStudent.category)} size="sm">
                    {normalizeStudentCategory(activeStudent.category)}
                  </Badge>
                </div>
              </div>
              {isSuperAdmin && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                  <span className="text-slate-400 uppercase font-semibold text-[10px]">
                    Fee Status
                  </span>
                  <p className="font-bold text-emerald-600 dark:text-emerald-400">
                    {activeStudent.fee?.paymentStatus || "PENDING"}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-4">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <span>{activeStudent.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>{activeStudent.phone || "Not specified"}</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{activeStudent.address || "Bhavan's Campus, Dakor"}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <Button variant="secondary" onClick={() => setViewModalOpen(false)}>
                Close Profile
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* 4. DELETE CONFIRMATION DIALOG */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteStudent}
        title="Delete Student Record"
        message={`Are you sure you want to permanently delete ${activeStudent?.name} (${activeStudent?.studentId})? All associated academic records, exam results, and attendance records will be removed.`}
        confirmText="Yes, Delete Student"
        isLoading={isSubmitting}
      />
      {/* SEMESTER PROMOTION MODAL */}
      <Modal
        isOpen={promoteModalOpen}
        onClose={() => setPromoteModalOpen(false)}
        title="Promote Students to Next Semester"
      >
        <form onSubmit={handlePromoteStudents} className="space-y-4">
          <p className="text-sm text-slate-500 mb-4">
            This action will evaluate students in the selected course and semester. Students who do not have an "F" grade in the specified exam will automatically be promoted to the next semester.
          </p>
          <Select
            label="Target Course"
            value={promoteData.courseId}
            onChange={(e) => setPromoteData({ ...promoteData, courseId: e.target.value })}
            required
          >
            <option value="">Select Course</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.courseName}</option>
            ))}
          </Select>
          <Input
            label="Current Semester (to promote from)"
            type="number"
            min="1"
            value={promoteData.currentSemester}
            onChange={(e) => setPromoteData({ ...promoteData, currentSemester: Number(e.target.value) })}
            required
          />
          <Input
            label="Qualifying Exam Name"
            type="text"
            placeholder="e.g. External 2026"
            value={promoteData.examName}
            onChange={(e) => setPromoteData({ ...promoteData, examName: e.target.value })}
            required
          />
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setPromoteModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Run Promotion
            </Button>
          </div>
        </form>
      </Modal>

      {/* PASSWORD RESET MODAL */}
      <Modal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Password"
      >
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm mb-4">
            <span className="font-bold">Student:</span> {activeStudent?.name} ({activeStudent?.studentId})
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
