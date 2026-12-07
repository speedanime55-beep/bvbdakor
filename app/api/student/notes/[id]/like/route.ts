import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findUnique({ where: { userId: session.userId } });
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const noteId = params.id;

    const existing = await prisma.noteLike.findUnique({
      where: { noteId_studentId: { noteId, studentId: student.id } }
    });

    if (existing) {
      await prisma.noteLike.delete({ where: { id: existing.id } });
      return NextResponse.json({ liked: false });
    } else {
      await prisma.noteLike.create({
        data: { noteId, studentId: student.id }
      });
      return NextResponse.json({ liked: true });
    }
  } catch (err: any) {
    console.error("Failed to like note:", err);
    return NextResponse.json({ error: "Failed to like note" }, { status: 500 });
  }
}
