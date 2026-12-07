import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/db";

function detectDbProtocol(raw?: string): string {
  if (!raw) return "missing";
  const t = raw.trim();
  if (t.startsWith("postgresql://")) return "postgresql://";
  if (t.startsWith("postgres://")) return "postgres://";
  if (t.startsWith("file:")) return "file: (SQLite URL pasted by mistake!)";
  if (t.startsWith('"') || t.startsWith("'")) return "wrapped_in_quotes";
  if (t.startsWith("DATABASE_URL=")) return "includes_DATABASE_URL_prefix";
  if (t.startsWith("psql")) return "includes_psql_prefix";
  return "other_invalid_prefix";
}

export async function GET() {
  const rawDbUrl =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL ||
    process.env.BVBDAKORDB_DATABASE_URL;

  const envFlags = {
    hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
    hasBvbDakorDbUrl: Boolean(process.env.BVBDAKORDB_DATABASE_URL),
    hasPostgresPrismaUrl: Boolean(process.env.POSTGRES_PRISMA_URL),
    hasPostgresUrl: Boolean(process.env.POSTGRES_URL),
    dbProtocol: detectDbProtocol(rawDbUrl),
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
    // Test direct (non-pooler) endpoint if pooler fails
    let directTest = "skipped";
    if (rawDbUrl && rawDbUrl.includes("-pooler.")) {
      try {
        const directUrl = new URL(rawDbUrl.trim().replace(/^['"]|['"]$/g, ""));
        directUrl.hostname = directUrl.hostname.replace("-pooler.", ".");
        directUrl.searchParams.delete("channel_binding");
        directUrl.searchParams.set("sslmode", "require");
        const directClient = new PrismaClient({
          datasources: { db: { url: directUrl.toString() } },
        });
        const directUsers = await directClient.user.count();
        await directClient.$disconnect();
        directTest = `connected (users=${directUsers})`;
      } catch (directErr: any) {
        directTest = `failed: ${String(directErr?.message || "").slice(0, 120)}`;
      }
    }

    return NextResponse.json(
      {
        status: "error",
        db: "failed",
        errorName: err?.name || "UnknownError",
        errorCode: err?.code || null,
        errorMessage: err?.message
          ? String(err.message).replace(/postgresql:\/\/[^\s]+/gi, "[REDACTED_URL]").slice(0, 200)
          : "DB query failed",
        directTest,
        envFlags,
      },
      { status: 500 }
    );
  }
}
