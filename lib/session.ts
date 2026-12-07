import { getSession } from "./auth";
import { NextResponse } from "next/server";

export async function requireAuth(roles?: ("SUPER_ADMIN" | "ADMIN" | "TEACHER" | "STUDENT")[]) {
  const session = await getSession();
  if (!session) {
    return { session: null, error: NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 }) };
  }

  // If specific roles are required, SUPER_ADMIN always has access to ADMIN roles
  if (roles && !roles.includes(session.role as any)) {
    // Exception: If they require ADMIN, we also let SUPER_ADMIN through
    if (roles.includes("ADMIN") && session.role === "SUPER_ADMIN") {
      return { session, error: null };
    }
    return {
      session: null,
      error: NextResponse.json(
        { error: "Forbidden: You do not have permissions for this resource." },
        { status: 403 }
      ),
    };
  }

  return { session, error: null };
}

export async function requireAdmin() {
  return requireAuth(["ADMIN", "SUPER_ADMIN"]);
}

export async function requireSuperAdmin() {
  return requireAuth(["SUPER_ADMIN"]);
}

export async function requireTeacher() {
  return requireAuth(["TEACHER"]);
}

export async function requireStudent() {
  return requireAuth(["STUDENT"]);
}
