import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { z } from "zod";

const bookUpdateSchema = z.object({
  isbn: z.string().min(3),
  title: z.string().min(2),
  author: z.string().min(2),
  publisher: z.string().optional(),
  category: z.string().min(2),
  edition: z.string().optional(),
  copies: z.number().int().min(1),
  shelfLocation: z.string().optional(),
  coverImage: z.string().optional(),
});

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = bookUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message }, { status: 400 });
    }

    const data = result.data;
    const existing = await prisma.book.findUnique({
      where: { id: params.id },
    });

    if (!existing) {
      return NextResponse.json({ error: "Book not found" }, { status: 404 });
    }

    // Recalculate available copies based on new total copies
    const issuedCount = existing.copies - existing.availableCopies;
    const newAvailable = Math.max(0, data.copies - issuedCount);

    const updated = await prisma.book.update({
      where: { id: params.id },
      data: {
        isbn: data.isbn,
        title: data.title,
        author: data.author,
        publisher: data.publisher,
        category: data.category,
        edition: data.edition,
        copies: data.copies,
        availableCopies: newAvailable,
        shelfLocation: data.shelfLocation,
        coverImage: data.coverImage,
      },
    });

    return NextResponse.json({ success: true, book: updated });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to update book" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await prisma.book.delete({
      where: { id: params.id },
    });
    return NextResponse.json({ success: true, message: "Book removed from library catalog" });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to delete book" }, { status: 500 });
  }
}
