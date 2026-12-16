import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword, createSessionToken, setSessionCookie, SessionPayload } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";
import {
  getClientIp,
  checkLoginRateLimit,
  recordFailedLoginAttempt,
  clearFailedLoginAttempts,
} from "@/lib/rateLimit";
import { ensureStudentCategoryColumn } from "@/lib/studentCategories";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const body = await req.json();
    const rawIdentifier = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    // Enforce rate limit across all portals (Admin, Teacher, Student, Devloper)
    const rateCheck = await checkLoginRateLimit(rawIdentifier, ip);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: rateCheck.message,
          retryAfterSeconds: rateCheck.retryAfterSeconds,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateCheck.retryAfterSeconds),
          },
        }
      );
    }

    const result = loginSchema.safeParse(body);

    if (!result.success) {
      await recordFailedLoginAttempt(rawIdentifier || "invalid-payload", ip, String(body?.role || "UNKNOWN"), "VALIDATION_ERROR");
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid credentials." },
        { status: 400 }
      );
    }

    const { email, password, role, rememberMe } = result.data;
    const normalizedEmail = email.trim().toLowerCase();
    await ensureStudentCategoryColumn();

    // Search user by email or by associated studentId/teacherId
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: normalizedEmail },
          { studentProfile: { studentId: email } },
          { studentProfile: { enrollmentNumber: email } },
          { teacherProfile: { teacherId: email } },
        ],
      },
      include: {
        studentProfile: {
          include: {
            department: true,
            course: true,
          },
        },
        teacherProfile: {
          include: {
            department: true,
          },
        },
      },
    });

    if (!user) {
      await recordFailedLoginAttempt(normalizedEmail, ip, role, "ACCOUNT_NOT_FOUND");
      return NextResponse.json(
        { error: "Account not found. Please check your credentials." },
        { status: 401 }
      );
    }

    const isSuperOrDev =
      user.role === "SUPER_ADMIN" &&
      (role === "SUPER_ADMIN" || role === "DEVELOPER" || role === "ADMIN");

    if (user.role !== role && !isSuperOrDev) {
      await recordFailedLoginAttempt(normalizedEmail, ip, role, "ROLE_MISMATCH", user.id);
      return NextResponse.json(
        { error: `This account is not authorized for ${role} portal. Please login via the correct portal.` },
        { status: 403 }
      );
    }

    const isMatch = await verifyPassword(password, user.passwordHash);
    if (!isMatch) {
      await recordFailedLoginAttempt(normalizedEmail, ip, role, "WRONG_PASSWORD", user.id);
      return NextResponse.json(
        { error: "Incorrect password. Please try again." },
        { status: 401 }
      );
    }

    await clearFailedLoginAttempts(normalizedEmail, ip, user.id, role);

    const payload: SessionPayload = {
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role as "SUPER_ADMIN" | "ADMIN" | "TEACHER" | "STUDENT",
      profileId: user.studentProfile?.id || user.teacherProfile?.id,
      departmentId: user.studentProfile?.departmentId || user.teacherProfile?.departmentId,
      departmentName: user.studentProfile?.department?.name || user.teacherProfile?.department?.name,
      courseId: user.studentProfile?.courseId,
      semester: user.studentProfile?.semester,
    };

    const token = await createSessionToken(payload, rememberMe);
    const cookieConfig = setSessionCookie(token, rememberMe);

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

    response.cookies.set(cookieConfig.name, cookieConfig.value, {
      httpOnly: cookieConfig.httpOnly,
      secure: cookieConfig.secure,
      sameSite: cookieConfig.sameSite,
      path: cookieConfig.path,
      maxAge: cookieConfig.maxAge,
    });

    return response;
  } catch (error: any) {
    console.error("Login API Error:", error);
    return NextResponse.json(
      { error: "Internal server error. Please try again." },
      { status: 500 }
    );
  }
}

// Force recompile