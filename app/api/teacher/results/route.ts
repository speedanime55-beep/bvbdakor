import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";
import { ensureStudentCategoryColumn } from "@/lib/studentCategories";

export async function GET(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    await ensureStudentCategoryColumn();
    const url = new URL(req.url);
    const subjectId = url.searchParams.get("subjectId");

    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
      include: {
        subjects: {
          include: { course: true },
          orderBy: [{ semester: "asc" }, { subjectName: "asc" }],
        },
      },
    });

    if (!teacher) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });

    if (!subjectId) {
      return NextResponse.json({ subjects: teacher.subjects });
    }

    // Verify teacher owns the subject
    const ownsSubject = teacher.subjects.some((s) => s.id === subjectId);
    if (!ownsSubject) {
      return NextResponse.json({ error: "Unauthorized access to this subject" }, { status: 403 });
    }

    const subject = await prisma.subject.findUnique({ where: { id: subjectId } });
    
    // Get students in this subject's course & semester
    const students = await prisma.student.findMany({
      where: { courseId: subject?.courseId, semester: subject?.semester },
      orderBy: { name: "asc" },
    });

    const results = await prisma.result.findMany({
      where: { subjectId, teacherId: teacher.id },
    });

    return NextResponse.json({ students, results });
  } catch (err: any) {
    console.error("Teacher results error:", err);
    return NextResponse.json({ error: "Failed to load data" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const { studentId, subjectId, examName, marksObtained, totalMarks, grade, remarks } = await req.json();

    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
      include: {
        subjects: {
          include: { course: true },
          orderBy: [{ semester: "asc" }, { subjectName: "asc" }],
        },
      },
    });

    if (!teacher) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });

    const subject = teacher.subjects.find((item) => item.id === subjectId);
    if (!subject) {
      return NextResponse.json({ error: "Unauthorized access to this subject" }, { status: 403 });
    }

    const student = await prisma.student.findFirst({
      where: {
        id: studentId,
        courseId: subject.courseId,
        semester: subject.semester,
      },
      select: { id: true },
    });
    if (!student) {
      return NextResponse.json({ error: "Student is not enrolled in this subject" }, { status: 400 });
    }

    // Validate if result exists
    const existing = await prisma.result.findUnique({
      where: {
        studentId_subjectId_examName: { studentId, subjectId, examName },
      },
    });
    if (existing && existing.teacherId !== teacher.id) {
      return NextResponse.json({ error: "Unauthorized access to this result" }, { status: 403 });
    }

    let result;
    if (existing) {
      result = await prisma.result.update({
        where: { id: existing.id },
        data: { marksObtained: Number(marksObtained), totalMarks: Number(totalMarks), grade, remarks, teacherId: teacher.id },
      });
    } else {
      result = await prisma.result.create({
        data: {
          studentId,
          subjectId,
          teacherId: teacher.id,
          examName,
          marksObtained: Number(marksObtained),
          totalMarks: Number(totalMarks),
          grade,
          remarks,
        },
      });
    }

    return NextResponse.json({ success: true, result });
  } catch (err: any) {
    console.error("Save result error:", err);
    return NextResponse.json({ error: "Failed to save result" }, { status: 500 });
  }
}
