import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/sections/contact-form";
import {
  MessageCircle,
  ArrowRight,
  MonitorPlay,
  Clock,
  Globe,
  FileCheck2,
  TabletSmartphone,
  CheckCircle2,
  Phone,
  Zap,
  ShieldCheck,
} from "lucide-react";

const WHATSAPP_BASE = "https://wa.me/17273072089";

function buildWhatsAppUrl(serviceName?: string) {
  const msg = serviceName
    ? `Hi Fernando! I'm interested in ${serviceName} from Exo Advance LLC.`
    : "Hi Fernando! I'd like a quick quote from Exo Advance LLC.";
  return `${WHATSAPP_BASE}?text=${encodeURIComponent(msg)}`;
}

const CORE_SERVICES = [
  {
    id: "orderpoint",
    number: "01",
    name: "OrderPoint",
    subtitle: "Self-Service Kiosk & Waitstaff Tool",
    icon: TabletSmartphone,
    accentClass: "text-[#00E5FF] border-[#00E5FF]/30 bg-[#00E5FF]/10",
    description:
      "Fast ordering tool for restaurants. Customers order at a self-service kiosk and waitstaff take table orders directly to the kitchen—zero lines, zero mistakes.",
    note: "Ordering & kitchen tool only — works alongside your current cashier (no billing or card processing).",
    bullets: [
      "Touchscreen self-service counter kiosk",
      "Waitstaff mobile ordering (iPhone / Android)",
      "Direct kitchen ticket & screen routing",
    ],
    detailHref: "/orderpoint",
    detailLabel: "See OrderPoint",
  },
  {
    id: "digital-menu",
    number: "02",
    name: "Dynamic Digital Menu Boards",
    subtitle: "TV Screens Controlled From an App",
    icon: MonitorPlay,
    accentClass: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    description:
      "Turn any TV into a modern, dynamic menu board. Change prices, dishes, photos, and daily specials in seconds straight from your phone or computer.",
    note: "Update 1 screen or 10 screens live without ever reprinting a menu.",
    bullets: [
      "Instant price & item updates from an app",
      "Auto-switch Breakfast, Lunch & Dinner menus",
      "Synced QR menu for customer phones",
    ],
    detailHref: "/digital-menu-boards",
    detailLabel: "See Menu Boards",
  },
  {
    id: "exokronos",
    number: "03",
    name: "ExoKronos",
    subtitle: "Employee Time Control for Any Company",
    icon: Clock,
    accentClass: "text-amber-400 border-amber-400/30 bg-amber-400/10",
    description:
      "Track employee hours accurately for any business—restaurants, crews, offices, or warehouses. Know who clocked in, total shift hours, and overtime in real time.",
    note: "Eliminate paper timesheets and payroll guesswork in minutes.",
    bullets: [
      "Simple clock-in / clock-out from phone or tablet",
      "Live attendance & overtime tracking",
      "Clean payroll-ready hours reports",
    ],
    detailHref: "/exokronos",
    detailLabel: "See ExoKronos",
  },
  {
    id: "landing-pages",
    number: "04",
    name: "High-Converting Landing Pages",
    subtitle: "Sales-First Websites Built for Mobile",
    icon: Globe,
    accentClass: "text-sky-400 border-sky-400/30 bg-sky-400/10",
    description:
      "Fast, modern landing pages crafted to grab attention on the first mobile screen and turn visitors directly into WhatsApp messages and booked clients.",
    note: "No bloated websites—just clean design built to sell.",
    bullets: [
      "Mobile-first hook & fast loading speed",
      "Direct WhatsApp & lead capture form",
      "Bilingual EN / ES ready + Google SEO",
    ],
    detailHref: "/landing-pages",
    detailLabel: "See Landing Pages",
  },
  {
    id: "florida-llc",
    number: "05",
    name: "Florida LLC Formation",
    subtitle: "Launch Your Business Legally in Florida",
    icon: FileCheck2,
    accentClass: "text-teal-400 border-teal-400/30 bg-teal-400/10",
    description:
      "Open your LLC in Florida fast and without paperwork stress. We handle the state registration process and guide you step-by-step in English or Spanish.",
    note: "Ideal for entrepreneurs ready to open a business bank account and start selling.",
    bullets: [
      "Official Florida LLC registration filing",
      "Step-by-step EIN & launch guidance",
      "Personal bilingual support in Florida",
    ],
    detailHref: "/florida-llc",
    detailLabel: "See Florida LLC",
  },
];

export const metadata: Metadata = {
  alternates: {
    canonical: "https://www.exoadvancellc.com",
  },
};

