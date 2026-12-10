import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  try {
    const studentsWithFees = await prisma.student.findMany({
      include: {
        course: true,
        department: true,
        fees: true,
        feePayments: {
          orderBy: { paidAt: "desc" },
        },
      },
      orderBy: { name: "asc" },
    });

    const allPayments = await prisma.feePayment.findMany({
      include: {
        student: {
          include: { course: true, department: true },
        },
      },
      orderBy: { paidAt: "desc" },
    });

    const courses = await prisma.course.findMany({
      include: {
        department: true,
        _count: {
          select: { students: true },
        },
      },
      orderBy: { courseName: "asc" },
    });

    const formattedCourses = courses.map((c) => ({
      id: c.id,
      courseId: c.courseId,
      courseName: c.courseName,
      department: c.department.name,
      duration: c.duration,
      semesterFee: c.semesterFee,
      studentsCount: c._count.students,
    }));

    // Compute stats
    let totalInvoiced = 0;
    let totalCollected = 0;
    let totalPending = 0;

    const formattedStudents = studentsWithFees.map((stu) => {
      const fee = stu.fees[0] || {
        totalFee: stu.course?.semesterFee || 45000,
        paidFee: 0,
        pendingFee: stu.course?.semesterFee || 45000,
        paymentStatus: "PENDING",
      };

      totalInvoiced += fee.totalFee;
      totalCollected += fee.paidFee;
      totalPending += fee.pendingFee;

      return {
        id: stu.id,
        studentId: stu.studentId,
        enrollmentNumber: stu.enrollmentNumber,
        name: stu.name,
        email: stu.email,
        courseId: stu.courseId,
        course: stu.course?.courseName,
        department: stu.department?.name,
        semester: stu.semester,
        totalFee: fee.totalFee,
        paidFee: fee.paidFee,
        pendingFee: fee.pendingFee,
        paymentStatus: fee.paymentStatus,
        paymentsCount: stu.feePayments.length,
        payments: stu.feePayments,
      };
    });

    return NextResponse.json({
      stats: {
        totalInvoiced,
        totalCollected,
        totalPending,
        totalTransactions: allPayments.length,
      },
      students: formattedStudents,
      courses: formattedCourses,
      recentPayments: allPayments,
    });
  } catch (err: any) {
    console.error("Admin Fees API error:", err);
    return NextResponse.json({ error: "Failed to load fee management data" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { error } = await requireSuperAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const { studentId, totalFee, paidFee, courseId, semesterFee, applyToAllStudents, bulkCourseId } = body;

    // Course fee structure update (e.g. Set B.Tech, B.Com, BBA Semester Fee)
    if (courseId && semesterFee !== undefined) {
      const updatedCourse = await prisma.course.update({
        where: { id: courseId },
        data: { semesterFee: Math.max(0, Number(semesterFee)) },
      });

      let updatedStudentsCount = 0;
      if (applyToAllStudents) {
        const courseStudents = await prisma.student.findMany({
          where: { courseId },
        });
        updatedStudentsCount = courseStudents.length;

        for (const stu of courseStudents) {
          const existing = await prisma.fee.findFirst({ where: { studentId: stu.id } });
          const newTotal = Math.max(0, Number(semesterFee));
          const paid = existing ? existing.paidFee : 0;
          const pending = Math.max(0, newTotal - paid);
          const paymentStatus = pending === 0 ? "PAID" : paid > 0 ? "PARTIALLY_PAID" : "PENDING";

          if (existing) {
            await prisma.fee.update({
              where: { id: existing.id },
              data: { totalFee: newTotal, pendingFee: pending, paymentStatus },
            });
          } else {
            await prisma.fee.create({
              data: { studentId: stu.id, totalFee: newTotal, paidFee: 0, pendingFee: pending, paymentStatus },
            });
          }
        }
      }

      return NextResponse.json({ success: true, course: updatedCourse, updatedStudentsCount });
    }

    // Bulk update for an entire course if bulkCourseId is provided
    if (bulkCourseId && totalFee !== undefined) {
      const courseStudents = await prisma.student.findMany({
        where: { courseId: bulkCourseId },
      });

      for (const stu of courseStudents) {
        const existing = await prisma.fee.findFirst({ where: { studentId: stu.id } });
        const newTotal = Math.max(0, Number(totalFee));
        const paid = existing ? existing.paidFee : 0;
        const pending = Math.max(0, newTotal - paid);
        const paymentStatus = pending === 0 ? "PAID" : paid > 0 ? "PARTIALLY_PAID" : "PENDING";

        if (existing) {
          await prisma.fee.update({
            where: { id: existing.id },
            data: { totalFee: newTotal, pendingFee: pending, paymentStatus },
          });
        } else {
          await prisma.fee.create({
            data: { studentId: stu.id, totalFee: newTotal, paidFee: 0, pendingFee: pending, paymentStatus },
          });
        }
      }

      return NextResponse.json({ success: true, updatedCount: courseStudents.length });
    }

    // Single student fee update
    if (!studentId || totalFee === undefined) {
      return NextResponse.json({ error: "studentId and totalFee are required" }, { status: 400 });
    }

    const newTotal = Math.max(0, Number(totalFee));
    const existing = await prisma.fee.findFirst({ where: { studentId } });
    const paid = paidFee !== undefined ? Math.max(0, Number(paidFee)) : existing ? existing.paidFee : 0;
    const pending = Math.max(0, newTotal - paid);
    const paymentStatus = pending === 0 ? "PAID" : paid > 0 ? "PARTIALLY_PAID" : "PENDING";

    let feeRecord;
    if (existing) {
      feeRecord = await prisma.fee.update({
        where: { id: existing.id },
        data: {
          totalFee: newTotal,
          paidFee: paid,
          pendingFee: pending,
          paymentStatus,
        },
      });
    } else {
      feeRecord = await prisma.fee.create({
        data: {
          studentId,
          totalFee: newTotal,
          paidFee: paid,
          pendingFee: pending,
          paymentStatus,
        },
      });
    }

    return NextResponse.json({ success: true, fee: feeRecord });
  } catch (err: any) {
    console.error("Admin fee update error:", err);
    return NextResponse.json({ error: "Failed to update fee" }, { status: 500 });
  }
}
