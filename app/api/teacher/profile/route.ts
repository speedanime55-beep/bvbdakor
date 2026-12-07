import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function PUT(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const body = await req.json();
    const { phone, newPassword } = body;

    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    // Update Teacher record
    await prisma.teacher.update({
      where: { id: teacher.id },
      data: {
        phone: phone || teacher.phone,
      },
    });

    // Update Password if provided
    if (newPassword && newPassword.length >= 6) {
      const passwordHash = await hashPassword(newPassword);
      await prisma.user.update({
        where: { id: session.userId },
        data: { passwordHash },
      });
    }

    return NextResponse.json({ success: true, message: "Profile updated successfully" });
  } catch (err: any) {
    console.error("Teacher profile update error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
