import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const envFlags = {
    hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
    hasPostgresPrismaUrl: Boolean(process.env.POSTGRES_PRISMA_URL),
    hasPostgresUrl: Boolean(process.env.POSTGRES_URL),
    hasJwtSecret: Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32),
  };

  try {
    const userCount = await prisma.user.count();
    return NextResponse.json({
      status: "ok",
      db: "connected",
      userCount,
      envFlags,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        status: "error",
        db: "failed",
        errorName: err?.name || "UnknownError",
        errorCode: err?.code || null,
        errorMessage: err?.message
          ? String(err.message).replace(/postgresql:\/\/[^\s]+/gi, "[REDACTED_URL]").slice(0, 200)
          : "DB query failed",
        envFlags,
      },
      { status: 500 }
    );
  }
}
