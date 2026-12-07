"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Award, Target, Flame, BrainCircuit, History } from "lucide-react";
import { format } from "date-fns";

export default function QuizProgressPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/quiz/progress")
      .then(res => res.json())
      .then(d => {
        if (d.success) setData(d);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  const stats = data?.stats || {};
  const attempts = data?.recentAttempts || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <History className="h-8 w-8 text-primary" />
          My Progress
        </h1>
        <p className="text-muted-foreground mt-1">
          Track your learning journey and quiz statistics.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <Award className="h-4 w-4" /> Total Quizzes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalQuizzes || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <Target className="h-4 w-4" /> Total Questions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.questionsAnswered || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <BrainCircuit className="h-4 w-4" /> Correct Answers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">{stats.correctAnswers || 0}</div>
          </CardContent>
        </Card>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <Flame className="h-4 w-4 text-orange-500" /> Current Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.currentStreak || 0} Days</div>
            <p className="text-xs text-muted-foreground mt-1">Best: {stats.longestStreak || 0} Days</p>
          </CardContent>
        </Card>
      </div>

      <h2 className="text-2xl font-bold pt-4">Recent Quizzes</h2>
      
      {attempts.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            No quizzes completed yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {attempts.map((attempt: any) => (
            <Card key={attempt.id}>
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{attempt.quiz.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(attempt.completedAt), "PPp")} • {attempt.quiz.topic}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{Math.round(attempt.accuracy)}%</div>
                  <div className="text-sm text-muted-foreground">{attempt.score} points</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
