import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DeveloperDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session || session.role !== "SUPER_ADMIN") {
    redirect("/developer");
  }

  return <>{children}</>;
}
