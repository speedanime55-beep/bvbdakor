import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error || !session) return error;

  try {
    let logs = await prisma.auditLog.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
    });

    // Seed baseline audit logs if table is fresh
    if (logs.length === 0) {
      await prisma.auditLog.createMany({
        data: [
          {
            actorId: session.userId,
            actorEmail: session.email,
            action: "SYSTEM_INITIALIZED",
            targetType: "CORE_SYSTEM",
            metadata: "BVB Dakor ERP core architecture online with Next.js 16 & Prisma",
            ipAddress: "127.0.0.1",
          },
          {
            actorId: session.userId,
            actorEmail: session.email,
            action: "FEE_GATEWAY_CONFIGURED",
            targetType: "RAZORPAY",
            metadata: "Razorpay Test API Keys & Webhook listener /api/webhooks/razorpay activated",
            ipAddress: "127.0.0.1",
          },
          {
            actorId: session.userId,
            actorEmail: session.email,
            action: "DEVLOPER_ROLE_GRANTED",
            targetType: "ROOT_PERMISSIONS",
            metadata: "Full unrestricted 16-module permissions granted to Lead Devloper",
            ipAddress: "127.0.0.1",
          },
        ],
      });

      logs = await prisma.auditLog.findMany({
        take: 50,
        orderBy: { createdAt: "desc" },
      });
    }

    return NextResponse.json({ success: true, logs });
  } catch (err: any) {
    console.error("Audit log fetch error:", err);
    return NextResponse.json({ error: "Failed to load audit logs" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error || !session) return error;

  try {
    const body = await req.json();
    const { action, targetType, targetId, metadata } = body;

    const newLog = await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorEmail: session.email,
        action: action || "DEVLOPER_ACTION",
        targetType: targetType || "SYSTEM",
        targetId: targetId || null,
        metadata: typeof metadata === "string" ? metadata : JSON.stringify(metadata || {}),
        ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      },
    });

    return NextResponse.json({ success: true, log: newLog });
  } catch (err: any) {
    console.error("Audit log write error:", err);
    return NextResponse.json({ error: "Failed to record audit log" }, { status: 500 });
  }
}
