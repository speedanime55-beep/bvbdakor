import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date | number | undefined | null): string {
  if (!date) return "N/A";
  const d = new Date(date);
  return isNaN(d.getTime())
    ? "N/A"
    : d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

export function formatCurrency(amount: number | string | undefined | null): string {
  if (amount === undefined || amount === null) return "₹0";
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function getGradeFromMarks(marks: number): { grade: string; points: number } {
  if (marks >= 85) return { grade: "A+", points: 10 };
  if (marks >= 75) return { grade: "A", points: 9 };
  if (marks >= 65) return { grade: "B", points: 8 };
  if (marks >= 55) return { grade: "C", points: 7 };
  if (marks >= 45) return { grade: "D", points: 6 };
  if (marks >= 35) return { grade: "E", points: 5 };
  return { grade: "Fail", points: 0 };
}

export function calculateCGPA(results: { marks: number }[]): number {
  if (!results.length) return 0;
  const totalPoints = results.reduce((acc, curr) => acc + getGradeFromMarks(curr.marks).points, 0);
  return parseFloat((totalPoints / results.length).toFixed(2));
}
