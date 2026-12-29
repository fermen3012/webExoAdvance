"use client";

import React, { useState } from "react";
import { TrendingUp, ArrowRight, Check, Sparkles } from "lucide-react";

export function OrderpointCalculator() {
  const [dailyOrders, setDailyOrders] = useState<number>(80);
  const [avgTicket, setAvgTicket] = useState<number>(24);

  // Operational impact of self-service kiosk upselling (+15% conservative lift on ~40% of orders)
  const monthlyOrders = dailyOrders * 30;
  const currentMonthlySales = monthlyOrders * avgTicket;
  const extraMonthlyRevenue = Math.round(currentMonthlySales * 0.4 * 0.15);
  const extraAnnualRevenue = extraMonthlyRevenue * 12;

  return (
    <div id="calculator" className="relative glass-card p-6 sm:p-10 lg:p-12 rounded-3xl border border-[#00E5FF]/30 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
      {/* Decorative gradient glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#00E5FF]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl mx-auto text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1E3A8A]/50 border border-[#00E5FF]/40 text-[#00E5FF] font-mono text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" /> KIOSK UPSELL &amp; KITCHEN SPEED ESTIMATOR
        </div>
        <h3 className="text-2xl sm:text-4xl font-black text-white font-sans uppercase">
          How Much Extra Revenue Can a Kiosk Add?
        </h3>
        <p className="text-sm sm:text-base text-slate-400 mt-3">
          Estimate the extra sales from visual add-ons, combos, and faster kitchen dispatch—while keeping your existing Toast or Clover POS.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Controls Column */}
        <div className="lg:col-span-6 space-y-8 bg-[#070B14]/70 p-6 sm:p-8 rounded-2xl border border-white/10">
          {/* Slider: Daily Orders */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                Orders per Day
              </label>
              <span className="text-lg font-mono font-black text-[#00E5FF]">
                {dailyOrders} orders/day
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={300}
              step={10}
              value={dailyOrders}
              onChange={(e) => setDailyOrders(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#00E5FF]"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-2">
              <span>20/day</span>
              <span>150/day</span>
              <span>300+/day</span>
            </div>
          </div>

          {/* Slider: Average Ticket */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
                Average Ticket Size
              </label>
              <span className="text-lg font-mono font-black text-[#00E5FF]">
                ${avgTicket} USD
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={80}
              step={2}
              value={avgTicket}
              onChange={(e) => setAvgTicket(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#00E5FF]"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-2">
              <span>$10</span>
              <span>$40</span>
              <span>$80+</span>
            </div>
          </div>

          {/* Quick operational value props */}
          <div className="pt-4 border-t border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Check className="w-4 h-4 text-[#00E5FF] shrink-0" />
              <span>Works WITH Toast or Clover via API—zero POS replacement needed.</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Check className="w-4 h-4 text-[#00E5FF] shrink-0" />
              <span>Dishes route straight to kitchen KDS or thermal printer with zero errors.</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Check className="w-4 h-4 text-[#00E5FF] shrink-0" />
              <span>Flat $99/mo software—no contracts and no extra hardware lock-in.</span>
            </div>
          </div>
        </div>

        {/* Results Card */}
        <div className="lg:col-span-6 bg-gradient-to-b from-[#1E3A8A]/40 via-[#0A0F1A] to-[#0A0F1A] p-6 sm:p-8 rounded-2xl border-2 border-[#00E5FF]/40 flex flex-col justify-between shadow-[0_0_30px_rgba(0,229,255,0.15)] relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-[#00E5FF] text-black font-mono font-black text-[10px] px-3 py-1 rounded-bl-lg uppercase tracking-wider">
            ESTIMATED KIOSK LIFT
          </div>

          <div>
            <span className="text-xs font-mono text-[#00E5FF] font-bold uppercase tracking-widest flex items-center gap-1.5 mb-2">
              <TrendingUp className="w-4 h-4" /> ADDITIONAL ANNUAL REVENUE
            </span>
            <div className="text-4xl sm:text-6xl font-black text-white font-mono tracking-tight mt-1">
              +${extraAnnualRevenue.toLocaleString("en-US")}
              <span className="text-base sm:text-lg text-[#00E5FF] font-normal font-sans ml-2">/ year</span>
            </div>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Conservative projection based on +15% average ticket increase on self-service kiosk orders through visual add-ons, drinks, and sides.
            </p>
          </div>

          <div className="mt-8 space-y-3 pt-6 border-t border-white/10 font-mono text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Estimated extra sales per month:</span>
              <span className="text-emerald-400 font-bold">+${extraMonthlyRevenue.toLocaleString("en-US")}/mo</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>OrderPoint flat monthly software:</span>
              <span className="text-[#00E5FF] font-bold">$99/mo</span>
            </div>
          </div>

          <div className="mt-8">
            <a
              href="#demo-form"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#00E5FF] hover:bg-[#00E5FF]/90 text-black font-black text-sm px-6 py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:shadow-[0_0_30px_rgba(0,229,255,0.6)] group"
            >
              <span>BOOK 10-MINUTE LIVE DEMO IN FLORIDA</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
            <p className="text-center text-[11px] text-slate-400 mt-3">
              Test the physical kiosk at your restaurant in Tampa Bay / Central Florida with zero obligation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
