import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";
import { prisma } from "@/lib/db";

function inspectUrlMeta(raw?: string) {
  if (!raw) return null;
  try {
    const cleaned = raw.trim().replace(/^DATABASE_URL=/, "").replace(/^['"]|['"]$/g, "");
    const u = new URL(cleaned);
    return {
      protocol: u.protocol,
      host: u.hostname,
      database: u.pathname,
      username: u.username,
      passwordLength: u.password.length,
      hasWhitespaceOrNewline: /\s/.test(raw.trim()),
    };
  } catch {
    return { parseError: true };
  }
}

export async function GET() {
  const envFlags = {
    hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
    databaseUrlMeta: inspectUrlMeta(process.env.DATABASE_URL),
    hasBvbDakorDbUrl: Boolean(process.env.BVBDAKORDB_DATABASE_URL),
    bvbDakorDbMeta: inspectUrlMeta(process.env.BVBDAKORDB_DATABASE_URL),
    hasJwtSecret: Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32),
  };

  try {
    const userCount = await prisma.user.count();
    return NextResponse.json({
      status: "ok",
      db: "connected (Neon serverless adapter)",
      userCount,
      envFlags,
    });
  } catch (err: any) {
    let bvbDakorTest = "skipped";
    if (process.env.BVBDAKORDB_DATABASE_URL) {
      try {
        neonConfig.webSocketConstructor = ws;
        const p = new Pool({ connectionString: process.env.BVBDAKORDB_DATABASE_URL });
        const c = new PrismaClient({ adapter: new PrismaNeon(p) });
        const count = await c.user.count();
        await c.$disconnect();
        bvbDakorTest = `connected (users=${count})`;
      } catch (e: any) {
        bvbDakorTest = `failed: ${String(e?.message || "").slice(0, 120)}`;
      }
    }

    return NextResponse.json(
      {
        status: "error",
        db: "failed",
        errorName: err?.name || "UnknownError",
        errorMessage: err?.message
          ? String(err.message).replace(/postgresql:\/\/[^\s]+/gi, "[REDACTED_URL]").slice(0, 220)
          : "DB query failed",
        bvbDakorTest,
        envFlags,
      },
      { status: 500 }
    );
  }
}
