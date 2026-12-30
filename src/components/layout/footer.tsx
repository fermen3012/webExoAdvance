import React from "react";
import Link from "next/link";
import { ExoLogo } from "@/components/ui/exo-logo";
import { ShieldCheck, Layers, Phone, MessageCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#070B14] border-t border-white/10 text-slate-400 pt-14 pb-10 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-white/10">
          {/* Brand Info */}
          <div className="flex flex-col gap-3">
            <ExoLogo size="md" />
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs mt-1">
              Practical technology &amp; business launch services in Florida. Fast setup, real support, zero complexity.
            </p>
            <div className="flex items-center gap-2 text-xs font-mono text-[#00E5FF] mt-1">
              <ShieldCheck className="w-4 h-4 text-[#00E5FF]" />
              <span>Tampa Bay, Florida • EN / ES</span>
            </div>
          </div>

          {/* 5 Core Services */}
          <div>
            <h3 className="text-xs font-mono font-bold tracking-widest text-white uppercase mb-4 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-[#00E5FF]" /> Our 5 Services
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/orderpoint" className="hover:text-[#00E5FF] transition-colors text-white font-medium">
                  1. OrderPoint — Kiosk &amp; Waitstaff Tool
                </Link>
              </li>
              <li>
                <Link href="/digital-menu-boards" className="hover:text-[#00E5FF] transition-colors">
                  2. Dynamic Digital Menu Boards (TV + App)
                </Link>
              </li>
              <li>
                <Link href="/exokronos" className="hover:text-[#00E5FF] transition-colors">
                  3. ExoKronos — Employee Time Control
                </Link>
              </li>
              <li>
                <Link href="/landing-pages" className="hover:text-[#00E5FF] transition-colors">
                  4. High-Converting Landing Pages
                </Link>
              </li>
              <li>
                <Link href="/florida-llc" className="hover:text-[#00E5FF] transition-colors">
                  5. Florida LLC Formation
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div>
            <h3 className="text-xs font-mono font-bold tracking-widest text-white uppercase mb-4">
              Direct Contact
            </h3>
            <div className="space-y-3 text-xs">
              <a
                href="tel:+17273072089"
                className="flex items-center gap-2 text-white hover:text-[#00E5FF] font-semibold transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#00E5FF]" />
                <span>(727) 307-2089</span>
              </a>
              <a
                href="https://wa.me/17273072089?text=Hi%20Fernando%2C%20I%27d%20like%20info%20about%20Exo%20Advance%20services."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-semibold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Chat on WhatsApp</span>
              </a>
              <p className="text-slate-400">contact@exoadvancellc.com</p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono text-slate-500">
          <p>&copy; {new Date().getFullYear()} Exo Advance LLC. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/#contact" className="hover:text-slate-300 transition-colors">
              Get a Quote
            </Link>
            <Link href="/admin/leads" className="hover:text-slate-300 transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
