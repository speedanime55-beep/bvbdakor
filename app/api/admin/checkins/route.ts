import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/session"; // allowing both ADMIN and TEACHER
import { prisma } from "@/lib/db";
import { addXP, XP_REWARDS } from "@/lib/gamification/xp";

export async function GET(req: NextRequest) {
  try {
    const { session, error } = await requireAuth();
    if (error) return error;

    // Must be admin or teacher
    if (session.role === "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const checkins = await prisma.campusCheckIn.findMany({
      where: {
        date: { gte: today }
      },
      include: {
        student: {
          select: { name: true, studentId: true, department: true }
        }
      },
      orderBy: { checkInTime: "desc" }
    });

    return NextResponse.json({ checkins });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { session, error } = await requireAuth();
    if (error) return error;

    if (session.role === "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { id, action } = await req.json();

    if (!id || !["APPROVE", "REJECT"].includes(action)) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    const status = action === "APPROVE" ? "APPROVED" : "REJECTED";

    const updated = await prisma.campusCheckIn.update({
      where: { id: id },
      data: {
        status,
        verifiedBy: session.userId,
      },
      include: { student: true }
    });

    // Gamification
    if (status === "APPROVED") {
      await addXP(updated.studentId, XP_REWARDS.DAILY_CHECKIN, "Daily Campus Present Verification");
    }

    return NextResponse.json({ success: true, updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
