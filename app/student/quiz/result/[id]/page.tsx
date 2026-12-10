"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/Button";
import { Award, CheckCircle2, Clock, Loader2, Sparkles, Target, XCircle, Zap } from "lucide-react";

interface ResultQuestion {
  id: string;
  question: string;
  difficulty: string;
  correctAnswer?: string;
  explanation?: string;
}

interface ResultAnswer {
  id: string;
  questionId: string;
  studentAnswer: string;
  isCorrect: boolean;
}

interface AttemptResult {
  id: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
  timeSpent: number;
  xpEarned: number;
  status: string;
  quiz: {
    id: string;
    title: string;
    topic: string;
    difficulty: string;
    questions: ResultQuestion[];
  };
  answers: ResultAnswer[];
}

export default function QuizResultPage() {
  const params = useParams<{ id: string }>();
  const attemptId = params?.id;

  const [attempt, setAttempt] = useState<AttemptResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!attemptId) return;
    fetch(`/api/student/quiz/attempt/${attemptId}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to load quiz result");
        }
        setAttempt(data.attempt);
        setLoading(false);
      })
      .catch((err: any) => {
        setError(err.message || "Unable to load result.");
        setLoading(false);
      });
  }, [attemptId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-16 gap-3 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p>Loading quiz results...</p>
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="max-w-xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Result Unavailable</CardTitle>
            <CardDescription>{error || "Quiz result not found."}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/student/quiz">
              <Button>Back to Quiz Arena</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const answersByQuestion = new Map(attempt.answers.map((a) => [a.questionId, a]));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Award className="h-8 w-8 text-yellow-500" />
            Quiz Completed
          </h1>
          <p className="text-muted-foreground mt-1">
            {attempt.quiz.title} • <span className="capitalize">{attempt.quiz.topic}</span> ({attempt.quiz.difficulty})
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/student/quiz/quick">
            <Button>
              <Zap className="mr-2 h-4 w-4" />
              New Quick Quiz
            </Button>
          </Link>
          <Link href="/student/quiz">
            <Button variant="outline">Quiz Arena</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Target className="h-4 w-4 text-green-500" />
              Accuracy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{Math.round(attempt.accuracy)}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {attempt.correctAnswers} of {attempt.totalQuestions} correct
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Award className="h-4 w-4 text-blue-500" />
              Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{attempt.score}</div>
            <p className="text-xs text-muted-foreground mt-1">Points earned</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-500" />
              XP Earned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">+{attempt.xpEarned}</div>
            <p className="text-xs text-muted-foreground mt-1">Experience points</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-500" />
              Time Spent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{attempt.timeSpent}s</div>
            <p className="text-xs text-muted-foreground mt-1">Total duration</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Answer Review</h2>
        {attempt.quiz.questions.map((question, idx) => {
          const ans = answersByQuestion.get(question.id);
          const isCorrect = Boolean(ans?.isCorrect);
          return (
            <Card key={question.id} className={isCorrect ? "border-green-500/30" : "border-red-500/30"}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-start justify-between gap-3">
                  <span>
                    {idx + 1}. {question.question}
                  </span>
                  {isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500 shrink-0" />
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div
                  className={`p-3 rounded-md border ${
                    isCorrect
                      ? "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20"
                      : "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20"
                  }`}
                >
                  <span className="font-semibold mr-2">Your Answer:</span>
                  {ans?.studentAnswer || "Not answered"}
                </div>
                {!isCorrect && question.correctAnswer && (
                  <div className="p-3 rounded-md border bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20">
                    <span className="font-semibold mr-2">Correct Answer:</span>
                    {question.correctAnswer}
                  </div>
                )}
                {question.explanation && (
                  <p className="text-muted-foreground pt-1">
                    <span className="font-semibold text-foreground">Explanation: </span>
                    {question.explanation}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
