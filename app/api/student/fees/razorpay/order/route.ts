import { NextRequest, NextResponse } from "next/server";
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

    // SERVER-SIDE AUTHORITATIVE FEE DETERMINATION
    // Fetch or initialize student fee directly from database (Never trust frontend amount)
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

    if (fee.pendingFee <= 0) {
      return NextResponse.json({ error: "Your semester fees are already fully paid!" }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    let finalOrderAmount = fee.pendingFee;

    // If client requested a partial payment amount, server validates it cannot exceed pendingFee
    if (body.amount && Number(body.amount) > 0) {
      finalOrderAmount = Math.min(Number(body.amount), fee.pendingFee);
    }

    if (finalOrderAmount <= 0) {
      return NextResponse.json({ error: "Invalid payment amount" }, { status: 400 });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Check if real Razorpay credentials are provided
    if (keyId && keySecret && !keyId.includes("YourKeyIdHere")) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const orderPayload = {
        amount: Math.round(finalOrderAmount * 100), // in paise - computed strictly by server
        currency: "INR",
        receipt: `rcpt_${student.enrollmentNumber}_${Date.now().toString().slice(-6)}`,
        notes: {
          studentId: student.id,
          enrollmentNumber: student.enrollmentNumber,
          studentName: student.name,
          email: student.email,
          semester: String(student.semester),
          serverVerified: "true",
        },
      };

      // Outbound server-to-server HTTPS request to Razorpay Orders API
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${auth}`,
        },
        body: JSON.stringify(orderPayload),
      });

      const orderData = await rzpRes.json();
      if (!rzpRes.ok) {
        console.error("Razorpay API order creation failed:", orderData);
        return NextResponse.json({ error: orderData.error?.description || "Failed to create Razorpay order" }, { status: 500 });
      }

      return NextResponse.json({
        mode: "live_razorpay",
        orderId: orderData.id,
        amount: orderData.amount, // Server-signed amount in paise
        currency: orderData.currency,
        key: keyId,
        student: {
          name: student.name,
          email: student.email,
          phone: student.phone || "",
        },
      });
    }

    // Sandbox / Development fallback mode
    return NextResponse.json({
      mode: "sandbox",
      orderId: `order_dev_${Date.now()}`,
      amount: Math.round(finalOrderAmount * 100),
      currency: "INR",
      key: keyId || "rzp_test_placeholder",
      student: {
        name: student.name,
        email: student.email,
        phone: student.phone || "",
      },
    });
  } catch (err: any) {
    console.error("Razorpay Order route error:", err);
    return NextResponse.json({ error: "Failed to generate payment order" }, { status: 500 });
  }
}
