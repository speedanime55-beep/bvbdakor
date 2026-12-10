import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { noticeSchema } from "@/lib/validations";
import { ensureNoticeDepartmentColumn, normalizeDepartmentTarget } from "@/lib/noticeHelpers";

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
    const departmentId = normalizeDepartmentTarget(data.departmentId);

    if (departmentId) {
      const deptExists = await prisma.department.findUnique({
        where: { id: departmentId },
        select: { id: true },
      });
      if (!deptExists) {
        return NextResponse.json({ error: "Selected department not found" }, { status: 400 });
      }
    }

    const updatePayload = {
      where: { id: params.id },
      data: {
        noticeId: data.noticeId,
        title: data.title,
        description: data.description,
        createdBy: data.createdBy,
        departmentId,
        date: data.date ? new Date(data.date) : undefined,
      },
      include: {
        department: {
          select: { id: true, name: true },
        },
      },
    };

    let updated;
    try {
      updated = await prisma.notice.update(updatePayload);
    } catch (innerErr: any) {
      if (innerErr?.code === "P2022" || String(innerErr?.message || "").includes("departmentId")) {
        await ensureNoticeDepartmentColumn();
        updated = await prisma.notice.update(updatePayload);
      } else {
        throw innerErr;
      }
    }

    return NextResponse.json({ success: true, notice: updated });
  } catch {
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
  } catch {
    return NextResponse.json({ error: "Failed to delete notice" }, { status: 500 });
  }
}
