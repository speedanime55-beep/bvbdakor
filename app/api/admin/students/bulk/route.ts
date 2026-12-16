import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { ensureStudentCategoryColumn, normalizeStudentCategory } from "@/lib/studentCategories";

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error || !session) return error;

  try {
    await ensureStudentCategoryColumn();
    const { students } = await req.json();
    if (!Array.isArray(students)) {
      return NextResponse.json({ error: "Invalid data format. Expected an array of students." }, { status: 400 });
    }

    const results = [];
    const count = await prisma.student.count();
    let nextId = count + 1;

    for (const stu of students) {
      let status = "Success";
      let password = Math.random().toString(36).slice(-8);
      let studentId = `STU-${new Date().getFullYear()}-${String(nextId).padStart(4, "0")}`;
      let enrollmentNumber = stu.enrollmentNumber || `ENR${new Date().getFullYear()}${String(nextId).padStart(4, "0")}`;
      const category = normalizeStudentCategory(stu.category ?? stu.caste);

      try {
        // Check if email exists
        const existingUser = await prisma.user.findUnique({ where: { email: stu.email } });
        if (existingUser) {
          throw new Error("Email already exists");
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
          data: {
            name: stu.name,
            email: stu.email,
            passwordHash,
            role: "STUDENT",
          },
        });

        await prisma.student.create({
          data: {
            studentId,
            name: stu.name,
            email: stu.email,
            phone: stu.phone ? String(stu.phone) : null,
            departmentId: stu.departmentId,
            courseId: stu.courseId,
            semester: Number(stu.semester) || 1,
            year: Number(stu.year) || 1,
            enrollmentNumber,
            category,
            address: stu.address || null,
            userId: user.id,
          },
        });

        nextId++;
      } catch (err: any) {
        status = `Failed: ${err.message}`;
        password = "";
      }

      results.push({
        Name: stu.name,
        Email: stu.email,
        "Student ID": status === "Success" ? studentId : "",
        "Enrollment Number": status === "Success" ? enrollmentNumber : "",
        Category: category,
        Password: password,
        Status: status,
      });
    }

    return NextResponse.json({ success: true, results });
  } catch (err: any) {
    console.error("Bulk upload error:", err);
    return NextResponse.json({ error: "Failed to process bulk upload" }, { status: 500 });
  }
}
