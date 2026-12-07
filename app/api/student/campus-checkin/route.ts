import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findUnique({ 
      where: { userId: session.userId }, 
      include: { course: true, department: true } 
    });
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkIn = await prisma.campusCheckIn.findFirst({
      where: {
        studentId: student.id,
        date: { gte: today }
      }
    });

    return NextResponse.json({ student, checkIn });
  } catch (err: any) {
    console.error("Failed to fetch check-in status:", err);
    return NextResponse.json({ error: "Failed to fetch check-in status" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findUnique({ where: { userId: session.userId } });
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let checkIn = await prisma.campusCheckIn.findFirst({
      where: {
        studentId: student.id,
        date: { gte: today }
      }
    });

    if (checkIn) {
      if (checkIn.status === "APPROVED" || checkIn.status === "PENDING") {
         checkIn = await prisma.campusCheckIn.update({
           where: { id: checkIn.id },
           data: { status: "CHECKED_OUT", checkOutTime: new Date() }
         });
      }
    } else {
      checkIn = await prisma.campusCheckIn.create({
        data: {
          studentId: student.id,
          status: "PENDING",
          checkInTime: new Date()
        }
      });
    }

    return NextResponse.json({ checkIn });
  } catch (err: any) {
    console.error("Failed to check in:", err);
    return NextResponse.json({ error: "Failed to check in" }, { status: 500 });
  }
}
