import React from "react";
import { getLandingContent } from "@/lib/landingContent";
import { LandingPageClient } from "@/components/landing/LandingPageClient";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const content = await getLandingContent();
  return <LandingPageClient initialContent={content} />;
}
