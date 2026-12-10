import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function StudentFeesLayout() {
  const session = await getSession();

  if (!session) {
    redirect("/student/login");
  }

  if (session.role === "SUPER_ADMIN") {
    redirect("/admin/fees");
  }
  if (session.role === "ADMIN") {
    redirect("/admin/dashboard");
  }
  if (session.role === "TEACHER") {
    redirect("/teacher/dashboard");
  }

  redirect("/student/dashboard");
}