export default function HomePage() {
  return (
    <div className="relative min-h-screen text-white selection:bg-[#00E5FF] selection:text-black">
      {/* ================= HERO: MOBILE-FIRST INSTANT HOOK ================= */}
      <section className="relative pt-24 pb-12 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-20 border-b border-white/10 overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1E3A8A]/40 border border-[#00E5FF]/35 text-[#00E5FF] text-[11px] font-mono font-bold tracking-wider uppercase mb-5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>FLORIDA BUSINESS &amp; RESTAURANT SOLUTIONS</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.08] max-w-4xl mx-auto">
            Smart tools to sell more, work faster, and{" "}
            <span className="text-[#00E5FF]">launch your business.</span>
          </h1>

          <p className="mt-4 sm:mt-5 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Restaurant kiosks &amp; dynamic TV menus, employee hour tracking, high-converting landing pages, and Florida LLC formation—all under one local team.
          </p>

          {/* Immediate Mobile-First CTAs */}
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-md sm:max-w-none mx-auto">
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-7 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05110B] font-sans font-extrabold text-sm tracking-wide flex items-center justify-center gap-2.5 shadow-[0_10px_30px_rgba(16,185,129,0.35)] transition-transform duration-150 hover:scale-[1.02] active:scale-95"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>Chat on WhatsApp Now</span>
            </a>

            <Link
              href="#services"
              className="w-full sm:w-auto px-7 py-4 rounded-xl bg-[#1E3A8A]/60 hover:bg-[#1E3A8A] text-white font-mono text-xs font-bold uppercase tracking-wider border border-[#00E5FF]/50 flex items-center justify-center gap-2 transition-colors"
            >
              <span>See Our 5 Services</span>
              <ArrowRight className="w-4 h-4 text-[#00E5FF]" />
            </Link>
          </div>

          {/* Compact Trust Strip */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#00E5FF]" />
              Fast Setup
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Local Florida Team (EN / ES)
            </span>
            <a
              href="tel:+17273072089"
              className="inline-flex items-center gap-1.5 text-white hover:text-[#00E5FF] transition-colors font-bold"
            >
              <Phone className="w-3.5 h-3.5 text-[#00E5FF]" />
              (727) 307-2089
            </a>
          </div>
        </div>
      </section>

      {/* ================= OUR 5 CORE SERVICES ================= */}
      <section id="services" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#00E5FF]">
            5 SOLUTIONS • ONE PARTNER
          </span>
          <h2 className="mt-2 text-2xl sm:text-4xl font-black tracking-tight text-white">
            Choose what your business needs today
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CORE_SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.id}
                className="rounded-2xl bg-[#070B14] border border-white/10 hover:border-[#00E5FF]/40 p-6 flex flex-col justify-between gap-5 transition-colors shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${service.accentClass}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-500">
                      {service.number}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-black text-white tracking-tight">
                      {service.name}
                    </h3>
                    <p className="text-xs font-mono text-[#00E5FF] mt-0.5">
                      {service.subtitle}
                    </p>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {service.description}
                  </p>

                  <p className="text-xs text-slate-400 bg-white/[0.03] border border-white/10 rounded-xl px-3 py-2">
                    {service.note}
                  </p>

                  <ul className="space-y-2 pt-1">
                    {service.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-xs text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center gap-2.5">
                  <a
                    href={buildWhatsAppUrl(service.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  {service.detailHref ? (
                    <Link
                      href={service.detailHref}
                      className="py-2.5 px-4 rounded-xl bg-[#1E3A8A]/60 hover:bg-[#1E3A8A] border border-[#00E5FF]/50 text-white text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1 transition-colors"
                    >
                      <span>{service.detailLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#00E5FF]" />
                    </Link>
                  ) : (
                    <Link
                      href="#contact"
                      className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-xs font-mono font-bold uppercase tracking-wider inline-flex items-center gap-1 transition-colors"
                    >
                      <span>Quote</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}

          {/* 6th Grid Card: Direct Custom Bundle CTA */}
          <div className="rounded-2xl bg-[#0B162C] border border-[#00E5FF]/35 p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/30">
                NEED MORE THAN ONE?
              </span>
              <h3 className="text-2xl font-black text-white leading-tight">
                Bundle &amp; launch faster with direct support.
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Opening a restaurant or new company in Florida? Combine your LLC, Landing Page, Digital Menu, OrderPoint, or ExoKronos in one simple plan.
              </p>
            </div>

            <div className="space-y-2.5">
              <a
                href={buildWhatsAppUrl("a Custom Business Bundle")}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05110B] font-sans font-extrabold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Message Fernando Directly</span>
              </a>
              <p className="text-center text-[11px] font-mono text-slate-400">
                Direct line: (727) 307-2089
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= COMPACT 3-STEP HOW IT WORKS ================= */}
      <section
        id="how-it-works"
        className="py-14 sm:py-16 border-y border-white/10 bg-[#070B14]/70"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-[#0A0F1A] border border-white/10">
              <span className="text-xs font-mono font-bold text-[#00E5FF]">STEP 01</span>
              <h3 className="text-base font-bold text-white mt-1.5">Message or Request a Quote</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Tell us which service you need on WhatsApp or via the form below—no long sales calls.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#0A0F1A] border border-white/10">
              <span className="text-xs font-mono font-bold text-[#00E5FF]">STEP 02</span>
              <h3 className="text-base font-bold text-white mt-1.5">Fast Turnkey Setup</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                We configure your kiosk, TV menu, ExoKronos workspace, landing page, or Florida LLC for you.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#0A0F1A] border border-white/10">
              <span className="text-xs font-mono font-bold text-[#00E5FF]">STEP 03</span>
              <h3 className="text-base font-bold text-white mt-1.5">Go Live with Real Support</h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                Start operating smoothly with direct bilingual support whenever your team needs help.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= DIRECT QUOTE / LEAD FORM ================= */}
      <section id="contact" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-8 sm:mb-10">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#00E5FF]">
            GET STARTED TODAY
          </span>
          <h2 className="mt-2 text-2xl sm:text-4xl font-black text-white">
            Request your fast quote
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Prefer instant chat? Tap the green WhatsApp button or call{" "}
            <a href="tel:+17273072089" className="text-[#00E5FF] font-semibold hover:underline">
              (727) 307-2089
            </a>
            .
          </p>
        </div>

        <ContactForm />
      </section>
    </div>
  );
}
