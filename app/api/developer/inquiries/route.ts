import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { session, error } = await requireSuperAdmin();
  if (error || !session) return error;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const inquiries = await prisma.contactInquiry.findMany({
      where: status && status !== "ALL" ? { status } : undefined,
      orderBy: { createdAt: "desc" },
    });

    const pendingCount = await prisma.contactInquiry.count({
      where: { status: "PENDING" },
    });

    return NextResponse.json({
      inquiries,
      pendingCount,
      total: inquiries.length,
    });
  } catch (err) {
    console.error("Failed to fetch inquiries:", err);
    return NextResponse.json({ error: "Failed to fetch inquiries" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireSuperAdmin();
  if (error || !session) return error;

  try {
    const body = await req.json();
    const { id, status, notes } = body;

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Inquiry ID is required" }, { status: 400 });
    }

    const allowedStatuses = ["PENDING", "CONTACTED", "RESOLVED"];
    if (status && !allowedStatuses.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updated = await prisma.contactInquiry.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(notes !== undefined ? { notes: notes ? String(notes).trim() : null } : {}),
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorEmail: session.email,
        action: "INQUIRY_STATUS_UPDATED",
        targetId: updated.id,
        targetType: "ContactInquiry",
        metadata: JSON.stringify({ status: updated.status, email: updated.email }),
      },
    });

    return NextResponse.json({ success: true, inquiry: updated });
  } catch (err) {
    console.error("Failed to update inquiry:", err);
    return NextResponse.json({ error: "Failed to update inquiry" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { session, error } = await requireSuperAdmin();
  if (error || !session) return error;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Inquiry ID is required" }, { status: 400 });
    }

    await prisma.contactInquiry.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to delete inquiry:", err);
    return NextResponse.json({ error: "Failed to delete inquiry" }, { status: 500 });
  }
}
