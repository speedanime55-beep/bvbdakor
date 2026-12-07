import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { noticeSchema } from "@/lib/validations";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = noticeSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message }, { status: 400 });
    }

    const data = result.data;
    const updated = await prisma.notice.update({
      where: { id: params.id },
      data: {
        noticeId: data.noticeId,
        title: data.title,
        description: data.description,
        createdBy: data.createdBy,
        date: data.date ? new Date(data.date) : undefined,
      },
    });

    return NextResponse.json({ success: true, notice: updated });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to update notice" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await prisma.notice.delete({
      where: { id: params.id },
    });
    return NextResponse.json({ success: true, message: "Notice deleted" });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to delete notice" }, { status: 500 });
  }
}
