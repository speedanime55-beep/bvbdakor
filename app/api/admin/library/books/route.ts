import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { z } from "zod";

const bookSchema = z.object({
  isbn: z.string().min(3, "ISBN is required"),
  title: z.string().min(2, "Book title is required"),
  author: z.string().min(2, "Author name is required"),
  publisher: z.string().optional(),
  category: z.string().min(2, "Category is required"),
  edition: z.string().optional(),
  copies: z.number().int().min(1, "At least 1 copy is required"),
  shelfLocation: z.string().optional(),
  coverImage: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const query = searchParams.get("q");

    const whereClause: any = {};
    if (category && category !== "ALL") {
      whereClause.category = category;
    }
    if (query) {
      whereClause.OR = [
        { title: { contains: query } },
        { author: { contains: query } },
        { isbn: { contains: query } },
      ];
    }

    const books = await prisma.book.findMany({
      where: whereClause,
      include: {
        _count: {
          select: { issues: true },
        },
      },
      orderBy: { title: "asc" },
    });

    return NextResponse.json({ books });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch library books" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = bookSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid book data" },
        { status: 400 }
      );
    }

    const data = result.data;
    const existing = await prisma.book.findUnique({
      where: { isbn: data.isbn },
    });

    if (existing) {
      return NextResponse.json(
        { error: "A book with this ISBN already exists in the catalog." },
        { status: 409 }
      );
    }

    const book = await prisma.book.create({
      data: {
        isbn: data.isbn,
        title: data.title,
        author: data.author,
        publisher: data.publisher || null,
        category: data.category,
        edition: data.edition || null,
        copies: data.copies,
        availableCopies: data.copies,
        shelfLocation: data.shelfLocation || "General Stack",
        coverImage:
          data.coverImage ||
          "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300&auto=format&fit=crop&q=80",
      },
    });

    return NextResponse.json({ success: true, book }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to register new book" }, { status: 500 });
  }
}
