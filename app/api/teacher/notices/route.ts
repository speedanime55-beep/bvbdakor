import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const notices = await prisma.notice.findMany({
      orderBy: { date: "desc" },
    });
    return NextResponse.json({ notices });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch notices" }, { status: 500 });
  }
}
