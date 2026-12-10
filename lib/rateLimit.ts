import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_EMAIL_ATTEMPTS = 5;
const MAX_IP_ATTEMPTS = 15;

// Fast in-memory fallback in case DB is temporarily unreachable
const memoryFallback = new Map<string, number[]>();

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local-client";
}

export interface RateLimitCheckResult {
  allowed: boolean;
  retryAfterSeconds: number;
  message?: string;
}

function formatWaitMessage(retryAfterSeconds: number): string {
  if (retryAfterSeconds < 60) {
    return `Too many failed login attempts. Please wait ${retryAfterSeconds} second(s) before trying again.`;
  }
  const mins = Math.ceil(retryAfterSeconds / 60);
  return `Too many failed login attempts. Please wait ${mins} minute(s) before trying again.`;
}

function checkMemoryFallback(key: string, maxAttempts: number, now: number): RateLimitCheckResult {
  const windowStart = now - WINDOW_MS;
  const timestamps = (memoryFallback.get(key) || []).filter((t) => t > windowStart);
  memoryFallback.set(key, timestamps);
  if (timestamps.length >= maxAttempts) {
    const oldest = timestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    return {
      allowed: false,
      retryAfterSeconds,
      message: formatWaitMessage(retryAfterSeconds),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function checkLoginRateLimit(
  identifier: string,
  ip: string
): Promise<RateLimitCheckResult> {
  const normalizedId = identifier.trim().toLowerCase();
  const now = Date.now();
  const windowStartDate = new Date(now - WINDOW_MS);

  try {
    const [emailFailures, ipFailures] = await Promise.all([
      normalizedId
        ? prisma.auditLog.findMany({
            where: {
              action: "LOGIN_FAILED",
              actorEmail: normalizedId,
              createdAt: { gte: windowStartDate },
            },
            orderBy: { createdAt: "asc" },
            select: { createdAt: true },
          })
        : Promise.resolve([]),
      prisma.auditLog.findMany({
        where: {
          action: "LOGIN_FAILED",
          ipAddress: ip,
          createdAt: { gte: windowStartDate },
        },
        orderBy: { createdAt: "asc" },
        select: { createdAt: true },
      }),
    ]);

    if (emailFailures.length >= MAX_EMAIL_ATTEMPTS) {
      const oldestMs = new Date(emailFailures[0].createdAt).getTime();
      const retryAfterSeconds = Math.max(1, Math.ceil((oldestMs + WINDOW_MS - now) / 1000));
      return {
        allowed: false,
        retryAfterSeconds,
        message: formatWaitMessage(retryAfterSeconds),
      };
    }

    if (ipFailures.length >= MAX_IP_ATTEMPTS) {
      const oldestMs = new Date(ipFailures[0].createdAt).getTime();
      const retryAfterSeconds = Math.max(1, Math.ceil((oldestMs + WINDOW_MS - now) / 1000));
      return {
        allowed: false,
        retryAfterSeconds,
        message: formatWaitMessage(retryAfterSeconds),
      };
    }

    return { allowed: true, retryAfterSeconds: 0 };
  } catch {
    const emailMem = normalizedId
      ? checkMemoryFallback(`email:${normalizedId}`, MAX_EMAIL_ATTEMPTS, now)
      : { allowed: true, retryAfterSeconds: 0 };
    if (!emailMem.allowed) return emailMem;
    return checkMemoryFallback(`ip:${ip}`, MAX_IP_ATTEMPTS, now);
  }
}

export async function recordFailedLoginAttempt(
  identifier: string,
  ip: string,
  role: string,
  reason: string,
  userId?: string
): Promise<void> {
  const normalizedId = (identifier || "unknown").trim().toLowerCase();
  const now = Date.now();

  // Keep memory fallback updated too
  const emailList = memoryFallback.get(`email:${normalizedId}`) || [];
  emailList.push(now);
  memoryFallback.set(`email:${normalizedId}`, emailList);

  const ipList = memoryFallback.get(`ip:${ip}`) || [];
  ipList.push(now);
  memoryFallback.set(`ip:${ip}`, ipList);

  try {
    await prisma.auditLog.create({
      data: {
        actorId: userId || "ANONYMOUS",
        actorEmail: normalizedId,
        action: "LOGIN_FAILED",
        targetType: "AuthLogin",
        metadata: JSON.stringify({ role, reason }),
        ipAddress: ip,
      },
    });
  } catch {
    // Do not block auth flow if audit log write fails
  }
}

export async function clearFailedLoginAttempts(
  identifier: string,
  ip: string,
  userId: string,
  role: string
): Promise<void> {
  const normalizedId = identifier.trim().toLowerCase();
  memoryFallback.delete(`email:${normalizedId}`);

  try {
    await prisma.auditLog.deleteMany({
      where: {
        action: "LOGIN_FAILED",
        actorEmail: normalizedId,
      },
    });
    await prisma.auditLog.create({
      data: {
        actorId: userId,
        actorEmail: normalizedId,
        action: "LOGIN_SUCCESS",
        targetType: "AuthLogin",
        metadata: JSON.stringify({ role }),
        ipAddress: ip,
      },
    });
  } catch {
    // Non-fatal
  }
}
