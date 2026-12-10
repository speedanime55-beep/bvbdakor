import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminFeesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "SUPER_ADMIN") {
    if (session.role === "ADMIN") redirect("/admin/dashboard");
    if (session.role === "TEACHER") redirect("/teacher/dashboard");
    if (session.role === "STUDENT") redirect("/student/dashboard");
    redirect("/login");
  }

  return <>{children}</>;
}
