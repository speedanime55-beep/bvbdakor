"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";

import { BrainCircuit, Loader2 } from "lucide-react";

export default function QuickQuizPage() {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [count, setCount] = useState("5");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError("Please enter a topic");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1. Generate Quiz
      const genRes = await fetch("/api/student/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, difficulty, count: parseInt(count) })
      });
      const genData = await genRes.json();
      
      if (!genRes.ok || !genData.success) {
        throw new Error(genData.error || "Failed to generate quiz");
      }

      // 2. Start Attempt
      const startRes = await fetch(`/api/student/quiz/${genData.quizId}/start`, {
        method: "POST"
      });
      const startData = await startRes.json();

      if (!startRes.ok || !startData.success) {
        throw new Error(startData.error || "Failed to start quiz");
      }

      // 3. Navigate to Play
      router.push(`/student/quiz/play/${startData.attemptId}`);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Quick Quiz</h1>
        <p className="text-muted-foreground mt-1">
          Generate an AI-powered quiz on any topic.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quiz Setup</CardTitle>
          <CardDescription>
            Enter a topic and the AI will create custom questions for you.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="topic">Topic</Label>
              <Input
                id="topic"
                placeholder="e.g. JavaScript Arrays, DBMS Normalization, World War II"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Difficulty</Label>
                <select className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} disabled={loading}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option><option value="expert">Expert</option></select>
              </div>

              <div className="space-y-2">
                <Label>Number of Questions</Label>
                <select className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" value={count} onChange={(e) => setCount(e.target.value)} disabled={loading}><option value="5">5 Questions</option><option value="10">10 Questions</option><option value="20">20 Questions</option></select>
              </div>
            </div>

            {error && (
              <div className="p-3 text-sm bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 rounded-md">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading || !topic.trim()}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating your personalized quiz...
                </>
              ) : (
                <>
                  <BrainCircuit className="mr-2 h-4 w-4" />
                  Start Quiz
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
