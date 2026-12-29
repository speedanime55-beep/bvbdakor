import { cert, getApps, initializeApp, ServiceAccount } from "firebase-admin/app";
import { getMessaging, Messaging } from "firebase-admin/messaging";
import { prisma } from "@/lib/db";
import { ensureRuntimeSchema } from "@/lib/ensureSchema";

const ANDROID_CHANNEL_ID = "bvb_campus_alerts";

function loadServiceAccount(): ServiceAccount | null {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (rawJson) {
    try {
      const cleaned =
        (rawJson.startsWith("'") && rawJson.endsWith("'")) ||
        (rawJson.startsWith('"') && rawJson.endsWith('"'))
          ? rawJson.slice(1, -1)
          : rawJson;

      const parsed = JSON.parse(
        cleaned.startsWith("{")
          ? cleaned
          : Buffer.from(cleaned, "base64").toString("utf8")
      );
      if (parsed?.project_id && parsed?.client_email && parsed?.private_key) {
        return {
          projectId: parsed.project_id,
          clientEmail: parsed.client_email,
          privateKey: String(parsed.private_key).replace(/\\n/g, "\n"),
        };
      }
    } catch (err) {
      console.warn("Invalid FIREBASE_SERVICE_ACCOUNT_JSON:", err);
    }
  }

  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();
  if (projectId && clientEmail && privateKey) {
    return {
      projectId,
      clientEmail,
      privateKey: privateKey.replace(/\\n/g, "\n"),
    };
  }

  return null;
}

function getFirebaseMessaging(): Messaging | null {
  if (getApps().length > 0) {
    return getMessaging();
  }

  const serviceAccount = loadServiceAccount();
  if (!serviceAccount) {
    return null;
  }

  initializeApp({
    credential: cert(serviceAccount),
  });
  return getMessaging();
}

export interface PushTargetOptions {
  title: string;
  body: string;
  type: "notice" | "event";
  departmentId?: string | null;
  courseId?: string | null;
  semester?: number | null;
  targetRoles?: ("STUDENT" | "TEACHER")[];
}

/**
 * Sends high-priority FCM push notifications to matching registered Android devices
 * and automatically prunes invalid/unregistered device tokens.
 */
export async function sendPushToTarget(
  opts: PushTargetOptions
): Promise<{ sent: number; failed: number; skipped?: boolean }> {
  const messaging = getFirebaseMessaging();
  if (!messaging) {
    return { sent: 0, failed: 0, skipped: true };
  }

  await ensureRuntimeSchema();

  const roles = opts.targetRoles?.length ? opts.targetRoles : ["STUDENT", "TEACHER"];
  const where: Record<string, any> = {
    role: { in: roles },
  };

  if (opts.courseId && opts.semester) {
    where.courseId = opts.courseId;
    where.semester = opts.semester;
  } else if (opts.departmentId) {
    where.departmentId = opts.departmentId;
  }

  const rows = await prisma.deviceToken.findMany({
    where,
    select: { token: true },
  });

  const tokens = Array.from(new Set(rows.map((r) => r.token).filter(Boolean)));
  if (tokens.length === 0) {
    return { sent: 0, failed: 0 };
  }

  const cleanTitle = opts.title.replace(/\s+/g, " ").trim().slice(0, 120);
  const cleanBody = opts.body.replace(/\s+/g, " ").trim().slice(0, 240);

  let sent = 0;
  let failed = 0;
  const staleTokens: string[] = [];

  // FCM allows up to 500 tokens per multicast request
  for (let i = 0; i < tokens.length; i += 500) {
    const chunk = tokens.slice(i, i + 500);
    const response = await messaging.sendEachForMulticast({
      tokens: chunk,
      notification: {
        title: cleanTitle,
        body: cleanBody,
      },
      data: {
        type: opts.type,
        title: cleanTitle,
        body: cleanBody,
        open_target: opts.type === "event" ? "events" : "notices",
      },
      android: {
        priority: "high",
        notification: {
          channelId: ANDROID_CHANNEL_ID,
          sound: "default",
        },
      },
    });

    sent += response.successCount;
    failed += response.failureCount;

    response.responses.forEach((resp, idx) => {
      const code = resp.error?.code;
      if (
        code === "messaging/registration-token-not-registered" ||
        code === "messaging/invalid-registration-token"
      ) {
        staleTokens.push(chunk[idx]);
      }
    });
  }

  if (staleTokens.length > 0) {
    await prisma.deviceToken
      .deleteMany({
        where: { token: { in: staleTokens } },
      })
      .catch(() => {});
  }

  return { sent, failed };
}
