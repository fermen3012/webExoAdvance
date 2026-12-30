import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AntigravityBackground } from "@/components/ui/antigravity-background";
import { PageTransition } from "@/components/layout/page-transition";
import { WhatsAppFloat } from "@/components/ui/whatsapp-float";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0A0F1A",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  title: {
    default: "Exo Advance LLC | OrderPoint, Digital Menus, ExoKronos, Landing Pages & Florida LLCs",
    template: "%s | Exo Advance LLC",
  },
  description:
    "Grow your business in Florida with Exo Advance LLC: OrderPoint self-service restaurant kiosks & waitstaff ordering tool, dynamic TV digital menu boards, ExoKronos employee time tracking, high-converting landing pages, and Florida LLC formation.",
  keywords: [
    "Exo Advance LLC",
    "OrderPoint Restaurant Kiosk",
    "Waitstaff Ordering App",
    "Dynamic Digital Menu Boards",
    "ExoKronos Employee Time Tracking",
    "Landing Page Design Florida",
    "Florida LLC Formation",
    "Tampa Bay Business Solutions",
  ],
  metadataBase: new URL("https://www.exoadvancellc.com"),
  authors: [{ name: "Exo Advance LLC" }],
  creator: "Exo Advance LLC",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.exoadvancellc.com",
    title: "Exo Advance LLC | Smart Tools & Launch Services for Growing Businesses",
    description:
      "OrderPoint restaurant kiosk & waitstaff tool, Dynamic Digital Menu Boards, ExoKronos time tracking, High-Converting Landing Pages, and Florida LLC Formation.",
    siteName: "Exo Advance LLC",
  },
  twitter: {
    card: "summary_large_image",
    title: "Exo Advance LLC | Smart Tools & Launch Services for Growing Businesses",
    description:
      "OrderPoint restaurant kiosk & waitstaff tool, Dynamic Digital Menu Boards, ExoKronos time tracking, High-Converting Landing Pages, and Florida LLC Formation.",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "9177N1HTVAfHP_kcBQXQkneD1sl657wD7mKZEe3QQZ4",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "LocalBusiness", "ProfessionalService"],
      "@id": "https://www.exoadvancellc.com/#organization",
      "name": "Exo Advance LLC",
      "url": "https://www.exoadvancellc.com",
      "logo": "https://www.exoadvancellc.com/logo.png",
      "telephone": "+1-727-307-2089",
      "email": "contact@exoadvancellc.com",
      "priceRange": "$$",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Tampa Bay",
        "addressRegion": "FL",
        "addressCountry": "US"
      },
      "areaServed": [
        { "@type": "City", "name": "Tampa, FL" },
        { "@type": "City", "name": "New Port Richey, FL" },
        { "@type": "City", "name": "Clearwater, FL" },
        { "@type": "City", "name": "St. Petersburg, FL" },
        { "@type": "City", "name": "Orlando, FL" },
        { "@type": "State", "name": "Florida" }
      ],
      "description":
        "Florida technology and business launch company offering OrderPoint self-service restaurant kiosks & waitstaff ordering tools (works with Toast & Clover API), dynamic digital TV menu boards, ExoKronos employee time tracking, high-converting landing pages, and Florida LLC formation.",
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "Sales & WhatsApp",
        "telephone": "+1-727-307-2089",
        "email": "contact@exoadvancellc.com",
        "availableLanguage": ["English", "Spanish"]
      }
    },
    {
      "@type": "WebSite",
      "@id": "https://www.exoadvancellc.com/#website",
      "url": "https://www.exoadvancellc.com",
      "name": "Exo Advance LLC",
      "publisher": { "@id": "https://www.exoadvancellc.com/#organization" },
      "inLanguage": ["en-US", "es-US"]
    }
  ]
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full dark`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#0A0F1A] text-white font-sans antialiased selection:bg-[#00E5FF] selection:text-black relative">
        <AntigravityBackground />
        <Navbar />
        <main className="flex-grow relative z-10">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
