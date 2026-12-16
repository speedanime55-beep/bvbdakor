import { prisma } from "@/lib/db";

export const STUDENT_CATEGORIES = [
  "General",
  "SC",
  "ST",
  "OBC",
  "SEBC",
  "EWS",
  "Other",
] as const;

export type StudentCategory = (typeof STUDENT_CATEGORIES)[number];

/**
 * Normalizes caste/category inputs from Excel/CSV imports and forms
 * into canonical category labels, defaulting blank or unrecognized values to "General".
 */
export function normalizeStudentCategory(raw?: string | null): StudentCategory {
  if (!raw) return "General";
  const cleaned = String(raw).trim().replace(/[.\s_-]+/g, "").toUpperCase();

  switch (cleaned) {
    case "SC":
    case "SCHEDULEDCASTE":
      return "SC";
    case "ST":
    case "SCHEDULEDTRIBE":
      return "ST";
    case "OBC":
    case "OTHERBACKWARDCLASS":
      return "OBC";
    case "SEBC":
    case "SOCIALLYANDEDUCATIONALLYBACKWARDCLASS":
      return "SEBC";
    case "EWS":
    case "ECONOMICALLYWEAKERSECTION":
      return "EWS";
    case "OTHER":
    case "OTHERS":
      return "Other";
    case "GEN":
    case "GENERAL":
    case "OPEN":
    case "UR":
    case "UNRESERVED":
    default:
      return "General";
  }
}

export function getCategoryBadgeVariant(
  category?: string | null
): "default" | "success" | "warning" | "danger" | "info" | "gold" | "outline" {
  switch (normalizeStudentCategory(category)) {
    case "SC":
      return "info";
    case "ST":
      return "success";
    case "OBC":
      return "warning";
    case "SEBC":
      return "gold";
    case "EWS":
      return "danger";
    case "Other":
      return "outline";
    case "General":
    default:
      return "default";
  }
}

let columnEnsured = false;

/**
 * Safely ensures the "category" column exists in PostgreSQL databases
 * without interrupting local SQLite instances synced via Prisma push.
 */
export async function ensureStudentCategoryColumn(): Promise<void> {
  if (columnEnsured) return;
  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "category" TEXT NOT NULL DEFAULT 'General'`
    );
  } catch {
    // SQLite is synced via prisma db push and throws syntax error on ADD COLUMN IF NOT EXISTS
  } finally {
    columnEnsured = true;
  }
}
