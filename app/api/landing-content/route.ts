import { NextResponse } from "next/server";
import { getLandingContent } from "@/lib/landingContent";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const content = await getLandingContent();
    return NextResponse.json(
      { success: true, content },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err: any) {
    console.error("Public landing content fetch error:", err);
    return NextResponse.json({ error: "Failed to load landing page content" }, { status: 500 });
  }
}
