"use client";

import React, { useEffect, useState } from "react";
import { Download, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt(): Promise<void>;
}

export function AdminPwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIosSafari, setIsIosSafari] = useState(false);
  const [showIosHint, setShowIosHint] = useState(false);

  useEffect(() => {
    // Check if already running as installed standalone PWA
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
    }

    // Detect iOS Safari (no beforeinstallprompt; uses Share -> Add to Home Screen)
    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    if (isIos && isSafari && !standalone) {
      setIsIosSafari(true);
    }

    // Register strictly /admin/-scoped Service Worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/admin/sw.js", { scope: "/admin/" })
        .catch(() => undefined);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  if (isInstalled) {
    return (
      <div className="px-3 py-2 rounded-xl bg-emerald-950/30 border border-emerald-500/25 flex items-center gap-2 text-[11px] font-mono text-emerald-300">
        <Smartphone className="w-3.5 h-3.5 shrink-0" />
        <span>App Instalada (PWA)</span>
      </div>
    );
  }

  if (deferredPrompt) {
    return (
      <button
        type="button"
        onClick={handleInstallClick}
        className="w-full min-h-[44px] bg-[#1E3A8A]/70 hover:bg-[#1E3A8A] border border-[#00E5FF]/60 text-white px-3.5 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer"
      >
        <Download className="w-4 h-4 text-[#00E5FF]" />
        <span>Instalar App CRM</span>
      </button>
    );
  }

  if (isIosSafari) {
    return (
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => setShowIosHint((prev) => !prev)}
          className="w-full min-h-[40px] bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 px-3 py-2 rounded-xl font-mono text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5 text-[#00E5FF]" />
          <span>Instalar en iPhone</span>
        </button>
        {showIosHint && (
          <p className="text-[11px] text-slate-400 bg-[#0A0F1A] border border-white/10 rounded-xl p-2.5 leading-relaxed">
            En Safari toca <strong className="text-white">Compartir</strong> y luego{" "}
            <strong className="text-[#00E5FF]">Añadir a pantalla de inicio</strong>.
          </p>
        )}
      </div>
    );
  }

  return null;
}
