import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { noticeSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const notices = await prisma.notice.findMany({
      orderBy: { date: "desc" },
    });
    return NextResponse.json({ notices });
  } catch (err: any) {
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
    const notice = await prisma.notice.create({
      data: {
        noticeId: data.noticeId,
        title: data.title,
        description: data.description,
        createdBy: data.createdBy,
        date: data.date ? new Date(data.date) : new Date(),
      },
    });

    return NextResponse.json({ success: true, notice }, { status: 201 });
  } catch (err: any) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: "Notice ID already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to publish notice" }, { status: 500 });
  }
}
