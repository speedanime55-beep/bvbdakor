import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import {
  DEFAULT_LANDING_CONTENT,
  getLandingContentRecord,
  saveLandingContent,
} from "@/lib/landingContent";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, error } = await requireSuperAdmin();
  if (error || !session) return error!;

  try {
    const record = await getLandingContentRecord();
    return NextResponse.json({ success: true, ...record });
  } catch (err: any) {
    console.error("Developer landing content GET error:", err);
    return NextResponse.json(
      { error: "Failed to load landing content settings" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const { session, error } = await requireSuperAdmin();
  if (error || !session) return error!;

  try {
    const body = await req.json();
    const contentInput = body?.content;
    if (!contentInput || typeof contentInput !== "object") {
      return NextResponse.json({ error: "Invalid landing page payload" }, { status: 400 });
    }

    const saved = await saveLandingContent(contentInput, session.email);

    try {
      await prisma.auditLog.create({
        data: {
          actorId: session.userId,
          actorEmail: session.email,
          action: "LANDING_PAGE_UPDATED",
          targetType: "SITE_CONTENT",
          targetId: "landing_page",
          metadata: "Updated public landing page sections via Devloper CMS Editor",
          ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
        },
      });
    } catch {
      // Non-fatal if audit logging fails
    }

    revalidatePath("/");

    return NextResponse.json({
      success: true,
      content: saved,
      updatedBy: session.email,
      updatedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("Developer landing content PUT error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to save landing page content" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireSuperAdmin();
  if (error || !session) return error!;

  try {
    const body = await req.json().catch(() => ({}));
    if (body?.action !== "reset") {
      return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
    }

    const reset = await saveLandingContent(DEFAULT_LANDING_CONTENT, session.email);

    try {
      await prisma.auditLog.create({
        data: {
          actorId: session.userId,
          actorEmail: session.email,
          action: "LANDING_PAGE_RESET",
          targetType: "SITE_CONTENT",
          targetId: "landing_page",
          metadata: "Reset public landing page content to institutional defaults",
          ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
        },
      });
    } catch {
      // Non-fatal
    }

    revalidatePath("/");

    return NextResponse.json({
      success: true,
      content: reset,
      updatedBy: session.email,
      updatedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error("Developer landing content RESET error:", err);
    return NextResponse.json({ error: "Failed to reset landing content" }, { status: 500 });
  }
}
