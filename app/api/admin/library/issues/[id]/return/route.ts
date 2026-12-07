import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const issueId = params.id;
    const body = await req.json().catch(() => ({}));

    const issue = await prisma.bookIssue.findUnique({
      where: { id: issueId },
      include: { book: true },
    });

    if (!issue) {
      return NextResponse.json({ error: "Book loan record not found" }, { status: 404 });
    }

    if (issue.status === "RETURNED") {
      return NextResponse.json({ error: "Book has already been marked as returned." }, { status: 400 });
    }

    const returnDate = new Date();
    let fine = 0;

    if (returnDate > new Date(issue.dueDate)) {
      const diffDays = Math.ceil(
        (returnDate.getTime() - new Date(issue.dueDate).getTime()) / (1000 * 60 * 60 * 24)
      );
      fine = diffDays * 5; // ₹5/day
    }

    if (body.waiveFine) {
      fine = 0;
    } else if (body.fine !== undefined) {
      fine = Number(body.fine);
    }

    // Transaction to update issue and increment availableCopies
    const [updatedIssue] = await prisma.$transaction([
      prisma.bookIssue.update({
        where: { id: issueId },
        data: {
          status: "RETURNED",
          returnDate,
          fine,
        },
        include: {
          book: true,
          student: true,
          teacher: true,
        },
      }),
      prisma.book.update({
        where: { id: issue.bookId },
        data: {
          availableCopies: { increment: 1 },
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      issue: updatedIssue,
      message: `Book "${issue.book.title}" returned successfully.${fine > 0 ? ` Overdue fine recorded: ₹${fine}` : ""}`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to process book return" }, { status: 500 });
  }
}
