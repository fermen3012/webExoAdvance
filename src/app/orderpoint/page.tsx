import React from "react";
import type { Metadata } from "next";
import {
  Tablet,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  PhoneCall,
  MapPin,
  HelpCircle,
  Layers,
  Zap,
  Plug,
  ClipboardList,
} from "lucide-react";
import { ContactForm } from "@/components/sections/contact-form";
import { OrderpointCalculator } from "@/components/sections/orderpoint-calculator";
import { OrderpointComparison } from "@/components/sections/orderpoint-comparison";
import { OrderpointPricing } from "@/components/sections/orderpoint-pricing";

export const metadata: Metadata = {
  title: "OrderPoint | Self-Service Kiosk, Kitchen Routing & Restaurant Control Tool",
  description:
    "OrderPoint is a restaurant operations tool—not a POS. Self-service kiosks, waitstaff mobile ordering, direct kitchen routing (KDS), and API integration with Toast & Clover in Florida.",
  keywords: [
    "OrderPoint",
    "Restaurant self-service kiosk Florida",
    "Waitstaff mobile ordering tool",
    "Toast API kiosk integration",
    "Clover API kiosk integration",
    "Kitchen Display System KDS",
    "Restaurant operations control tool",
    "Exo Advance restaurant technology",
  ],
  alternates: {
    canonical: "https://www.exoadvancellc.com/orderpoint",
  },
  openGraph: {
    title: "OrderPoint | Self-Service Kiosk & Kitchen Control Tool (Toast & Clover API)",
    description:
      "Boost average order value by +22% and route dishes straight to your kitchen. Works alongside Toast or Clover via API—not a POS or payment processor.",
    url: "https://www.exoadvancellc.com/orderpoint",
    type: "website",
  },
};

const faqs = [
  {
    q: "Is OrderPoint a Point of Sale (POS) or payment processor?",
    a: "No. OrderPoint is NOT a POS and does not process credit cards or billing. It is an operational control and ordering tool built to take customer kiosk orders, empower waitstaff on mobile devices, send dishes straight to the kitchen, and keep full control of your daily service flow.",
  },
  {
    q: "Can OrderPoint work with my current Toast or Clover POS?",
    a: "Yes. OrderPoint connects via API with Toast and Clover (and can also run standalone alongside any existing cashier). You keep your current POS and payment processor untouched while adding self-service kiosks and faster kitchen routing.",
  },
  {
    q: "Are there long-term 2- or 3-year contracts?",
    a: "Zero lock-in contracts. Service is month-to-month ($99 USD/month) and you can cancel anytime with no penalties.",
  },
  {
    q: "What happens if the restaurant internet drops?",
    a: "OrderPoint uses a resilient architecture with local queue fallback so waitstaff and kiosks keep capturing orders and automatically sync as soon as connectivity returns.",
  },
  {
    q: "How does the 10-minute live demo in Florida work?",
    a: "If your restaurant is in Tampa Bay, New Port Richey, Clearwater, St. Petersburg, or Central Florida, our founder Fernando Mendoza brings the physical 11-inch kiosk to your location so you can test live kitchen ordering in 10 minutes without interrupting service.",
  },
  {
    q: "Can my waitstaff use their own phones or tablets?",
    a: "Yes. OrderPoint supports BYOD (Bring Your Own Device). Any iPhone or Android phone works as a handheld waitstaff ordering device with zero extra hardware cost.",
  },
];

