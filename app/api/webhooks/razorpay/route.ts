import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/session";

// GET handler to check webhook endpoint health and display configuration info
export async function GET(req: NextRequest) {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  const host = req.headers.get("host") || "localhost:3000";
  const protocol = req.headers.get("x-forwarded-proto") || "http";
  const webhookUrl = `${protocol}://${host}/api/webhooks/razorpay`;

  return NextResponse.json({
    status: "active",
    message: "BVB Dakor Razorpay Webhook Endpoint is ready and listening.",
    webhookUrl,
    subscribedEvents: ["payment.captured", "order.paid", "payment.failed"],
    instructions: {
      step1: "Open Razorpay Dashboard -> Settings -> Webhooks",
      step2: `Add new Webhook with URL: ${webhookUrl}`,
      step3: "Set Secret to match RAZORPAY_WEBHOOK_SECRET in your .env",
      step4: "Enable events: 'payment.captured' and 'order.paid'",
    },
  });
}

// POST handler to receive and verify incoming Razorpay webhook events
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "bvb_webhook_secret_2026";

    // 1. Signature Verification
    if (signature && webhookSecret) {
      const expectedSignature = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");

      if (expectedSignature !== signature) {
        console.error("[Razorpay Webhook] Invalid signature verification failed.");
        return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
      }
    }

    const eventData = JSON.parse(rawBody);
    const eventType = eventData.event;
    console.log(`[Razorpay Webhook Received] Event: ${eventType}, ID: ${eventData.id || "N/A"}`);

    // 2. Handle Payment Success Events
    if (eventType === "payment.captured" || eventType === "order.paid") {
      const paymentEntity = eventData.payload?.payment?.entity;
      if (!paymentEntity) {
        return NextResponse.json({ message: "No payment payload found" }, { status: 200 });
      }

      const paymentId = paymentEntity.id; // e.g. "pay_29QQoUBi66xm2f"
      const amountInPaise = paymentEntity.amount;
      const amountInRupees = amountInPaise / 100;
      const paymentMethod = (paymentEntity.method || "UPI").toUpperCase();
      const bankRef = paymentEntity.acquirer_data?.rrn || paymentEntity.acquirer_data?.bank_transaction_id || paymentEntity.vpa || paymentId;

      // Extract student identifier from Razorpay notes
      const studentId = paymentEntity.notes?.studentId;
      const studentEmail = paymentEntity.email || paymentEntity.notes?.email;

      // Locate student record in database
      let student = null;
      if (studentId) {
        student = await prisma.student.findUnique({
          where: { id: studentId },
          include: { fees: true },
        });
      }
      if (!student && studentEmail) {
        student = await prisma.student.findUnique({
          where: { email: studentEmail },
          include: { fees: true },
        });
      }

      if (!student) {
        console.warn(`[Razorpay Webhook] Student not found for payment ${paymentId}`);
        // Return 200 so Razorpay does not retry endlessly
        return NextResponse.json({ received: true, note: "Student not matched in DB" }, { status: 200 });
      }

      // Check if payment already recorded (idempotency check)
      const existingPayment = await prisma.feePayment.findFirst({
        where: { transactionId: paymentId },
      });
      if (existingPayment) {
        console.log(`[Razorpay Webhook] Payment ${paymentId} already processed. Skipping.`);
        return NextResponse.json({ received: true, alreadyProcessed: true }, { status: 200 });
      }

      // Find or create student Fee record
      let fee = student.fees[0];
      if (!fee) {
        fee = await prisma.fee.create({
          data: {
            studentId: student.id,
            totalFee: 45000,
            paidFee: 0,
            pendingFee: 45000,
            paymentStatus: "PENDING",
          },
        });
      }

      const newPaidFee = fee.paidFee + amountInRupees;
      const newPendingFee = Math.max(0, fee.totalFee - newPaidFee);
      const newStatus = newPendingFee === 0 ? "PAID" : "PARTIALLY_PAID";

      // Generate official institutional receipt number
      const randomHex = Math.random().toString(36).substring(2, 7).toUpperCase();
      const timestamp = Date.now().toString().slice(-4);
      const receiptNumber = `BVB/REC/2026/${timestamp}-${randomHex}`;

      // Atomic DB update: update Fee ledger and insert FeePayment receipt record
      await prisma.$transaction([
        prisma.fee.update({
          where: { id: fee.id },
          data: {
            paidFee: newPaidFee,
            pendingFee: newPendingFee,
            paymentStatus: newStatus,
          },
        }),
        prisma.feePayment.create({
          data: {
            studentId: student.id,
            receiptNumber,
            transactionId: paymentId,
            amount: amountInRupees,
            semester: student.semester,
            paymentMode: paymentMethod,
            bankRefNumber: bankRef,
            status: "SUCCESS",
            remarks: `Automated Razorpay Webhook Confirmation (${paymentId})`,
          },
        }),
      ]);

      console.log(`[Razorpay Webhook Success] Processed ${paymentId} for ${student.name}. Receipt: ${receiptNumber}`);
      return NextResponse.json({
        success: true,
        receiptNumber,
        transactionId: paymentId,
      });
    }

    // Acknowledge all other Razorpay events
    return NextResponse.json({ received: true, event: eventType }, { status: 200 });
  } catch (err: any) {
    console.error("[Razorpay Webhook Error]:", err);
    return NextResponse.json({ error: "Internal webhook processor error" }, { status: 500 });
  }
}
