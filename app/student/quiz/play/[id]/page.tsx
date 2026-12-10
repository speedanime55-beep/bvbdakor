"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/Button";
import { BrainCircuit, CheckCircle2, ChevronLeft, ChevronRight, Clock, Loader2 } from "lucide-react";

interface QuizQuestionItem {
  id: string;
  type: string;
  question: string;
  options: string;
  difficulty: string;
}

interface QuizAttemptData {
  id: string;
  status: string;
  totalQuestions: number;
  quiz: {
    id: string;
    title: string;
    topic: string;
    difficulty: string;
    questions: QuizQuestionItem[];
  };
}

function parseOptions(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export default function QuizPlayPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const attemptId = params?.id;

  const [attempt, setAttempt] = useState<QuizAttemptData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const questionStartRef = useRef<number>(Date.now());
  const questionTimesRef = useRef<Record<string, number>>({});

  useEffect(() => {
    if (!attemptId) return;
    let active = true;

    fetch(`/api/student/quiz/attempt/${attemptId}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to load quiz");
        }
        return data.attempt as QuizAttemptData;
      })
      .then((loaded) => {
        if (!active) return;
        if (loaded.status === "completed") {
          router.replace(`/student/quiz/result/${loaded.id}`);
          return;
        }
        setAttempt(loaded);
        questionStartRef.current = Date.now();
        setLoading(false);
      })
      .catch((err: any) => {
        if (!active) return;
        setError(err.message || "Unable to load quiz attempt.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [attemptId, router]);

  useEffect(() => {
    if (loading || !attempt) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, attempt]);

  const recordQuestionTime = (questionId?: string) => {
    if (!questionId) return;
    const now = Date.now();
    const deltaSec = Math.max(0, Math.round((now - questionStartRef.current) / 1000));
    questionTimesRef.current[questionId] = (questionTimesRef.current[questionId] || 0) + deltaSec;
    questionStartRef.current = now;
  };

  const handleSelectOption = (questionId: string, option: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleGoTo = (nextIndex: number) => {
    const currentQ = attempt?.quiz.questions[currentIndex];
    recordQuestionTime(currentQ?.id);
    setCurrentIndex(nextIndex);
  };

  const handleSubmit = async () => {
    if (!attempt || submitting) return;
    const currentQ = attempt.quiz.questions[currentIndex];
    recordQuestionTime(currentQ?.id);

    setSubmitting(true);
    setError("");
    try {
      const answers = attempt.quiz.questions.map((q) => ({
        questionId: q.id,
        studentAnswer: selectedAnswers[q.id] || "",
        timeTaken: questionTimesRef.current[q.id] || 0,
      }));

      const res = await fetch("/api/student/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: attempt.id, answers }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit quiz");
      }

      router.push(`/student/quiz/result/${attempt.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to submit quiz.");
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16 gap-3 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p>Loading your quiz...</p>
      </div>
    );
  }

  if (error && !attempt) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Quiz Unavailable</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-3">
            <Link href="/student/quiz/quick">
              <Button>Create New Quiz</Button>
            </Link>
            <Link href="/student/quiz">
              <Button variant="outline">Back to Quiz Arena</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!attempt || attempt.quiz.questions.length === 0) {
    return (
      <div className="max-w-xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>No Questions Found</CardTitle>
            <CardDescription>This quiz does not contain any questions yet.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/student/quiz/quick">
              <Button>Generate Another Quiz</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const questions = attempt.quiz.questions;
  const currentQuestion = questions[currentIndex];
  const options = parseOptions(currentQuestion.options);
  const answeredCount = questions.filter((q) => Boolean(selectedAnswers[q.id])).length;
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = String(elapsedSeconds % 60).padStart(2, "0");

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BrainCircuit className="h-6 w-6 text-primary" />
            {attempt.quiz.title}
          </h1>
          <p className="text-sm text-muted-foreground mt-1 capitalize">
            Topic: {attempt.quiz.topic} • Difficulty: {attempt.quiz.difficulty}
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-card">
            <Clock className="h-4 w-4 text-primary" />
            {mins}:{secs}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border bg-card">
            {answeredCount}/{questions.length} Answered
          </span>
        </div>
      </div>

      <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
            <span>Question {currentIndex + 1} of {questions.length}</span>
            <span>{currentQuestion.difficulty}</span>
          </div>
          <CardTitle className="text-xl leading-relaxed pt-2">
            {currentQuestion.question}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {options.map((option, idx) => {
            const isSelected = selectedAnswers[currentQuestion.id] === option;
            const letter = String.fromCharCode(65 + idx);
            return (
              <button
                key={`${currentQuestion.id}-${idx}`}
                type="button"
                onClick={() => handleSelectOption(currentQuestion.id, option)}
                className={`w-full text-left p-4 rounded-lg border transition-all flex items-center justify-between gap-3 ${
                  isSelected
                    ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary"
                    : "border-border bg-background hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="text-sm sm:text-base">{option}</span>
                </div>
                {isSelected && <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />}
              </button>
            );
          })}

          {error && (
            <div className="p-3 text-sm bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 rounded-md">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              disabled={currentIndex === 0 || submitting}
              onClick={() => handleGoTo(currentIndex - 1)}
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Previous
            </Button>

            <div className="flex flex-wrap gap-1.5">
              {questions.map((q, idx) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => handleGoTo(idx)}
                  className={`h-8 w-8 rounded-md text-xs font-semibold border transition-colors ${
                    idx === currentIndex
                      ? "border-primary bg-primary text-primary-foreground"
                      : selectedAnswers[q.id]
                      ? "border-primary/40 bg-primary/15 text-foreground"
                      : "border-border text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            {currentIndex < questions.length - 1 ? (
              <Button
                type="button"
                onClick={() => handleGoTo(currentIndex + 1)}
                disabled={submitting}
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || answeredCount === 0}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Quiz"
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
