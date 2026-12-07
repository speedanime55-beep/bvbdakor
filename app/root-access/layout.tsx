import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function RootAccessLayout({ children }: { children: React.ReactNode }) {
  // We can't strictly enforce requireSuperAdmin here because /root-access login page also shares this layout if we don't separate them.
  // Actually, /root-access is login. /root-access/dashboard is protected.
  return <>{children}</>;
}
