import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const audits = await prisma.timetableAudit.findMany({
      orderBy: { timestamp: "desc" },
      take: 100, // Limit to latest 100
    });
    return NextResponse.json({ audits });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 });
  }
}
