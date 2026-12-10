import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DeveloperLandingEditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    redirect("/devloper");
  }
  return <>{children}</>;
}
