"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Plus,
  Edit2,
  Trash2,
  Calendar,
  CheckCircle2,
  Eye,
  Download,
  ExternalLink,
  Award,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Input, Textarea, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/ToastProvider";
import { AssignmentItem, SubjectItem, SubmissionItem } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function TeacherAssignmentsPage() {
  const toast = useToast();
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [submissionsModalOpen, setSubmissionsModalOpen] = useState(false);
  const [activeAssignment, setActiveAssignment] = useState<AssignmentItem | null>(null);
  const [activeSubmission, setActiveSubmission] = useState<SubmissionItem | null>(null);
  const [gradeModalOpen, setGradeModalOpen] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    assignmentId: "",
    subjectId: "",
    title: "",
    description: "",
    deadline: "",
    file: "",
  });

  // Grade form
  const [gradeMarks, setGradeMarks] = useState(90);
  const [gradeFeedback, setGradeFeedback] = useState("");

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/teacher/assignments");
      const data = await res.json();
      if (data.assignments) setAssignments(data.assignments);
      if (data.subjects) setSubjects(data.subjects);
    } catch (err) {
      toast.error("Failed to load assignments");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    const nextNum = assignments.length + 1;
    setFormData({
      assignmentId: `ASG-${subjects[0]?.subjectId || "CS501"}-${String(nextNum).padStart(2, "0")}`,
      subjectId: subjects[0]?.id || "",
      title: "",
      description: "",
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      file: "",
    });
    setAddModalOpen(true);
  };

  const openEditModal = (a: AssignmentItem) => {
    setActiveAssignment(a);
    setFormData({
      assignmentId: a.assignmentId,
      subjectId: a.subjectId,
      title: a.title,
      description: a.description,
      deadline: new Date(a.deadline).toISOString().split("T")[0],
      file: a.file || "",
    });
    setEditModalOpen(true);
  };

  const openDeleteDialog = (a: AssignmentItem) => {
    setActiveAssignment(a);
    setDeleteDialogOpen(true);
  };

  const openSubmissionsModal = (a: AssignmentItem) => {
    setActiveAssignment(a);
    setSubmissionsModalOpen(true);
  };

  const openGradeModal = (sub: SubmissionItem) => {
    setActiveSubmission(sub);
    setGradeMarks(sub.marks || 90);
    setGradeFeedback(sub.feedback || "Good work.");
    setGradeModalOpen(true);
  };

  const handleAddAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.subjectId || !formData.deadline) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/teacher/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to create assignment");
        setIsSubmitting(false);
        return;
      }

      toast.success("Assignment Published", `${formData.title} has been assigned to students.`);
      setAddModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssignment) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/teacher/assignments/${activeAssignment.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to update assignment");
        setIsSubmitting(false);
        return;
      }

      toast.success("Assignment Updated", "Assignment details updated.");
      setEditModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAssignment = async () => {
    if (!activeAssignment) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/teacher/assignments/${activeAssignment.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Error", "Failed to delete assignment");
        setIsSubmitting(false);
        return;
      }

      toast.success("Assignment Deleted", "Assignment removed.");
      setDeleteDialogOpen(false);
      fetchData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubmission) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/teacher/submissions/${activeSubmission.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          marks: gradeMarks,
          feedback: gradeFeedback,
          status: "GRADED",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to grade submission");
        setIsSubmitting(false);
        return;
      }

      toast.success("Submission Graded", `Awarded ${gradeMarks} marks.`);
      setGradeModalOpen(false);
      fetchData();
      // refresh active assignment
      if (activeAssignment) {
        const updatedSubs = activeAssignment.submissions?.map((s) =>
          s.id === activeSubmission.id
            ? { ...s, marks: gradeMarks, feedback: gradeFeedback, status: "GRADED" as const }
            : s
        );
        setActiveAssignment({ ...activeAssignment, submissions: updatedSubs });
      }
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<AssignmentItem>[] = [
    {
      header: "Assignment Title",
      cell: (a) => (
        <div className="max-w-xs">
          <span className="font-bold text-slate-900 dark:text-white block text-xs">
            {a.title}
          </span>
          <span className="text-[11px] text-slate-400 font-mono">{a.assignmentId}</span>
        </div>
      ),
    },
    {
      header: "Subject",
      cell: (a) => (
        <Badge variant="outline" size="sm">
          {a.subject?.subjectName} ({a.subject?.subjectId})
        </Badge>
      ),
    },
    {
      header: "Deadline",
      cell: (a) => (
        <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold">
          {formatDate(a.deadline)}
        </span>
      ),
    },
    {
      header: "Submissions",
      cell: (a) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => openSubmissionsModal(a)}
          leftIcon={<Eye className="w-3.5 h-3.5" />}
        >
          {a.submissions?.length || 0} Submissions
        </Button>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (a) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => openEditModal(a)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => openDeleteDialog(a)}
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
        title="Course Assignments & Submissions"
        subtitle="Create problem sets, set deadlines, and evaluate student submissions"
        breadcrumbs={[
          { label: "Dashboard", href: "/teacher/dashboard" },
          { label: "Assignments" },
        ]}
        user={{ name: "Dr. Rajesh Sharma", email: "dr.sharma@college.com", role: "TEACHER" }}
      />

      <DataTable
        data={assignments}
        columns={columns}
        searchPlaceholder="Search assignments..."
        searchKey={(a) => `${a.title} ${a.assignmentId} ${a.subject?.subjectName}`}
        isLoading={isLoading}
        emptyMessage="No assignments created yet."
        actionButton={
          <Button
            variant="gold"
            onClick={openAddModal}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Create Assignment
          </Button>
        }
      />

      {/* Add Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Create New Assignment"
        maxWidth="lg"
      >
        <form onSubmit={handleAddAssignment} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Assignment ID"
              required
              value={formData.assignmentId}
              onChange={(e) => setFormData({ ...formData, assignmentId: e.target.value })}
            />
            <Select
              label="Subject"
              required
              value={formData.subjectId}
              onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.subjectName} — {s.course?.courseName || s.subjectId} (Sem {s.semester})
                </option>
              ))}
            </Select>
          </div>

          <Input
            label="Assignment Title"
            placeholder="e.g. Binary Search Tree Implementation in C++"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Submission Deadline"
              type="date"
              required
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            />
            <Input
              label="Attachment / Handout URL (Optional)"
              placeholder="https://..."
              value={formData.file}
              onChange={(e) => setFormData({ ...formData, file: e.target.value })}
            />
          </div>

          <Textarea
            label="Instructions & Problem Statement"
            rows={4}
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" isLoading={isSubmitting}>
              Publish Assignment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Assignment"
        maxWidth="lg"
      >
        <form onSubmit={handleEditAssignment} className="space-y-4">
          <Input label="Assignment ID" disabled value={formData.assignmentId} />
          <Input
            label="Title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
          <Input
            label="Deadline"
            type="date"
            required
            value={formData.deadline}
            onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
          />
          <Textarea
            label="Instructions"
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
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

      {/* Submissions Review Modal */}
      <Modal
        isOpen={submissionsModalOpen}
        onClose={() => setSubmissionsModalOpen(false)}
        title={`Student Submissions: ${activeAssignment?.title || ""}`}
        maxWidth="2xl"
      >
        <div className="space-y-4">
          {activeAssignment?.submissions && activeAssignment.submissions.length > 0 ? (
            <div className="space-y-3">
              {activeAssignment.submissions.map((sub: any) => (
                <div
                  key={sub.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-slate-900 dark:text-white text-xs block">
                      {sub.student?.name} ({sub.student?.studentId})
                    </span>
                    <span className="text-[11px] text-slate-400 block">
                      Submitted: {formatDate(sub.submittedAt)}
                    </span>
                    {sub.file && (
                      <a
                        href={sub.file}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-mono"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>View Attachment</span>
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      {sub.status === "GRADED" ? (
                        <div>
                          <Badge variant="success" size="sm">
                            {sub.marks} / 100
                          </Badge>
                          <span className="block text-[10px] text-slate-400 mt-0.5">
                            {sub.feedback || "Graded"}
                          </span>
                        </div>
                      ) : (
                        <Badge variant="warning" size="sm">
                          Pending Review
                        </Badge>
                      )}
                    </div>

                    <Button
                      variant="gold"
                      size="sm"
                      onClick={() => openGradeModal(sub)}
                      leftIcon={<Award className="w-3.5 h-3.5" />}
                    >
                      {sub.status === "GRADED" ? "Re-Grade" : "Grade"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              No students have submitted this assignment yet.
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <Button variant="secondary" onClick={() => setSubmissionsModalOpen(false)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Grade Submission Modal */}
      <Modal
        isOpen={gradeModalOpen}
        onClose={() => setGradeModalOpen(false)}
        title={`Grade: ${activeSubmission?.student?.name || "Student"}`}
        maxWidth="sm"
      >
        <form onSubmit={handleSaveGrade} className="space-y-4">
          <Input
            label="Score (out of 100)"
            type="number"
            min={0}
            max={100}
            required
            value={gradeMarks}
            onChange={(e) => setGradeMarks(Number(e.target.value))}
          />
          <Textarea
            label="Instructor Feedback"
            placeholder="e.g. Excellent implementation and clean comments."
            value={gradeFeedback}
            onChange={(e) => setGradeFeedback(e.target.value)}
          />
          <div className="pt-3 flex justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setGradeModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" size="sm" isLoading={isSubmitting}>
              Submit Grade
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteAssignment}
        title="Delete Assignment"
        message={`Are you sure you want to delete "${activeAssignment?.title}"?`}
        confirmText="Yes, Delete"
        isLoading={isSubmitting}
      />
    </div>
  );
}
