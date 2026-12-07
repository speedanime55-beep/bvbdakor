import { PrismaClient } from "@prisma/client";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

function normalizeDatabaseUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim();
  if (cleaned.startsWith("DATABASE_URL=")) {
    cleaned = cleaned.slice("DATABASE_URL=".length).trim();
  }
  if (cleaned.startsWith("psql ")) {
    cleaned = cleaned.slice("psql ".length).trim();
  }
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  if (cleaned.startsWith("postgresql://") || cleaned.startsWith("postgres://")) {
    try {
      const parsed = new URL(cleaned);
      parsed.searchParams.delete("channel_binding");
      if (!parsed.searchParams.has("sslmode")) {
        parsed.searchParams.set("sslmode", "require");
      }
      return parsed.toString();
    } catch {
      return cleaned;
    }
  }

  return cleaned;
}

function isValidPostgresCandidate(u: string): boolean {
  if (!u.startsWith("postgresql://") && !u.startsWith("postgres://")) return false;
  try {
    const parsed = new URL(u);
    // Reject masked passwords like "***" or "..." accidentally copied before clicking Show secret
    if (!parsed.password || parsed.password === "***" || parsed.password === "..." || parsed.password.includes("*")) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

const candidates = [
  process.env.BVBDAKORDB_POSTGRES_PRISMA_URL,
  process.env.BVBDAKORDB_DATABASE_URL,
  process.env.BVBDAKORDB_POSTGRES_URL,
  process.env.POSTGRES_PRISMA_URL,
  process.env.DATABASE_URL,
  process.env.POSTGRES_URL,
]
  .map(normalizeDatabaseUrl)
  .filter((u): u is string => Boolean(u));

const databaseUrl = candidates.find(isValidPostgresCandidate) || candidates[0];

function createPrismaClient(): PrismaClient {
  if (
    databaseUrl &&
    (databaseUrl.startsWith("postgresql://") || databaseUrl.startsWith("postgres://"))
  ) {
    neonConfig.webSocketConstructor = ws;
    const pool = new Pool({ connectionString: databaseUrl });
    const adapter = new PrismaNeon(pool);
    return new PrismaClient({
      adapter,
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }

  return new PrismaClient({
    ...(databaseUrl ? { datasources: { db: { url: databaseUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
