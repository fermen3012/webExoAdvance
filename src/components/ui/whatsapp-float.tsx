"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "17273072089";
const DEFAULT_MESSAGE =
  "Hi Fernando! I'm visiting Exo Advance LLC and would like info about your services.";

export function WhatsAppFloat() {
  const pathname = usePathname();

  // Keep admin CRM workspace unobstructed
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Fernando Mendoza on WhatsApp at 727-307-2089"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#05110B] font-sans font-extrabold text-sm px-4 py-3.5 sm:px-5 shadow-[0_10px_30px_rgba(16,185,129,0.45)] border border-emerald-300/60 transition-transform duration-150 hover:scale-[1.03] active:scale-95"
    >
      <span className="relative flex h-3 w-3">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
        <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
      </span>
      <MessageCircle className="w-5 h-5 fill-current" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
