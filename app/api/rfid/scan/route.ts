import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getRfidScannerSecret, processRfidTap } from "@/lib/rfidHelpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const host = req.headers.get("host") || "localhost:3000";
  const protocol = req.headers.get("x-forwarded-proto") || "http";
  return NextResponse.json({
    status: "active",
    system: "BVB Dakor IoT Smart RFID Attendance Scanner API",
    scanEndpoint: `${protocol}://${host}/api/rfid/scan`,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-rfid-secret": "<YOUR_RFID_SCANNER_SECRET>",
    },
    samplePayload: {
      cardUid: "E2 80 6F 1A",
      deviceName: "NodeMCU-Class-01",
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const headerSecret = req.headers.get("x-rfid-secret");
    const querySecret = new URL(req.url).searchParams.get("key");
    const bodySecret = typeof body?.secret === "string" ? body.secret : null;
    const expectedSecret = getRfidScannerSecret();

    const providedSecret = headerSecret || querySecret || bodySecret;
    let authorized = providedSecret === expectedSecret;

    if (!authorized) {
      const session = await getSession();
      if (
        session &&
        (session.role === "ADMIN" ||
          session.role === "SUPER_ADMIN" ||
          session.role === "TEACHER")
      ) {
        authorized = true;
      }
    }

    if (!authorized) {
      return NextResponse.json(
        {
          ok: false,
          status: "UNAUTHORIZED",
          line1: "Auth Failed!",
          line2: "Check API Key",
          beepCount: 3,
          error: "Invalid RFID scanner secret",
        },
        { status: 401 }
      );
    }

    const rawCardUid = String(body?.cardUid || body?.uid || "");
    const deviceName = String(body?.deviceName || "NodeMCU-RC522").slice(0, 60);

    const outcome = await processRfidTap(rawCardUid, deviceName);
    return NextResponse.json(outcome, { status: outcome.httpStatus });
  } catch (err: any) {
    console.error("RFID scan endpoint error:", err);
    return NextResponse.json(
      {
        ok: false,
        status: "SERVER_ERROR",
        line1: "Server Error!",
        line2: "Try Again Later",
        beepCount: 3,
        error: err?.message || "Failed to process RFID scan",
      },
      { status: 500 }
    );
  }
}
