import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

// Standard semester fee breakdown for BVB Dakor courses
const COURSE_DEFAULT_FEES: Record<string, number> = {
  "BTECH-CSE": 55000,
  "BTECH-IT": 52000,
  "BTECH-MECH": 48000,
  "BTECH-CIVIL": 45000,
  "BTECH-ELEC": 46000,
  "BCA": 35000,
  "BBA": 32000,
  "BCOM": 25000,
  "MSC": 40000,
};

export async function GET(req: NextRequest) {
  const { session, error } = await requireSuperAdmin();
  if (error || !session) return error!;

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.userId },
      include: {
        course: true,
        department: true,
        fees: true,
        feePayments: {
          orderBy: { paidAt: "desc" },
        },
      },
    });

    if (!student) {
      return NextResponse.json({ error: "Student record not found" }, { status: 404 });
    }

    // If student doesn't have a fee record yet, create an initial one from their course structure
    let fee = student.fees[0];
    if (!fee) {
      const courseCode = student.course?.courseId?.toUpperCase() || "BTECH-CSE";
      const totalFee = student.course?.semesterFee || COURSE_DEFAULT_FEES[courseCode] || 45000;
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

    // Itemized fee structure breakdown based on total fee
    const breakdown = [
      { head: "Tuition & Academic Training Fee", amount: Math.round(fee.totalFee * 0.65) },
      { head: "Laboratory, Computing & Research Labs", amount: Math.round(fee.totalFee * 0.15) },
      { head: "University Exam & Evaluation Charges", amount: Math.round(fee.totalFee * 0.08) },
      { head: "Central Library & Digital e-Resources", amount: Math.round(fee.totalFee * 0.07) },
      { head: "Campus ERP, Student Sports & Amenities", amount: fee.totalFee - (
        Math.round(fee.totalFee * 0.65) +
        Math.round(fee.totalFee * 0.15) +
        Math.round(fee.totalFee * 0.08) +
        Math.round(fee.totalFee * 0.07)
      ) },
    ];

    return NextResponse.json({
      student: {
        id: student.id,
        name: student.name,
        studentId: student.studentId,
        enrollmentNumber: student.enrollmentNumber,
        email: student.email,
        phone: student.phone,
        semester: student.semester,
        course: student.course?.courseName,
        courseCode: student.course?.courseId,
        department: student.department?.name,
      },
      fee: {
        id: fee.id,
        totalFee: fee.totalFee,
        paidFee: fee.paidFee,
        pendingFee: fee.pendingFee,
        paymentStatus: fee.paymentStatus,
        updatedAt: fee.updatedAt,
      },
      breakdown,
      paymentHistory: student.feePayments,
    });
  } catch (err: any) {
    console.error("Student Fees GET API error:", err);
    return NextResponse.json({ error: "Failed to load fee information." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireSuperAdmin();
  if (error || !session) return error!;

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.userId },
      include: {
        fees: true,
        course: true,
      },
    });

    if (!student) {
      return NextResponse.json({ error: "Student record not found" }, { status: 404 });
    }

    const body = await req.json();
    const { amount, paymentMode, bankRefNumber, upiId, remarks } = body;

    const payAmount = Number(amount);
    if (!payAmount || payAmount <= 0) {
      return NextResponse.json({ error: "Please enter a valid payment amount." }, { status: 400 });
    }

    let fee = student.fees[0];
    if (!fee) {
      const courseCode = student.course?.courseId?.toUpperCase() || "BTECH-CSE";
      const totalFee = student.course?.semesterFee || COURSE_DEFAULT_FEES[courseCode] || 45000;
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
      return NextResponse.json({ error: "Your fees for this semester are already fully paid!" }, { status: 400 });
    }

    const finalPayAmount = Math.min(payAmount, fee.pendingFee);
    const newPaidFee = fee.paidFee + finalPayAmount;
    const newPendingFee = Math.max(0, fee.totalFee - newPaidFee);
    const newStatus = newPendingFee === 0 ? "PAID" : "PARTIALLY_PAID";

    // Generate unique official Receipt & Transaction identifiers
    const randomHex = Math.random().toString(36).substring(2, 7).toUpperCase();
    const timestamp = Date.now().toString().slice(-4);
    const receiptNumber = `BVB/REC/2026/${timestamp}-${randomHex}`;
    const transactionId = `TXN_${paymentMode?.toUpperCase() || "UPI"}_${Date.now()}_${randomHex}`;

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
          paymentMode: paymentMode || "UPI",
          bankRefNumber: bankRefNumber || upiId || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
          status: "SUCCESS",
          remarks: remarks || `Online semester fee payment via ${paymentMode || "UPI"}`,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Payment processed successfully! Fee receipt generated.",
      receiptNumber: newPayment.receiptNumber,
      transactionId: newPayment.transactionId,
      payment: newPayment,
      fee: updatedFee,
    });
  } catch (err: any) {
    console.error("Student Fees POST API error:", err);
    return NextResponse.json({ error: "Payment processing failed. Please try again." }, { status: 500 });
  }
}
