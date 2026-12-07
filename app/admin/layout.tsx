import React from "react";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { headers } from "next/headers";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  const headerList = await headers();
  const pathname = headerList.get("x-pathname") || "";

  const isLoginPage = pathname === "/admin/login";

  if (!session && !isLoginPage) {
    redirect("/admin/login");
  }

  if (session && session.role !== "ADMIN" && session.role !== "SUPER_ADMIN" && !isLoginPage) {
    if (session.role === "TEACHER") redirect("/teacher/dashboard");
    if (session.role === "STUDENT") redirect("/student/dashboard");
    redirect("/login");
  }

  if (isLoginPage) {
    // If it's the login page, just render the children without the sidebar
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Sidebar role="ADMIN" user={session!} />
      <div className="lg:pl-64 flex-1 flex flex-col min-w-0 transition-all duration-300 pt-14 lg:pt-0">
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
