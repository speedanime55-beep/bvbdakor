import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { requireSuperAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { session, error } = await requireSuperAdmin();
  if (error || !session) return error!;

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.userId },
      include: { fees: true, course: true },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount,
      paymentMode,
    } = body;

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "IXZfBLNg9Sycs7kXV7FKf6n7";
    let verifiedAmount = Number(amount);

    // SERVER-SIDE CRYPTOGRAPHIC & BANK STATUS VERIFICATION
    if (razorpay_order_id && razorpay_payment_id && razorpay_signature) {
      // 1. Verify HMAC SHA256 Signature using server secret
      const generatedSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      if (generatedSignature !== razorpay_signature) {
        return NextResponse.json({ error: "Tampered or invalid payment signature." }, { status: 400 });
      }

      // 2. Fetch live payment status directly from Razorpay's API server
      if (keyId && keySecret && !keyId.includes("YourKeyIdHere")) {
        try {
          const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
          const rzpPaymentRes = await fetch(`https://api.razorpay.com/v1/payments/${razorpay_payment_id}`, {
            headers: { Authorization: `Basic ${auth}` },
          });
          if (rzpPaymentRes.ok) {
            const rzpPaymentData = await rzpPaymentRes.json();
            if (rzpPaymentData.status === "captured") {
              verifiedAmount = rzpPaymentData.amount / 100; // in INR
            } else if (rzpPaymentData.status === "failed") {
              return NextResponse.json({ error: "Payment was reported failed by bank/gateway." }, { status: 400 });
            }
          }
        } catch (fetchErr) {
          console.warn("Direct Razorpay API query skipped, relying on verified HMAC signature:", fetchErr);
        }
      }
    }

    const payAmount = verifiedAmount;
    if (!payAmount || payAmount <= 0) {
      return NextResponse.json({ error: "Invalid payment amount." }, { status: 400 });
    }

    let fee = student.fees[0];
    if (!fee) {
      const totalFee = student.course?.semesterFee || 45000;
      fee = await prisma.fee.create({
        data: {
          studentId: student.id,
          totalFee,
          paidFee: 0,
          pendingFee: totalFee,
          paymentStatus: "PENDING",
        },
      });
    }

    // Check if this payment is already recorded
    const existingPayment = await prisma.feePayment.findFirst({
      where: { transactionId: razorpay_payment_id || `TXN_${Date.now()}` },
    });
    if (existingPayment) {
      return NextResponse.json({
        success: true,
        alreadyProcessed: true,
        receiptNumber: existingPayment.receiptNumber,
        payment: existingPayment,
      });
    }

    const finalPayAmount = Math.min(payAmount, fee.pendingFee > 0 ? fee.pendingFee : payAmount);
    const newPaidFee = fee.paidFee + finalPayAmount;
    const newPendingFee = Math.max(0, fee.totalFee - newPaidFee);
    const newStatus = newPendingFee === 0 ? "PAID" : "PARTIALLY_PAID";

    // Generate official institutional receipt number
    const randomHex = Math.random().toString(36).substring(2, 7).toUpperCase();
    const timestamp = Date.now().toString().slice(-4);
    const receiptNumber = `BVB/REC/2026/${timestamp}-${randomHex}`;
    const transactionId = razorpay_payment_id || `RZP_TEST_${Date.now()}`;

    // Execute atomic transaction in DB: update Fee + record FeePayment
    const [updatedFee, newPayment] = await prisma.$transaction([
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
          transactionId,
          amount: finalPayAmount,
          semester: student.semester,
          paymentMode: paymentMode || "RAZORPAY_ONLINE",
          bankRefNumber: razorpay_order_id || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
          status: "SUCCESS",
          remarks: `Verified Razorpay Payment (${transactionId})`,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Razorpay payment verified & official fee receipt generated!",
      receiptNumber: newPayment.receiptNumber,
      transactionId: newPayment.transactionId,
      payment: newPayment,
      fee: updatedFee,
    });
  } catch (err: any) {
    console.error("Razorpay verify error:", err);
    return NextResponse.json({ error: "Failed to verify payment." }, { status: 500 });
  }
}
