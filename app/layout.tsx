import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";

export const metadata: Metadata = {
  title: {
    default: "Bharatiy Vidhya Bhavan Dakor | Official College Portal",
    template: "%s | BVB Dakor",
  },
  description:
    "Official Campus ERP & Management Portal for Bharatiy Vidhya Bhavan Dakor, Gujarat. NAAC A+ Accredited. Empowering Students, Building Futures.",
  keywords: [
    "BVB Dakor", "Bharatiy Vidhya Bhavan", "College Dakor", "BVB Gujarat",
    "NAAC A+ College", "Engineering College Gujarat", "GTU Affiliated College",
    "College ERP Portal", "Student Portal", "Campus Management System",
  ],
  authors: [{ name: "Bharatiy Vidhya Bhavan Dakor", url: "https://bvb-dakor.ac.in" }],
  creator: "BVB Dakor",
  publisher: "Bharatiy Vidhya Bhavan Dakor",
  metadataBase: new URL("https://bvb-dakor.ac.in"),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://bvb-dakor.ac.in",
    siteName: "Bharatiy Vidhya Bhavan Dakor",
    title: "Bharatiy Vidhya Bhavan Dakor | Official College Portal",
    description:
      "NAAC A+ Accredited institution offering Engineering, Computing, Commerce & Science programmes. Official Campus ERP Portal.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Bharatiy Vidhya Bhavan Dakor Campus",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bharatiy Vidhya Bhavan Dakor | Official College Portal",
    description: "NAAC A+ Accredited College. Official Campus ERP & Student Portal.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: {
    icon: [
      { url: "/favicon.png?v=2", type: "image/png" },
      { url: "/favicon.ico?v=2", sizes: "any" },
    ],
    shortcut: "/favicon.ico?v=2",
    apple: "/apple-touch-icon.png?v=2",
  },
  manifest: "/site.webmanifest",
  other: {
    "google-adsense-account": "ca-pub-3325009351681919",
  },
};

import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { AnalyticsConsent } from "@/components/analytics/AnalyticsConsent";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Merriweather:ital,wght@0,400;0,700;1,300&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 antialiased selection:bg-amber-500 selection:text-white">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <ToastProvider>
            {children}
            <AnalyticsConsent />
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
