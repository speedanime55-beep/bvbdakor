"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, FileText, Upload, Calendar, AlertCircle, CheckCircle2, Award } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

function getCountdown(deadline: string) {
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff < 0) return { text: "Overdue", color: "text-red-600 bg-red-50 dark:bg-red-900/20" };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return { text: "Due today", color: "text-amber-600 bg-amber-50 dark:bg-amber-900/20" };
  if (days === 1) return { text: "1 day left", color: "text-amber-500 bg-amber-50 dark:bg-amber-900/20" };
  return { text: `${days} days left`, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20" };
}

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  const [fileUrl, setFileUrl] = useState("");
  const toast = useToast();

  const fetchAssignments = () => {
    fetch("/api/student/assignments")
      .then((r) => r.json())
      .then((d) => {
        setAssignments(d.assignments || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileUrl.trim()) {
      toast.error("Please provide a file URL");
      return;
    }
    
    setSubmitting(true);
    try {
      const res = await fetch("/api/student/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignmentId: selectedAssignment.id, file: fileUrl }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Assignment submitted successfully");
        setSelectedAssignment(null);
        setFileUrl("");
        fetchAssignments();
      } else {
        toast.error(data.error || "Failed to submit assignment");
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Assignments</h1>
        <p className="text-sm text-slate-500 mt-1">Manage and submit your coursework assignments</p>
      </div>

      {assignments.length > 0 ? (
        <div className="grid lg:grid-cols-2 gap-6">
          {assignments.map((assignment) => {
            const submission = assignment.submissions?.[0];
            const isSubmitted = !!submission;
            const countdown = getCountdown(assignment.deadline);
            
            return (
              <div key={assignment.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
                <div className="p-6 flex-1">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{assignment.subject?.subjectName}</p>
                        <h3 className="font-bold text-slate-900 dark:text-white text-lg leading-tight mt-0.5">{assignment.title}</h3>
                      </div>
                    </div>
                    {isSubmitted ? (
                      <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 rounded-lg flex items-center gap-1.5 shrink-0">
                        <CheckCircle2 className="w-3 h-3" /> Submitted
                      </span>
                    ) : (
                      <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg shrink-0 ${countdown.color}`}>
                        {countdown.text}
                      </span>
                    )}
                  </div>
                  
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 line-clamp-3">
                    {assignment.description}
                  </p>

                  <div className="flex items-center gap-6 mt-auto">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                      <div className="text-xs">
                        <p className="text-slate-500">Deadline</p>
                        <p className="font-semibold text-slate-700 dark:text-slate-300">
                          {new Date(assignment.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                      </div>
                    </div>
                    {isSubmitted && submission.marks !== null && (
                      <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-700 pl-6">
                        <Award className="w-4 h-4 text-purple-500" />
                        <div className="text-xs">
                          <p className="text-slate-500">Marks</p>
                          <p className="font-bold text-purple-600">{submission.marks} / 100</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 border-t border-slate-100 dark:border-slate-800">
                  {isSubmitted ? (
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-slate-500">
                        Submitted on {new Date(submission.submittedAt).toLocaleDateString("en-IN")}
                        {submission.status === "LATE" && <span className="ml-2 text-red-500 font-bold">(Late Submission)</span>}
                      </div>
                      <a 
                        href={submission.file} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        View Submission
                      </a>
                    </div>
                  ) : (
                    <Button 
                      className="w-full" 
                      onClick={() => setSelectedAssignment(assignment)}
                    >
                      <Upload className="w-4 h-4 mr-2" /> Submit Assignment
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 border border-slate-100 dark:border-slate-800 text-center shadow-sm">
          <BookOpen className="w-12 h-12 text-slate-600 dark:text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Assignments Found</h3>
          <p className="text-sm text-slate-500 mt-1">You don't have any assignments for your current subjects.</p>
        </div>
      )}

      {/* Submission Modal */}
      <Modal 
        isOpen={!!selectedAssignment} 
        onClose={() => {
          setSelectedAssignment(null);
          setFileUrl("");
        }} 
        title="Submit Assignment"
      >
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl mb-6">
            <h4 className="font-bold text-slate-800 dark:text-white text-sm">{selectedAssignment?.title}</h4>
            <p className="text-xs text-slate-500 mt-1">{selectedAssignment?.subject?.subjectName}</p>
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Submission File URL <span className="text-red-500">*</span>
            </label>
            <input
              type="url"
              required
              placeholder="https://drive.google.com/..."
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 dark:text-white"
            />
            <p className="text-[10px] text-slate-500 mt-2">Paste a link to your document (Google Drive, Dropbox, etc.). Make sure it's accessible to your teacher.</p>
          </div>

          <div className="pt-4 flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setSelectedAssignment(null)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
