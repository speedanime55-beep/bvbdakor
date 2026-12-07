"use client";

import { useEffect, useState } from "react";
import { BrainCircuit, Zap, Target, BookOpen, Flame, History, Award } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/Button";

export default function QuizArenaPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/quiz/progress")
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setStats(data.stats);
        }
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <BrainCircuit className="h-8 w-8 text-primary" />
            Quiz Arena
          </h1>
          <p className="text-muted-foreground mt-1">
            Test your knowledge. Learn from your mistakes. Improve your score.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500" />
              Current Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{loading ? "-" : stats?.currentStreak || 0} Days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-500" />
              Total Quizzes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{loading ? "-" : stats?.totalQuizzes || 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="h-5 w-5 text-green-500" />
              Questions Answered
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{loading ? "-" : stats?.questionsAnswered || 0}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-blue-500" />
              AI Quick Quiz
            </CardTitle>
            <CardDescription>
              Generate a custom AI-powered quiz instantly.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/student/quiz/quick">
              <Button className="w-full">Start Quick Quiz</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-red-500" />
              Mistake Notebook
            </CardTitle>
            <CardDescription>
              Review your incorrect answers and practice again.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/student/quiz/mistakes">
              <Button variant="outline" className="w-full">Open Notebook</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-purple-500" />
              My Progress
            </CardTitle>
            <CardDescription>
              View your full quiz history and statistics.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/student/quiz/progress">
              <Button variant="outline" className="w-full">View Progress</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
