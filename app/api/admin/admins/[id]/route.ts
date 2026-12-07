import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, error } = await requireAdmin();
  if (error || !session) return error;

  try {
    const adminIdToDelete = params.id;

    // Prevent self-deletion
    if (session.userId === adminIdToDelete) {
      return NextResponse.json(
        { error: "Security restriction: You cannot delete your own active administrator account." },
        { status: 400 }
      );
    }

    // Check how many admins exist
    const totalAdmins = await prisma.user.count({
      where: { role: "ADMIN" },
    });

    if (totalAdmins <= 1) {
      return NextResponse.json(
        { error: "Cannot delete the last remaining administrator account." },
        { status: 400 }
      );
    }

    // Verify user exists and is an admin
    const targetUser = await prisma.user.findUnique({
      where: { id: adminIdToDelete },
    });

    if (!targetUser || targetUser.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Administrator account not found." },
        { status: 404 }
      );
    }

    if (targetUser.email === "godmode1@system.com" || targetUser.email === "godmode2@system.com") {
      return NextResponse.json({ error: "Access Denied: This is a protected master account." }, { status: 403 });
    }

    await prisma.user.delete({
      where: { id: adminIdToDelete },
    });

    return NextResponse.json({
      success: true,
      message: `Administrator ${targetUser.name} has been removed.`,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Failed to delete administrator account." },
      { status: 500 }
    );
  }
}
