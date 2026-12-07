import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { departmentSchema } from "@/lib/validations";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = departmentSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message }, { status: 400 });
    }

    const updated = await prisma.department.update({
      where: { id: params.id },
      data: result.data,
    });

    return NextResponse.json({ success: true, department: updated });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to update department" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await prisma.department.delete({
      where: { id: params.id },
    });
    return NextResponse.json({ success: true, message: "Department deleted" });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to delete department" }, { status: 500 });
  }
}
