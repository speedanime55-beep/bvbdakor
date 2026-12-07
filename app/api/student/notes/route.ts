import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findUnique({ where: { userId: session.userId } });
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const notes = await prisma.note.findMany({
      where: { status: "APPROVED" },
      include: {
        subject: true,
        uploader: true,
        likes: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const myNotes = await prisma.note.findMany({
      where: { uploaderId: student.id },
      include: { subject: true, likes: true },
      orderBy: { createdAt: "desc" }
    });

    const subjects = await prisma.subject.findMany({
      where: { courseId: student.courseId, semester: student.semester }
    });

    return NextResponse.json({ notes, myNotes, subjects, currentStudentId: student.id });
  } catch (err: any) {
    console.error("Failed to fetch notes:", err);
    return NextResponse.json({ error: "Failed to fetch notes" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findUnique({ where: { userId: session.userId } });
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const data = await req.json();
    const { title, description, fileUrl, subjectId } = data;

    if (!title || !fileUrl) {
      return NextResponse.json({ error: "Title and file URL are required" }, { status: 400 });
    }

    const newNote = await prisma.note.create({
      data: {
        title,
        description,
        fileUrl,
        subjectId: subjectId || null,
        uploaderId: student.id,
        status: "PENDING"
      }
    });

    return NextResponse.json({ note: newNote });
  } catch (err: any) {
    console.error("Failed to upload note:", err);
    return NextResponse.json({ error: "Failed to upload note" }, { status: 500 });
  }
}
