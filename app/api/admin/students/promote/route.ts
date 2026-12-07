import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { courseId, currentSemester, examName } = await req.json();

    if (!courseId || !currentSemester || !examName) {
      return NextResponse.json({ error: "Course, Semester, and Exam Name are required" }, { status: 400 });
    }

    // Get students in this course and semester
    const students = await prisma.student.findMany({
      where: { 
        courseId: courseId,
        semester: Number(currentSemester)
      },
      include: {
        results: {
          where: { examName: examName }
        }
      }
    });

    if (students.length === 0) {
      return NextResponse.json({ error: "No students found in this course and semester." }, { status: 404 });
    }

    let promotedCount = 0;
    let failedCount = 0;
    let noResultCount = 0;

    for (const student of students) {
      // If student has no results for the specified exam, skip them
      if (student.results.length === 0) {
        noResultCount++;
        continue;
      }

      // Check if any subject has an "F" grade
      const hasFailed = student.results.some(r => r.grade === "F");

      if (!hasFailed) {
        // Promote student
        await prisma.student.update({
          where: { id: student.id },
          data: { semester: student.semester + 1 }
        });
        promotedCount++;
      } else {
        failedCount++;
      }
    }

    return NextResponse.json({ 
      success: true, 
      promotedCount, 
      failedCount, 
      noResultCount,
      totalProcessed: students.length
    });

  } catch (err: any) {
    console.error("Promotion Error:", err);
    return NextResponse.json({ error: "Failed to run semester promotion." }, { status: 500 });
  }
}
