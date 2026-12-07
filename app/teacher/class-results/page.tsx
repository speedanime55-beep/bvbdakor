"use client";

import React, { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/ToastProvider";
import { Sparkles } from "lucide-react";

export default function ClassResultsPage() {
  const [examName, setExamName] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const toast = useToast();

  const handlePublishClassResults = async () => {
    if (!examName) {
      toast.error("Error", "Please enter the Exam Name.");
      return;
    }

    setIsPublishing(true);
    try {
      const res = await fetch("/api/teacher/class-results/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examName }),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success("Results Published", `Successfully published ${data.count} results for your class.`);
        setExamName("");
      } else {
        toast.error("Error", data.error || "Failed to publish class results");
      }
    } catch (e) {
      toast.error("Network Error", "Could not publish results at this time.");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      <Header title="Class Teacher Controls" subtitle="Publish results for all subjects in your assigned class" />

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm max-w-xl">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Bulk Publish Class Results</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          As a Class Teacher, you can publish the results for all subjects for a specific exam in your assigned class at once. This action will make the results visible to the students in their portal.
        </p>

        <div className="space-y-4">
          <Input
            label="Exam Type / Name"
            placeholder="e.g. Mid-Term 2026"
            value={examName}
            onChange={(e) => setExamName(e.target.value)}
          />
          
          <Button
            variant="primary"
            className="w-full"
            onClick={handlePublishClassResults}
            isLoading={isPublishing}
            leftIcon={<Sparkles className="w-4 h-4" />}
          >
            Publish Results for Entire Class
          </Button>
        </div>
      </div>
    </div>
  );
}
