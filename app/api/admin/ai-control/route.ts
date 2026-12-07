import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    // Aggregate today's usage
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalRequestsToday = await prisma.aIUsageLog.count({
      where: { createdAt: { gte: today } }
    });

    const totalGemini = await prisma.aIUsageLog.count({
      where: { provider: "gemini", createdAt: { gte: today } }
    });

    const totalGroq = await prisma.aIUsageLog.count({
      where: { provider: "groq", createdAt: { gte: today } }
    });

    const totalFallbacks = await prisma.aIUsageLog.count({
      where: { isFallback: true, createdAt: { gte: today } }
    });

    const recentLogs = await prisma.aIUsageLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { user: true }
    });

    return NextResponse.json({
      config: {
        geminiStatus: process.env.GEMINI_API_KEY ? "Connected" : "Disconnected",
        groqStatus: process.env.GROQ_API_KEY ? "Connected" : "Disconnected",
        geminiModel: process.env.GEMINI_MODEL || "gemini-1.5-flash",
        groqModel: process.env.GROQ_MODEL || "qwen/qwen3.8-27b",
        rateLimit: process.env.AI_MAX_REQUESTS_PER_DAY || "100",
      },
      stats: {
        todayRequests: totalRequestsToday,
      },
      recentLogs: recentLogs,
    });

  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch AI stats" }, { status: 500 });
  }
}
