import React from "react";
import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  themeColor: "#070B14",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  title: "EXO BRAIN — Admin CRM | Exo Advance LLC",
  description: "Exo Advance LLC internal CRM, Quotes, Invoices & Local Radar.",
  manifest: "/admin/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "EXO BRAIN",
  },
  icons: {
    icon: [
      { url: "/admin/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/admin/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/admin/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
