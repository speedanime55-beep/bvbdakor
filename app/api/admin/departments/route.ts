import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { departmentSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const departments = await prisma.department.findMany({
      include: {
        courses: true,
        _count: {
          select: {
            courses: true,
            teachers: true,
            students: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ departments });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch departments" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = departmentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid department data" },
        { status: 400 }
      );
    }

    const dept = await prisma.department.create({
      data: result.data,
    });

    return NextResponse.json({ success: true, department: dept }, { status: 201 });
  } catch (err: any) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: "Department name already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create department" }, { status: 500 });
  }
}
