import { PrismaClient } from "@prisma/client";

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

  // Prisma 5.x Rust engine can fail TLS/SCRAM handshake on Linux with channel_binding=require
  // and requires pgbouncer=true for Neon pooler endpoints.
  if (cleaned.startsWith("postgresql://") || cleaned.startsWith("postgres://")) {
    try {
      const parsed = new URL(cleaned);
      parsed.searchParams.delete("channel_binding");
      if (!parsed.searchParams.has("sslmode")) {
        parsed.searchParams.set("sslmode", "require");
      }
      if (parsed.hostname.includes("-pooler.")) {
        if (!parsed.searchParams.has("pgbouncer")) {
          parsed.searchParams.set("pgbouncer", "true");
        }
        if (!parsed.searchParams.has("connect_timeout")) {
          parsed.searchParams.set("connect_timeout", "15");
        }
      }
      return parsed.toString();
    } catch {
      return cleaned;
    }
  }

  return cleaned;
}

const candidates = [
  process.env.DATABASE_URL,
  process.env.POSTGRES_PRISMA_URL,
  process.env.POSTGRES_URL,
  process.env.BVBDAKORDB_POSTGRES_PRISMA_URL,
  process.env.BVBDAKORDB_DATABASE_URL,
  process.env.BVBDAKORDB_POSTGRES_URL,
]
  .map(normalizeDatabaseUrl)
  .filter((u): u is string => Boolean(u));

const databaseUrl =
  candidates.find((u) => u.startsWith("postgresql://") || u.startsWith("postgres://")) ||
  candidates[0];

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    ...(databaseUrl ? { datasources: { db: { url: databaseUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
