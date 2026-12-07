import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { z } from "zod";

const issueSchema = z.object({
  bookId: z.string().min(1, "Book selection is required"),
  borrowerType: z.enum(["STUDENT", "TEACHER"]),
  borrowerId: z.string().min(1, "Borrower ID is required"),
  dueDate: z.string().min(1, "Due date is required"),
});

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const whereClause: any = {};
    if (status && status !== "ALL") {
      whereClause.status = status;
    }

    const issues = await prisma.bookIssue.findMany({
      where: whereClause,
      include: {
        book: true,
        student: { include: { course: true, department: true } },
        teacher: { include: { department: true } },
      },
      orderBy: { issueDate: "desc" },
    });

    // Auto-compute overdue status and fine for display
    const now = new Date();
    const processedIssues = issues.map((issue) => {
      let isOverdue = false;
      let fineAmount = issue.fine;

      if (issue.status === "ISSUED" && new Date(issue.dueDate) < now) {
        isOverdue = true;
        const diffDays = Math.ceil(
          (now.getTime() - new Date(issue.dueDate).getTime()) / (1000 * 60 * 60 * 24)
        );
        fineAmount = diffDays * 5; // ₹5 per day
      }

      return {
        ...issue,
        isOverdue,
        computedFine: fineAmount,
      };
    });

    return NextResponse.json({ issues: processedIssues });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch book loan logs" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = issueSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid issue request" },
        { status: 400 }
      );
    }

    const { bookId, borrowerType, borrowerId, dueDate } = result.data;

    // Check book availability
    const book = await prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      return NextResponse.json({ error: "Book not found in library" }, { status: 404 });
    }

    if (book.availableCopies <= 0) {
      return NextResponse.json(
        { error: "No physical copies currently available on shelf." },
        { status: 400 }
      );
    }

    let borrowerName = "Unknown Borrower";
    let studentId: string | null = null;
    let teacherId: string | null = null;

    if (borrowerType === "STUDENT") {
      const student = await prisma.student.findUnique({
        where: { id: borrowerId },
      });
      if (!student) {
        return NextResponse.json({ error: "Student not found" }, { status: 404 });
      }
      borrowerName = `${student.name} (${student.studentId})`;
      studentId = student.id;
    } else {
      const teacher = await prisma.teacher.findUnique({
        where: { id: borrowerId },
      });
      if (!teacher) {
        return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
      }
      borrowerName = `${teacher.name} (${teacher.teacherId})`;
      teacherId = teacher.id;
    }

    // Create loan and decrement available copies in transaction
    const [issue] = await prisma.$transaction([
      prisma.bookIssue.create({
        data: {
          bookId,
          borrowerType,
          borrowerName,
          studentId,
          teacherId,
          issueDate: new Date(),
          dueDate: new Date(dueDate),
          status: "ISSUED",
        },
        include: {
          book: true,
          student: true,
          teacher: true,
        },
      }),
      prisma.book.update({
        where: { id: bookId },
        data: {
          availableCopies: { decrement: 1 },
        },
      }),
    ]);

    return NextResponse.json(
      { success: true, issue, message: `Book issued to ${borrowerName}` },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to issue book" }, { status: 500 });
  }
}
