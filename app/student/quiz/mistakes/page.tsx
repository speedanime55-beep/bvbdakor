"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, BookOpen, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function MistakesPage() {
  const [mistakes, setMistakes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/quiz/mistakes")
      .then(res => res.json())
      .then(data => {
        if (data.success) setMistakes(data.mistakes);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <BookOpen className="h-8 w-8 text-primary" />
          Mistake Notebook
        </h1>
        <p className="text-muted-foreground mt-1">
          Review your past mistakes to reinforce your learning.
        </p>
      </div>

      {mistakes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground space-y-3">
            <AlertCircle className="h-12 w-12 text-green-500" />
            <p className="text-lg">You have no recorded mistakes!</p>
            <p className="text-sm">Keep up the great work.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {mistakes.map((mistake: any) => {
            const question = mistake.answer.question;
            return (
              <Card key={mistake.id} className="border-red-500/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground flex justify-between">
                    <span>{format(new Date(mistake.createdAt), "PP")}</span>
                    <span className="uppercase text-xs font-bold text-red-500/70 px-2 py-1 bg-red-500/10 rounded-full">
                      {question.difficulty}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="font-medium text-lg leading-snug">{question.question}</p>
                  
                  <div className="space-y-2 text-sm">
                    <div className="p-3 bg-red-500/10 text-red-700 dark:text-red-400 rounded-md border border-red-500/20">
                      <span className="font-semibold mr-2">Your Answer:</span>
                      {mistake.answer.studentAnswer}
                    </div>
                    <div className="p-3 bg-green-500/10 text-green-700 dark:text-green-400 rounded-md border border-green-500/20">
                      <span className="font-semibold mr-2">Correct Answer:</span>
                      {question.correctAnswer}
                    </div>
                  </div>

                  {question.explanation && (
                    <div className="pt-2 text-sm text-muted-foreground">
                      <span className="font-semibold text-foreground">Explanation: </span>
                      {question.explanation}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
