import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "गाँव की शाम — Village Folk Radio",
  description:
    "गाँव की शाम, कहानियों के नाम। A nostalgic Indian village evening radio with folk music, chai, charpai and stories.",
  keywords: [
    "Indian folk radio",
    "village music",
    "gaon ki shaam",
    "गाँव की शाम",
    "desi radio",
    "nostalgic India",
    "folk songs",
    "lo-fi Indian",
  ],
  openGraph: {
    title: "गाँव की शाम — Village Folk Radio",
    description:
      "गाँव की शाम, कहानियों के नाम। A nostalgic Indian village evening radio experience.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "गाँव की शाम",
    description: "गाँव की शाम, कहानियों के नाम।",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1a140a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="hi">
      <head>
        {/* Google Fonts — Yatra One (Hindi) + Playfair Display + Inter */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Yatra+One&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
