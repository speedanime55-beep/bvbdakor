import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";
import { assignmentSubmissionSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findFirst({
      where: { userId: session.userId },
    });

    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const assignments = await prisma.assignment.findMany({
      where: { subject: { courseId: student.courseId, semester: student.semester } },
      include: {
        subject: true,
        teacher: true,
        submissions: { where: { studentId: student.id } },
      },
      orderBy: { deadline: "asc" },
    });

    return NextResponse.json({ assignments, studentId: student.id });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch assignments" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findFirst({
      where: { userId: session.userId },
    });

    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const body = await req.json();
    const result = assignmentSubmissionSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message }, { status: 400 });
    }

    const data = result.data;

    // Check deadline
    const assignment = await prisma.assignment.findUnique({ where: { id: data.assignmentId } });
    if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });

    const isLate = new Date() > new Date(assignment.deadline);

    const submission = await prisma.assignmentSubmission.create({
      data: {
        assignmentId: data.assignmentId,
        studentId: student.id,
        file: data.file,
        status: isLate ? "LATE" : "SUBMITTED",
      },
      include: { assignment: { include: { subject: true } } },
    });

    return NextResponse.json({ success: true, submission }, { status: 201 });
  } catch (err: any) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: "You have already submitted this assignment." }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to submit assignment" }, { status: 500 });
  }
}
