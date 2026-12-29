import React from "react";
import { Check, Sparkles, ArrowRight, ShieldCheck, Tablet, UtensilsCrossed, Monitor } from "lucide-react";

export function OrderpointPricing() {
  return (
    <div id="pricing" className="w-full">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="text-xs font-mono font-bold text-[#00E5FF] tracking-[0.2em] uppercase">
          TRANSPARENT PRICING • ZERO LONG-TERM CONTRACTS
        </span>
        <h2 className="text-3xl sm:text-5xl font-black text-white mt-2 font-sans uppercase">
          Simple Plans to Control Your Restaurant &amp; Kitchen
        </h2>
        <p className="text-sm sm:text-base text-slate-400 mt-4">
          Operational ordering &amp; kitchen control software—works alongside Toast or Clover via API with local support in Florida.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto items-stretch">
        {/* Plan 1: Waitstaff & Kitchen Control */}
        <div className="glass-card p-8 sm:p-10 rounded-3xl border border-white/10 hover:border-[#00E5FF]/40 transition-all flex flex-col justify-between bg-[#070B14]/60">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#1E3A8A]/50 border border-[#00E5FF]/30 flex items-center justify-center text-[#00E5FF]">
                <UtensilsCrossed className="w-6 h-6" />
              </div>
              <span className="text-xs font-mono font-bold text-slate-400 bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                BYOD MODE
              </span>
            </div>

            <h3 className="text-2xl font-black text-white font-sans uppercase">
              Dining Room &amp; Kitchen Tool
            </h3>
            <p className="text-xs text-slate-400 mt-2">
              Ideal for restaurants that want waitstaff mobile ordering, direct kitchen dish routing, and business control using their own phones or tablets.
            </p>

            <div className="mt-6 pb-6 border-b border-white/10">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-black text-white font-mono">$450</span>
                <span className="text-xs font-mono text-slate-400">One-Time Setup</span>
              </div>
              <div className="text-sm font-mono text-[#00E5FF] mt-1 font-semibold">
                + $99 USD / month subscription
              </div>
            </div>

            <ul className="mt-6 space-y-3.5 text-xs text-slate-300">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                <span><strong>$0 forced hardware:</strong> Use any iPhone or Android for waitstaff ordering.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                <span><strong>Real-Time Kitchen Routing (KDS):</strong> Dishes arrive at the kitchen in &lt;50ms.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                <span><strong>Toast &amp; Clover API Ready:</strong> Works cleanly alongside your existing POS.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                <span><strong>Full Menu Setup:</strong> We digitize your dishes, modifiers, and table layout.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                <span><strong>Live Staff Training:</strong> Hands-on onboarding for servers and kitchen crew.</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <a
              href="#demo-form"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#1E3A8A]/50 hover:bg-[#1E3A8A] text-white border border-[#00E5FF]/40 hover:border-[#00E5FF] py-3.5 px-6 rounded-xl text-xs font-mono font-bold tracking-wider transition-all"
            >
              <span>CHOOSE DINING &amp; KITCHEN</span>
              <ArrowRight className="w-4 h-4 text-[#00E5FF]" />
            </a>
          </div>
        </div>

        {/* Plan 2: Self-Service Kiosk Pro 11" (RECOMMENDED) */}
        <div className="relative glass-card p-8 sm:p-10 rounded-3xl border-2 border-[#00E5FF] flex flex-col justify-between bg-gradient-to-b from-[#1E3A8A]/30 via-[#070B14] to-[#070B14] shadow-[0_0_40px_rgba(0,229,255,0.2)]">
          <div className="absolute -top-3.5 right-8 bg-[#00E5FF] text-black font-mono font-black text-[10px] px-3.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-[0_0_15px_#00E5FF]">
            <Sparkles className="w-3 h-3" /> MOST POPULAR • TURNKEY
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#00E5FF]/20 border border-[#00E5FF] flex items-center justify-center text-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.4)]">
                <Tablet className="w-6 h-6" />
              </div>
              <span className="text-xs font-mono font-bold text-[#00E5FF] bg-[#00E5FF]/10 border border-[#00E5FF]/30 px-3 py-1 rounded-full">
                SAMSUNG® 11&quot; INCLUDED
              </span>
            </div>

            <h3 className="text-2xl font-black text-white font-sans uppercase">
              Self-Service Kiosk Pro 11&quot;
            </h3>
            <p className="text-xs text-slate-300 mt-2">
              Complete counter kiosk kit that eliminates lines, routes dishes straight to the kitchen, and connects with Toast or Clover via API.
            </p>

            <div className="mt-6 pb-6 border-b border-white/10">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-black text-[#00E5FF] font-mono">$799</span>
                <span className="text-xs font-mono text-slate-300">Complete Hardware Kit (One-Time)</span>
              </div>
              <div className="text-sm font-mono text-white mt-1 font-semibold flex flex-wrap items-center gap-2">
                <span>+ $99 USD / month</span>
                <span className="text-xs text-slate-400 font-normal">(or $150 setup with your own tablet)</span>
              </div>
            </div>

            <ul className="mt-6 space-y-3.5 text-xs text-slate-200">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                <span><strong>Samsung Galaxy Tab A9+ 11&quot;:</strong> Bright commercial-grade touchscreen display.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                <span><strong>Locking Steel Counter Stand:</strong> Heavy-duty anti-theft enclosure with physical key.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                <span><strong>80mm Thermal Kitchen Printer:</strong> High-speed kitchen tickets with zero ink cartridges.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                <span><strong>Smart Visual Upselling + Toast/Clover API:</strong> Boosts combos while keeping your POS.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                <span><strong>No Binding Contracts:</strong> Month-to-month flexibility, cancel anytime.</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <a
              href="#demo-form"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#00E5FF] hover:bg-[#00E5FF]/90 text-black py-4 px-6 rounded-xl text-xs font-mono font-black tracking-wider transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:shadow-[0_0_30px_rgba(0,229,255,0.6)]"
            >
              <span>REQUEST KIOSK PRO KIT</span>
              <ArrowRight className="w-4 h-4 text-black" />
            </a>
          </div>
        </div>
      </div>

      {/* Additional Screens & Local Install Note */}
      <div className="mt-12 max-w-4xl mx-auto bg-[#070B14]/80 p-6 rounded-2xl border border-white/10 text-center">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-xs font-mono text-slate-300">
          <div className="flex items-center gap-2">
            <Monitor className="w-4 h-4 text-[#00E5FF]" />
            <span><strong>Additional Screens:</strong> Hardware cost + <strong>$10.99 USD / month</strong></span>
          </div>
          <span className="hidden sm:inline text-slate-600">•</span>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#00E5FF]" />
            <span><strong>On-Site Setup:</strong> Available in Tampa Bay, New Port Richey, St. Pete &amp; Central Florida</span>
          </div>
        </div>
      </div>
    </div>
  );
}
