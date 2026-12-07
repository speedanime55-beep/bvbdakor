import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function PUT(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const body = await req.json();
    const { phone, address, newPassword } = body;

    const student = await prisma.student.findFirst({
      where: { userId: session.userId },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Update Student record
    await prisma.student.update({
      where: { id: student.id },
      data: {
        phone: phone || student.phone,
        address: address || student.address,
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
    console.error("Student profile update error:", err);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
