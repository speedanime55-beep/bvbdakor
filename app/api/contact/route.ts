import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// Basic in-memory rate limiting: max 5 requests per minute per IP
const rateLimitMap = new Map<string, { count: number; firstReq: number }>();

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown-ip";
    const now = Date.now();
    const windowMs = 60 * 1000; // 1 minute window

    const record = rateLimitMap.get(ip) || { count: 0, firstReq: now };
    if (now - record.firstReq > windowMs) {
      record.count = 1;
      record.firstReq = now;
    } else {
      record.count += 1;
    }
    rateLimitMap.set(ip, record);

    if (record.count > 5) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute before submitting again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { name, email, phone, subject, message, hp_website } = body;

    // Honeypot check: Bots fill hidden fields
    if (hp_website) {
      // Silently accept to avoid alerting bot, but do not process
      return NextResponse.json({ success: true, message: "Enquiry received" });
    }

    // Server-side field validation
    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return NextResponse.json({ error: "Please provide a valid full name." }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }

    if (!message || typeof message !== "string" || message.trim().length < 5) {
      return NextResponse.json({ error: "Message must be at least 5 characters." }, { status: 400 });
    }

    // Persist inquiry to database for Developer Dashboard
    const savedInquiry = await prisma.contactInquiry.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone ? String(phone).trim() : null,
        subject: subject ? String(subject).trim() : "General Inquiry",
        message: message.trim(),
        status: "PENDING",
        ipAddress: typeof ip === "string" ? ip : "unknown",
      },
    });

    // Also record an audit log entry for transparency
    try {
      await prisma.auditLog.create({
        data: {
          actorId: "WEBSITE_VISITOR",
          actorEmail: email.trim().toLowerCase(),
          action: "NEW_CONTACT_INQUIRY",
          targetId: savedInquiry.id,
          targetType: "ContactInquiry",
          metadata: JSON.stringify({ name: name.trim(), subject: subject || "General Inquiry" }),
          ipAddress: typeof ip === "string" ? ip : "unknown",
        },
      });
    } catch (auditErr) {
      console.warn("Failed to write audit log for inquiry:", auditErr);
    }

    console.log(`[Contact Form Submission Saved] ID: ${savedInquiry.id} From: ${name} (${email}), Subject: ${subject || "General"}`);

    return NextResponse.json({
      success: true,
      message: "Your enquiry has been received successfully.",
      inquiryId: savedInquiry.id,
    });
  } catch (err) {
    console.error("Contact API error:", err);
    return NextResponse.json({ error: "Failed to process form submission." }, { status: 500 });
  }
}
