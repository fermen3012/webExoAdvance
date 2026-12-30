import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { ContactForm } from "@/components/sections/contact-form";
import {
  SERVICE_AREAS,
  SERVICE_PAGES,
  SITE_URL,
  type ServicePageContent,
} from "@/lib/seo/service-pages";

const WHATSAPP_BASE = "https://wa.me/17273072089";

export function buildServiceMetadata(content: ServicePageContent): Metadata {
  const url = `${SITE_URL}/${content.slug}`;
  return {
    title: content.metaTitle,
    description: content.metaDescription,
    keywords: content.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: `${content.metaTitle} | Exo Advance LLC`,
      description: content.metaDescription,
      url,
      type: "website",
      siteName: "Exo Advance LLC",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: content.metaTitle,
      description: content.metaDescription,
    },
  };
}

export function ServiceLanding({ content }: { content: ServicePageContent }) {
  const url = `${SITE_URL}/${content.slug}`;
  const whatsappUrl = `${WHATSAPP_BASE}?text=${encodeURIComponent(content.whatsappMessage)}`;
  const relatedServices = Object.values(SERVICE_PAGES).filter((s) => s.slug !== content.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: content.serviceName,
        description: content.metaDescription,
        url,
        serviceType: content.serviceName,
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: SERVICE_AREAS.map((city) => ({
          "@type": "City",
          name: `${city}, FL`,
        })),
        availableLanguage: ["English", "Spanish"],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: content.serviceName, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: content.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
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

      <div className="relative min-h-screen text-white pt-28 sm:pt-32 pb-20">
        {/* HERO */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <nav aria-label="Breadcrumb" className="mb-5 text-xs font-mono text-slate-400">
            <Link href="/" className="hover:text-[#00E5FF] transition-colors">
              Home
            </Link>
            <span className="mx-2 text-slate-600">/</span>
            <span className="text-slate-200">{content.serviceName}</span>
          </nav>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1E3A8A]/40 border border-[#00E5FF]/35 text-[#00E5FF] text-[11px] font-mono font-bold tracking-wider uppercase mb-5">
            {content.eyebrow}
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] max-w-4xl mx-auto">
            {content.h1} <span className="text-[#00E5FF]">{content.h1Accent}</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            {content.intro}
          </p>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-md sm:max-w-none mx-auto">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-7 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#05110B] font-extrabold text-sm flex items-center justify-center gap-2.5 transition-colors duration-150 active:scale-95"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>Get a Free Quote on WhatsApp</span>
            </a>
            <a
              href="#quote"
              className="w-full sm:w-auto px-7 py-4 rounded-xl bg-[#1E3A8A]/60 hover:bg-[#1E3A8A] border border-[#00E5FF]/50 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              <span>Request Info</span>
              <ArrowRight className="w-4 h-4 text-[#00E5FF]" />
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#00E5FF]" />
              Tampa Bay, Florida
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              English &amp; Español
            </span>
            <a
              href="tel:+17273072089"
              className="inline-flex items-center gap-1.5 text-white hover:text-[#00E5FF] font-bold transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#00E5FF]" />
              (727) 307-2089
            </a>
          </div>
        </section>

        {/* IDEAL FOR */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
          <h2 className="text-center text-xs font-mono font-bold tracking-[0.2em] text-slate-400 uppercase">
            Ideal for
          </h2>
          <ul className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {content.idealFor.map((item) => (
              <li
                key={item}
                className="p-3 rounded-xl bg-[#070B14] border border-white/10 text-xs sm:text-sm text-slate-200 text-center"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* FEATURES */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <h2 className="text-2xl sm:text-4xl font-black text-center">
            What you get with {content.serviceName}
          </h2>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {content.features.map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-2xl bg-[#070B14] border border-white/10"
              >
                <h3 className="text-base font-bold text-white flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#00E5FF] shrink-0 mt-0.5" />
                  <span>{feature.title}</span>
                </h3>
                <p className="mt-2 pl-7.5 text-sm text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <h2 className="text-2xl sm:text-4xl font-black text-center">How it works</h2>
          <ol className="mt-8 grid grid-cols-1 sm:grid-cols-4 gap-4">
            {content.steps.map((step, idx) => (
              <li
                key={step}
                className="p-5 rounded-2xl bg-[#070B14] border border-white/10"
              >
                <span className="font-mono text-xs font-bold text-[#00E5FF]">
                  STEP {String(idx + 1).padStart(2, "0")}
                </span>
                <p className="mt-2 text-sm text-slate-200 leading-snug">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* SERVICE AREA (Local SEO) */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 text-center">
          <h2 className="text-xl sm:text-2xl font-black">
            Serving businesses across Tampa Bay &amp; Central Florida
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            {SERVICE_AREAS.join(" • ")}
          </p>
        </section>

        {/* QUOTE FORM */}
        <section id="quote" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 scroll-mt-28">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-4xl font-black">Request information</h2>
            <p className="mt-2 text-sm text-slate-400">
              Leave your details and we will reply quickly—or message us directly on WhatsApp.
            </p>
          </div>
          <ContactForm defaultService={content.formService} />
        </section>

        {/* FAQ */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <h2 className="text-2xl sm:text-4xl font-black text-center">Frequently asked questions</h2>
          <div className="mt-8 space-y-3">
            {content.faqs.map((faq) => (
              <div
                key={faq.q}
                className="p-5 rounded-2xl bg-[#070B14] border border-white/10"
              >
                <h3 className="text-sm sm:text-base font-bold text-white flex items-start gap-2.5">
                  <HelpCircle className="w-5 h-5 text-[#00E5FF] shrink-0 mt-0.5" />
                  <span>{faq.q}</span>
                </h3>
                <p className="mt-2 pl-7.5 text-sm text-slate-300 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* RELATED SERVICES (internal linking) */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <h2 className="text-center text-xs font-mono font-bold tracking-[0.2em] text-slate-400 uppercase">
            More services from Exo Advance
          </h2>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Link
              href="/orderpoint"
              className="p-4 rounded-xl bg-[#070B14] border border-white/10 hover:border-[#00E5FF]/40 text-sm text-slate-200 hover:text-white transition-colors"
            >
              OrderPoint — Restaurant Kiosk
            </Link>
            {relatedServices.map((service) => (
              <Link
                key={service.slug}
                href={`/${service.slug}`}
                className="p-4 rounded-xl bg-[#070B14] border border-white/10 hover:border-[#00E5FF]/40 text-sm text-slate-200 hover:text-white transition-colors"
              >
                {service.serviceName}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
