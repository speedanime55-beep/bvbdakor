import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { ensureStudentCategoryColumn, normalizeStudentCategory } from "@/lib/studentCategories";

export async function GET(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error || !session) return error;

  const isSuperAdmin = session.role === "SUPER_ADMIN";
  const url = new URL(req.url);
  const type = url.searchParams.get("type") || "all";
  const format = url.searchParams.get("format") || "json";

  try {
    if (type === "students") {
      await ensureStudentCategoryColumn();
      const students = await prisma.student.findMany({
        include: {
          course: true,
          department: true,
          ...(isSuperAdmin ? { fees: true } : {}),
        },
        orderBy: { name: "asc" },
      });

      if (format === "csv") {
        const header = isSuperAdmin
          ? "Enrollment Number,Name,Email,Category,Course,Semester,Total Fee,Paid Fee,Pending Due,Payment Status\n"
          : "Enrollment Number,Name,Email,Category,Course,Semester\n";
        const rows = students
          .map((s: any) => {
            const cat = normalizeStudentCategory(s.category);
            if (!isSuperAdmin) {
              return `"${s.enrollmentNumber}","${s.name}","${s.email}","${cat}","${s.course?.courseName || ""}","${s.semester}"`;
            }
            const fee = s.fees?.[0] || { totalFee: 45000, paidFee: 0, pendingFee: 45000, paymentStatus: "PENDING" };
            return `"${s.enrollmentNumber}","${s.name}","${s.email}","${cat}","${s.course?.courseName || ""}","${s.semester}","${fee.totalFee}","${fee.paidFee}","${fee.pendingFee}","${fee.paymentStatus}"`;
          })
          .join("\n");

        return new NextResponse(header + rows, {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="bvb_students_report.csv"',
          },
        });
      }

      return NextResponse.json({ success: true, count: students.length, students });
    }

    if (type === "fees") {
      if (!isSuperAdmin) {
        return NextResponse.json({ error: "Forbidden: Fee reports are restricted to Devloper access." }, { status: 403 });
      }
      const payments = await prisma.feePayment.findMany({
        include: { student: { include: { course: true } } },
        orderBy: { paidAt: "desc" },
      });

      if (format === "csv") {
        const header = "Receipt Number,Transaction ID,Student Name,Enrollment Number,Course,Amount,Semester,Payment Mode,Date\n";
        const rows = payments
          .map(
            (p) =>
              `"${p.receiptNumber}","${p.transactionId}","${p.student.name}","${p.student.enrollmentNumber}","${p.student.course?.courseName || ""}","${p.amount}","${p.semester}","${p.paymentMode}","${p.paidAt.toISOString()}"`
          )
          .join("\n");

        return new NextResponse(header + rows, {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="bvb_fee_collections_report.csv"',
          },
        });
      }

      return NextResponse.json({ success: true, count: payments.length, payments });
    }

    // Default overview report
    const [totalStudents, totalTeachers, totalCourses, feeStats] = await Promise.all([
      prisma.student.count(),
      prisma.teacher.count(),
      prisma.course.count(),
      isSuperAdmin
        ? prisma.fee.aggregate({
            _sum: { totalFee: true, paidFee: true, pendingFee: true },
          })
        : Promise.resolve(null),
    ]);

    return NextResponse.json({
      success: true,
      summary: {
        totalStudents,
        totalTeachers,
        totalCourses,
        ...(isSuperAdmin && feeStats
          ? {
              totalInvoiced: feeStats._sum.totalFee || 0,
              totalCollected: feeStats._sum.paidFee || 0,
              totalPending: feeStats._sum.pendingFee || 0,
            }
          : {}),
      },
    });
  } catch (err: any) {
    console.error("Reports API error:", err);
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}
