import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { noticeSchema } from "@/lib/validations";
import {
  ensureNoticeColumns,
  listNoticesWithDepartment,
  normalizeDepartmentTarget,
} from "@/lib/noticeHelpers";
import { sendPushToTarget } from "@/lib/fcm";

export async function GET() {
  try {
    const notices = await listNoticesWithDepartment();
    return NextResponse.json({ notices });
  } catch (err: any) {
    console.error("Admin Notices GET error:", err);
    return NextResponse.json({ error: "Failed to fetch notices" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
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

    const createPayload = {
      data: {
        noticeId: data.noticeId,
        title: data.title,
        description: data.description,
        createdBy: data.createdBy,
        departmentId,
        date: data.date ? new Date(data.date) : new Date(),
      },
      include: {
        department: {
          select: { id: true, name: true },
        },
      },
    };

    let notice;
    try {
      notice = await prisma.notice.create(createPayload);
    } catch (innerErr: any) {
      if (innerErr?.code === "P2022" || String(innerErr?.message || "").includes("departmentId")) {
        await ensureNoticeColumns();
        notice = await prisma.notice.create(createPayload);
      } else {
        throw innerErr;
      }
    }

    await sendPushToTarget({
      title: `New Notice: ${notice.title}`,
      body: notice.description,
      type: "notice",
      departmentId,
    }).catch((pushErr) => {
      console.warn("Admin notice push failed (non-fatal):", pushErr);
    });

    return NextResponse.json({ success: true, notice }, { status: 201 });
  } catch (err: any) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: "Notice ID already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to publish notice" }, { status: 500 });
  }
}
