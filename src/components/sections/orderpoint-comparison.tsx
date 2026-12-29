import React from "react";
import { Check, Sparkles, Plug } from "lucide-react";

const integrationRows = [
  {
    capability: "What Role It Plays",
    orderpoint: "Operations Control, Kiosk & Kitchen Routing Tool (NOT a POS)",
    toastClover: "Handles your existing billing, receipts & credit card processing",
  },
  {
    capability: "Toast & Clover API Integration",
    orderpoint: "Connects via API so orders flow straight into your workflow",
    toastClover: "Keep your current Toast or Clover account untouched",
  },
  {
    capability: "Direct Kitchen Dish Dispatch",
    orderpoint: "Real-time KDS screen & 80mm kitchen printer (<50ms latency)",
    toastClover: "Eliminates handwritten tickets and verbal kitchen errors",
  },
  {
    capability: "Self-Service Counter Kiosk",
    orderpoint: "11\" Samsung® kiosk kit ($799) or bring your own tablet ($150 setup)",
    toastClover: "Adds self-service without buying $1,800+ proprietary kiosks",
  },
  {
    capability: "Waitstaff Mobile Ordering (BYOD)",
    orderpoint: "Works on any iPhone or Android your staff already owns",
    toastClover: "Tableside orders reach the kitchen before staff walk back",
  },
  {
    capability: "Business Operations Control",
    orderpoint: "Live dish tracking, active tables, prep times & menu modifiers",
    toastClover: "Full visibility over kitchen speed and daily service flow",
  },
  {
    capability: "Contract & Local Florida Support",
    orderpoint: "Month-to-month ($99/mo), zero contracts, local Florida engineers",
    toastClover: "On-site installation in 24–48h across Tampa Bay & Central FL",
  },
];

export function OrderpointComparison() {
  return (
    <div className="w-full">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <span className="text-xs font-mono font-bold text-[#00E5FF] tracking-[0.2em] uppercase inline-flex items-center gap-1.5">
          <Plug className="w-3.5 h-3.5" /> BUILT TO WORK WITH YOUR POS — NOT REPLACE IT
        </span>
        <h2 className="text-3xl sm:text-5xl font-black text-white mt-2 font-sans uppercase">
          OrderPoint + Toast / Clover API
        </h2>
        <p className="text-sm sm:text-base text-slate-400 mt-4">
          Keep your existing register for payments. Add OrderPoint as your dedicated kiosk, waitstaff ordering, and kitchen control tool.
        </p>
      </div>

      <div className="flex sm:hidden items-center justify-end gap-1.5 text-[11px] font-mono text-[#00E5FF] mb-2 px-1">
        <span>Swipe to inspect</span>
        <span>→</span>
      </div>

      <div className="overflow-x-auto pb-4 -mx-4 sm:mx-0 px-4 sm:px-0">
        <table className="w-full min-w-[680px] text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10">
              <th className="py-4 px-4 text-xs font-mono font-bold text-slate-400 uppercase w-1/4">
                Operational Area
              </th>
              <th className="py-4 px-4 text-xs font-mono font-black text-[#00E5FF] uppercase bg-[#1E3A8A]/30 border-x border-t border-[#00E5FF]/40 rounded-t-xl w-2/5">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#00E5FF]" />
                  <span>ORDERPOINT (OPERATIONS TOOL)</span>
                </div>
              </th>
              <th className="py-4 px-4 text-xs font-mono font-bold text-slate-300 uppercase w-1/3">
                Alongside Toast / Clover / Cashier
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-sans text-xs sm:text-sm">
            {integrationRows.map((row, idx) => (
              <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                <td className="py-4 px-4 font-semibold text-white">
                  {row.capability}
                </td>
                <td className="py-4 px-4 font-bold text-[#00E5FF] bg-[#1E3A8A]/15 border-x border-[#00E5FF]/20">
                  <div className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                    <span>{row.orderpoint}</span>
                  </div>
                </td>
                <td className="py-4 px-4 text-slate-300">
                  {row.toastClover}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
