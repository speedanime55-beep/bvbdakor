import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";
import { ensureRfidTables, getIstDateKey } from "@/lib/rfidHelpers";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, error } = await requireStudent();
  if (error || !session) return error!;

  try {
    const load = async () => {
      const student = await prisma.student.findUnique({
        where: { userId: session.userId },
        include: {
          course: { select: { courseId: true, courseName: true } },
          department: { select: { name: true } },
        },
      });
      if (!student) return null;

      const records = await prisma.rFIDAttendance.findMany({
        where: { studentId: student.id },
        orderBy: { markedAt: "desc" },
        take: 100,
      });

      const allClassDays = await prisma.rFIDAttendance.findMany({
        where: { student: { courseId: student.courseId, semester: student.semester } },
        distinct: ["dateKey"],
        select: { dateKey: true },
      });

      const studentDaysPresent = new Set(records.map((r) => r.dateKey)).size;
      const totalTrackedDays = Math.max(allClassDays.length, studentDaysPresent);
      const attendancePercentage =
        totalTrackedDays > 0
          ? Math.min(100, Math.round((studentDaysPresent / totalTrackedDays) * 100))
          : 0;

      const todayKey = getIstDateKey();
      const markedToday = records.some((r) => r.dateKey === todayKey);

      return {
        student: {
          id: student.id,
          studentId: student.studentId,
          name: student.name,
          enrollmentNumber: student.enrollmentNumber,
          semester: student.semester,
          rfidUid: student.rfidUid,
          courseName: student.course?.courseName,
          departmentName: student.department?.name,
        },
        stats: {
          daysPresent: studentDaysPresent,
          totalScans: records.length,
          totalTrackedDays,
          attendancePercentage,
          markedToday,
        },
        records,
      };
    };

    let result;
    try {
      result = await load();
    } catch (innerErr: any) {
      if (
        innerErr?.code === "P2021" ||
        innerErr?.code === "P2022" ||
        String(innerErr?.message || "").includes("rfid")
      ) {
        await ensureRfidTables();
        result = await load();
      } else {
        throw innerErr;
      }
    }

    if (!result) {
      return NextResponse.json({ error: "Student record not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, ...result });
  } catch (err: any) {
    console.error("Student RFID GET error:", err);
    return NextResponse.json({ error: "Failed to load RFID attendance" }, { status: 500 });
  }
}
