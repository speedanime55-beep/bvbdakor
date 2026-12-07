import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const posts = await prisma.socialPost.findMany({
      where: { status: "ACTIVE" },
      include: {
        author: {
          select: { name: true, profileImage: true, studentProfile: { select: { department: true } } }
        },
        _count: {
          select: { likes: true, comments: true }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ success: true, posts });
  } catch (err: any) {
    console.error("Social Fetch Error:", err);
    return NextResponse.json({ error: "Failed to fetch social posts" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const { content, type } = await req.json();

    if (!content || content.trim().length === 0) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    const post = await prisma.socialPost.create({
      data: {
        content: content.trim(),
        type: type || "GENERAL",
        authorId: session.userId,
      },
      include: {
        author: {
          select: { name: true, profileImage: true, studentProfile: { select: { department: true } } }
        },
        _count: {
          select: { likes: true, comments: true }
        }
      }
    });

    return NextResponse.json({ success: true, post });
  } catch (err: any) {
    console.error("Social Post Error:", err);
    return NextResponse.json({ error: "Failed to create social post" }, { status: 500 });
  }
}
