import { prisma } from "@/lib/db";

export function normalizeDepartmentTarget(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toUpperCase() === "ALL") return null;
  return trimmed;
}

export async function ensureNoticeDepartmentColumn() {
  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "departmentId" TEXT`
    );
  } catch {
    // SQLite doesn't support IF NOT EXISTS on ALTER TABLE, and schema.prisma already has it locally
  }
}

export async function listNoticesWithDepartment(departmentId?: string | null, take?: number) {
  const where = departmentId
    ? { OR: [{ departmentId: null }, { departmentId }] }
    : undefined;

  try {
    return await prisma.notice.findMany({
      where,
      include: {
        department: {
          select: { id: true, name: true },
        },
      },
      orderBy: { date: "desc" },
      ...(take ? { take } : {}),
    });
  } catch (err: any) {
    const msg = String(err?.message || "");
    if (err?.code === "P2022" || msg.includes("departmentId")) {
      await ensureNoticeDepartmentColumn();
      return await prisma.notice.findMany({
        where,
        include: {
          department: {
            select: { id: true, name: true },
          },
        },
        orderBy: { date: "desc" },
        ...(take ? { take } : {}),
      });
    }
    throw err;
  }
}