export default function OrderpointPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "name": "OrderPoint Restaurant Kiosk & Kitchen Control Tool",
        "operatingSystem": "Android, iOS, Web",
        "applicationCategory": "BusinessApplication",
        "offers": {
          "@type": "Offer",
          "price": "99.00",
          "priceCurrency": "USD",
          "priceSpecification": {
            "@type": "UnitPriceSpecification",
            "price": "99.00",
            "priceCurrency": "USD",
            "unitText": "MONTH",
          },
        },
        "description":
          "Restaurant operations control tool, self-service kiosk, waitstaff mobile ordering, and direct kitchen routing with Toast & Clover API support. Not a POS.",
      },
      {
        "@type": "LocalBusiness",
        "name": "Exo Advance LLC - OrderPoint Division",
        "telephone": "+1-727-307-2089",
        "email": "contact@exoadvancellc.com",
        "url": "https://www.exoadvancellc.com/orderpoint",
        "areaServed": {
          "@type": "State",
          "name": "Florida",
        },
        "address": {
          "@type": "PostalAddress",
          "addressRegion": "FL",
          "addressCountry": "US",
        },
      },
      {
        "@type": "FAQPage",
        "mainEntity": faqs.map((faq) => ({
          "@type": "Question",
          "name": faq.q,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen text-white pt-32 pb-24 selection:bg-[#00E5FF] selection:text-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* HERO SECTION */}
          <div className="text-center max-w-4xl mx-auto mb-20">
            {/* Flagship Badge */}
            <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#1E3A8A]/50 border border-[#00E5FF]/40 text-[#00E5FF] font-mono text-xs font-semibold mb-6 shadow-[0_0_20px_rgba(0,229,255,0.2)]">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#00E5FF]" /> RESTAURANT CONTROL &amp; KIOSK TOOL
              </span>
              <span className="text-slate-500">•</span>
              <span className="flex items-center gap-1 text-white">
                <Plug className="w-3.5 h-3.5 text-[#00E5FF]" /> WORKS WITH TOAST &amp; CLOVER API
              </span>
            </div>

            <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-white font-sans uppercase">
              ORDER<span className="text-[#00E5FF]">POINT</span>
            </h1>

            <p className="text-xl sm:text-3xl font-mono text-[#00E5FF] mt-3 font-bold">
              Self-Service Kiosk, Kitchen Routing &amp; Operations Control
            </p>

            <p className="text-base sm:text-lg text-slate-300 mt-6 max-w-3xl mx-auto leading-relaxed">
              <strong className="text-white">OrderPoint is NOT a Point of Sale (POS).</strong> It is a smart operational tool that keeps your restaurant under control, sends every dish straight to the kitchen without mistakes, and lets guests order from a self-service kiosk—connecting seamlessly via <strong className="text-[#00E5FF]">API with Toast or Clover</strong> while you keep your current checkout.
            </p>

            {/* Clear Product Truth Notice */}
            <div className="mt-6 max-w-2xl mx-auto px-4 py-3 rounded-2xl bg-[#070B14] border border-[#00E5FF]/30 text-xs sm:text-sm text-slate-200 flex items-center justify-center gap-2.5">
              <ClipboardList className="w-4 h-4 text-[#00E5FF] shrink-0" />
              <span>
                <strong className="text-[#00E5FF]">Operational Tool Only:</strong> Order capture, kitchen routing &amp; business control. Zero billing disruption—works alongside Toast, Clover, or any cashier.
              </span>
            </div>

            {/* CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="#demo-form"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#00E5FF] hover:bg-[#00E5FF]/90 text-black font-black text-sm px-8 py-4 rounded-xl shadow-[0_0_25px_rgba(0,229,255,0.4)] hover:shadow-[0_0_35px_rgba(0,229,255,0.6)] transition-all group"
              >
                <span>BOOK 10-MIN LIVE DEMO IN FLORIDA</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>

              <a
                href="#calculator"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#1E3A8A]/50 hover:bg-[#1E3A8A] text-white border border-[#00E5FF]/40 px-6 py-4 rounded-xl text-sm font-mono font-semibold transition-all"
              >
                <span>ESTIMATE KIOSK REVENUE BOOST</span>
              </a>
            </div>

            {/* Value Trust Anchors */}
            <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono text-slate-300 max-w-3xl mx-auto">
              <div className="p-3 bg-[#070B14] rounded-xl border border-white/10 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#00E5FF]" />
                <span>Toast &amp; Clover API</span>
              </div>
              <div className="p-3 bg-[#070B14] rounded-xl border border-white/10 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#00E5FF]" />
                <span>Direct to Kitchen</span>
              </div>
              <div className="p-3 bg-[#070B14] rounded-xl border border-white/10 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#00E5FF]" />
                <span>Samsung® 11&quot;</span>
              </div>
              <div className="p-3 bg-[#070B14] rounded-xl border border-white/10 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#00E5FF]" />
                <span>No Contracts</span>
              </div>
            </div>
          </div>

          {/* HARDWARE & OPERATIONAL BREAKDOWN */}
          <div className="glass-card p-8 sm:p-12 rounded-3xl border border-[#00E5FF]/30 mb-24">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-mono font-bold text-[#00E5FF] tracking-[0.2em] uppercase">
                BUILT FOR REAL RESTAURANT OPERATIONS
              </span>
              <h2 className="text-3xl font-black text-white mt-2 font-sans uppercase">
                11&quot; Kiosk Kit, Kitchen Dispatch &amp; API Bridge
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                Engineered for high-volume kitchens and busy counters—works smoothly with your existing Toast or Clover setup.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-[#070B14] p-6 rounded-2xl border border-white/10 hover:border-[#00E5FF]/40 transition-all">
                <div className="w-12 h-12 rounded-xl bg-[#1E3A8A]/50 border border-[#00E5FF]/30 flex items-center justify-center text-[#00E5FF] mb-4">
                  <Tablet className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white font-sans">Self-Service Kiosk 11&quot;</h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Samsung Galaxy Tab A9+ touchscreen with steel security enclosure. Guests customize dishes and combos in seconds with zero counter bottlenecks.
                </p>
              </div>

              <div className="bg-[#070B14] p-6 rounded-2xl border border-white/10 hover:border-[#00E5FF]/40 transition-all">
                <div className="w-12 h-12 rounded-xl bg-[#1E3A8A]/50 border border-[#00E5FF]/30 flex items-center justify-center text-[#00E5FF] mb-4">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white font-sans">Instant Kitchen Routing</h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Every dish goes directly to your Kitchen Display Screen (KDS) or 80mm thermal kitchen printer with modifiers, allergies, and table numbers clearly formatted.
                </p>
              </div>

              <div className="bg-[#070B14] p-6 rounded-2xl border border-white/10 hover:border-[#00E5FF]/40 transition-all">
                <div className="w-12 h-12 rounded-xl bg-[#1E3A8A]/50 border border-[#00E5FF]/30 flex items-center justify-center text-[#00E5FF] mb-4">
                  <Plug className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white font-sans">Toast &amp; Clover API Ready</h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Keep your existing POS for billing and card payments. OrderPoint syncs orders via API with Toast or Clover—or runs standalone beside your register.
                </p>
              </div>

              <div className="bg-[#070B14] p-6 rounded-2xl border border-white/10 hover:border-[#00E5FF]/40 transition-all">
                <div className="w-12 h-12 rounded-xl bg-[#1E3A8A]/50 border border-[#00E5FF]/30 flex items-center justify-center text-[#00E5FF] mb-4">
                  <Layers className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white font-sans">Waitstaff BYOD &amp; Control</h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                  Waitstaff take table orders on any iPhone or Android while managers monitor live dishes, prep times, and business control in one dashboard.
                </p>
              </div>
            </div>
          </div>

          {/* CALCULATOR SECTION */}
          <div className="mb-24">
            <OrderpointCalculator />
          </div>

          {/* INTEGRATION & CAPABILITIES MATRIX */}
          <div className="mb-24">
            <OrderpointComparison />
          </div>

          {/* PRICING SECTION */}
          <div className="mb-24">
            <OrderpointPricing />
          </div>

          {/* FLORIDA LOCAL DEMO BANNER */}
          <div className="glass-card p-8 sm:p-12 rounded-3xl border-2 border-[#00E5FF]/40 mb-24 bg-gradient-to-r from-[#1E3A8A]/40 via-[#070B14] to-[#1E3A8A]/30">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/40 text-[#00E5FF] font-mono text-xs font-semibold mb-4">
                  <MapPin className="w-3.5 h-3.5" /> DIRECT ON-SITE COVERAGE IN FLORIDA
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-white font-sans uppercase">
                  Test the Physical Kiosk at Your Restaurant (10 Minutes)
                </h2>
                <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
                  Located in Tampa Bay, New Port Richey, Clearwater, St. Petersburg, or Central Florida? We bring the live 11-inch kiosk to your restaurant so you can see kitchen dispatch speed and Toast/Clover API workflow firsthand—without interrupting your shift.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-mono text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00E5FF]" />
                    <span>Zero cost or obligation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00E5FF]" />
                    <span>Test with your own dishes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00E5FF]" />
                    <span>Bilingual EN / ES founder support</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col items-center justify-center bg-[#070B14]/80 p-6 rounded-2xl border border-white/10 text-center">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Direct Contact in Florida
                </span>
                <span className="text-lg font-bold text-white mt-1">Fernando Mendoza</span>
                <a
                  href="tel:+17273072089"
                  className="mt-3 inline-flex items-center gap-2 text-[#00E5FF] hover:text-white font-mono font-bold text-base transition-colors"
                >
                  <PhoneCall className="w-4 h-4" />
                  (727) 307-2089
                </a>
                <a
                  href="#demo-form"
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-[#00E5FF] hover:bg-[#00E5FF]/90 text-black text-xs font-mono font-black py-3 px-4 rounded-xl transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)]"
                >
                  REQUEST ON-SITE DEMO
                </a>
              </div>
            </div>
          </div>

          {/* CONTACT & LEAD CAPTURE FORM */}
          <div id="demo-form" className="mb-24 pt-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-mono font-bold text-[#00E5FF] tracking-[0.2em] uppercase">
                GET STARTED TODAY
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white font-sans uppercase mt-2">
                Request Your OrderPoint Live Demo
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                Share your restaurant details below. Our team will respond immediately and coordinate your live demonstration.
              </p>
            </div>
            <ContactForm defaultService="OrderPoint — Kiosk & Waitstaff Tool" />
          </div>

          {/* FAQS SECTION */}
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-xs font-mono font-bold text-[#00E5FF] tracking-[0.2em] uppercase">
                FREQUENTLY ASKED QUESTIONS
              </span>
              <h2 className="text-3xl font-black text-white font-sans uppercase mt-2">
                Questions Restaurant Owners Ask
              </h2>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="glass-card p-6 rounded-2xl border border-white/10 hover:border-[#00E5FF]/30 transition-all bg-[#070B14]/70"
                >
                  <h3 className="text-base font-bold text-white flex items-start gap-3">
                    <HelpCircle className="w-5 h-5 text-[#00E5FF] shrink-0 mt-0.5" />
                    <span>{faq.q}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-3 pl-8 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
