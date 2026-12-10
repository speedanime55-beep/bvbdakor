import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/session";

export async function POST() {
  const { session, error } = await requireSuperAdmin();
  if (error || !session) return error!;

  return NextResponse.json(
    {
      error: "Automated payment verification is unavailable. Fee status and semester were not changed; please contact administration.",
    },
    { status: 503 }
  );
}
