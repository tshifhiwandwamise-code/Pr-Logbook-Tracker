import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  // Updated product name per B.L.A.S.T session 2026-06-01
  title: "NPC ProFile — Professional Registration Portfolio",
  description:
    "NPC ProFile helps candidate engineers, construction managers, and project managers capture monthly experience, attach evidence, map competencies, and build structured professional records aligned to ECSA PrEng, SACPCMP PrCM, and PrCPM pathways.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://rsms.me/" />
        <link rel="stylesheet" href="https://rsms.me/inter/inter.css" />
      </head>
      <body className="min-h-screen bg-background text-text-primary antialiased">
        <a className="skip-to-content" href="#main">
          Skip to content
        </a>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
