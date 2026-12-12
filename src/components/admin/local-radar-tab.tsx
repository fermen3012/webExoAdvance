"use client";

import React, { useState, useCallback } from "react";
import {
  searchNearbyProspectsAction,
  saveScoutedProspectToCRM,
  LocalScoutProspect,
  LocalScoutCategory,
} from "@/app/actions/local-scout";
import {
  MapPin,
  Search,
  RefreshCw,
  Phone,
  Globe,
  Mail,
  Navigation,
  Plus,
  Check,
  Loader2,
  Compass,
  Sparkles,
  Building2,
  AlertCircle,
} from "lucide-react";

interface LocalRadarTabProps {
  onLeadSaved?: () => void;
}

const QUICK_CITIES = [
  "New Port Richey, FL",
  "Wesley Chapel, FL",
  "Tampa, FL",
  "Clearwater, FL",
  "St. Petersburg, FL",
  "Lutz, FL",
];

export function LocalRadarTab({ onLeadSaved }: LocalRadarTabProps) {
  const [query, setQuery] = useState("New Port Richey, FL");
  const [radiusMiles, setRadiusMiles] = useState<number>(5);
  const [category, setCategory] = useState<LocalScoutCategory>("all_food");

  const [prospects, setProspects] = useState<LocalScoutProspect[]>([]);
  const [centerLabel, setCenterLabel] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Local client-side quick filters
  const [onlyWithPhone, setOnlyWithPhone] = useState(false);
  const [onlyNoWebsite, setOnlyNoWebsite] = useState(false);
  const [onlyLatino, setOnlyLatino] = useState(false);

  // Save-to-CRM state per externalId
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({});
  const [savedIds, setSavedIds] = useState<Record<string, "saved" | "exists">>({});

  const runSearch = useCallback(
    async (overrideQuery?: string, overrideRadius?: number, overrideCategory?: LocalScoutCategory) => {
      const targetQuery = (overrideQuery ?? query).trim();
      if (!targetQuery) return;

      setIsSearching(true);
      setErrorMsg(null);
      setHasSearched(true);

      const res = await searchNearbyProspectsAction({
        query: targetQuery,
        radiusMiles: overrideRadius ?? radiusMiles,
        category: overrideCategory ?? category,
      });

      setIsSearching(false);

      if (res.success) {
        setProspects(res.prospects);
        setCenterLabel(res.centerLabel || targetQuery);
        setLastUpdated(new Date(res.searchedAt).toLocaleTimeString());
      } else {
        setErrorMsg(res.error || "No se pudo completar la búsqueda local.");
      }
    },
    [query, radiusMiles, category]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch();
  };

  const handleUseMyGPS = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErrorMsg("Tu navegador no soporta geolocalización GPS.");
      return;
    }
    setIsSearching(true);
    setErrorMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coordsQuery = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
        setQuery(coordsQuery);
        runSearch(coordsQuery);
      },
      () => {
        setIsSearching(false);
        setErrorMsg("No se pudo obtener tu ubicación GPS. Escribe tu ciudad o dirección arriba.");
      },
      { timeout: 8000 }
    );
  };

  const handleSaveToCRM = async (prospect: LocalScoutProspect) => {
    setSavingIds((prev) => ({ ...prev, [prospect.externalId]: true }));
    const res = await saveScoutedProspectToCRM(prospect);
    setSavingIds((prev) => ({ ...prev, [prospect.externalId]: false }));

    if (res.success) {
      setSavedIds((prev) => ({
        ...prev,
        [prospect.externalId]: res.alreadyExists ? "exists" : "saved",
      }));
      if (onLeadSaved && !res.alreadyExists) {
        onLeadSaved();
      }
    } else {
      setErrorMsg(res.error || "No se pudo guardar el prospecto en el CRM.");
    }
  };

  const filteredProspects = prospects.filter((p) => {
    if (onlyWithPhone && !p.phone) return false;
    if (onlyNoWebsite && p.website) return false;
    if (onlyLatino && !p.isLatinoHint) return false;
    return true;
  });

  const withPhoneCount = prospects.filter((p) => Boolean(p.phone)).length;
  const noWebCount = prospects.filter((p) => !p.website).length;
  const latinoCount = prospects.filter((p) => p.isLatinoHint).length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Search Control Panel */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#070B14] border border-[#00E5FF]/30 shadow-[0_8px_30px_rgba(0,0,0,0.45)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-[#00E5FF]">
              <Compass className="w-3.5 h-3.5" />
              <span>RADAR DE PROSPECCIÓN LOCAL // MENÚ DIGITAL &amp; POS</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white mt-0.5">
              Buscar Restaurantes y Negocios Cercanos
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Escribe cualquier ciudad o dirección exacta para descubrir prospectos reales con dirección, teléfono y oportunidad de Menú Digital.
            </p>
          </div>

          {/* Dedicated Refresh / Update Button */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleUseMyGPS}
              disabled={isSearching}
              className="px-3.5 py-2.5 rounded-xl bg-[#0A0F1A] hover:bg-white/5 border border-white/15 text-slate-200 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              title="Buscar alrededor de mi ubicación GPS actual"
            >
              <Navigation className="w-3.5 h-3.5 text-[#00E5FF]" />
              <span className="hidden sm:inline">Mi Ubicación</span>
            </button>

            <button
              type="button"
              onClick={() => runSearch()}
              disabled={isSearching || !query.trim()}
              className="px-4 py-2.5 rounded-xl bg-[#1E3A8A] hover:bg-[#1E3A8A]/80 border border-[#00E5FF] text-white text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.2)] active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#00E5FF] ${isSearching ? "animate-spin" : ""}`} />
              <span>Actualizar</span>
            </button>
          </div>
        </div>

        {/* Address / City Form */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <MapPin className="w-4 h-4 text-[#00E5FF] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ej: New Port Richey, FL o 24799 State Road 54, Lutz, FL"
              className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#00E5FF]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as LocalScoutCategory)}
              className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-[#00E5FF]"
            >
              <option value="all_food">🍽️ Todos (Restaurantes y Cafés)</option>
              <option value="latino_restaurants">🌮 Restaurantes Latinos / Hispanos</option>
              <option value="fast_food_qsr">🍔 Comida Rápida &amp; Taquerías (TV)</option>
              <option value="cafes_bakeries">☕ Cafeterías, Panaderías &amp; Postres</option>
              <option value="service_businesses">🏪 Barberías, Car Wash &amp; Negocios</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={radiusMiles}
              onChange={(e) => setRadiusMiles(Number(e.target.value))}
              className="w-full bg-[#0A0F1A] border border-white/15 rounded-xl px-3 py-2.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-[#00E5FF]"
            >
              <option value={2}>Radio: 2 mi</option>
              <option value={5}>Radio: 5 mi</option>
              <option value={10}>Radio: 10 mi</option>
              <option value={15}>Radio: 15 mi</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isSearching || !query.trim()}
              className="w-full py-2.5 px-4 rounded-xl bg-[#00E5FF] hover:bg-[#00E5FF]/90 text-[#050811] text-xs font-mono font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>Buscar</span>
            </button>
          </div>
        </form>

        {/* Quick Florida City Chips + 1-Click Latino Search */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[10px] font-mono text-slate-500 uppercase">Zonas rápidas:</span>
          {QUICK_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => {
                setQuery(city);
                runSearch(city);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors cursor-pointer border ${
                query === city
                  ? "bg-[#00E5FF]/15 border-[#00E5FF]/50 text-[#00E5FF]"
                  : "bg-[#0A0F1A] border-white/10 text-slate-400 hover:text-white hover:border-white/25"
              }`}
            >
              {city}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setCategory("latino_restaurants");
              setOnlyLatino(false);
              runSearch(query, radiusMiles, "latino_restaurants");
            }}
            className={`px-3 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer border ${
              category === "latino_restaurants"
                ? "bg-amber-500/20 border-amber-400 text-amber-300"
                : "bg-amber-950/30 border-amber-500/40 text-amber-300 hover:bg-amber-500/20"
            }`}
          >
            🌮 Buscar Restaurantes Latinos Aquí
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-950/30 border border-red-500/40 flex items-center gap-2.5 text-xs text-red-300 font-mono">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Results Header & Quick Filters */}
      {hasSearched && !isSearching && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#070B14] border border-white/10 rounded-2xl p-4">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="text-white font-bold">
                {filteredProspects.length} negocios encontrados
              </span>
              {lastUpdated && (
                <span className="text-[10px] text-emerald-400 bg-emerald-950/50 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  Actualizado: {lastUpdated}
                </span>
              )}
            </div>
            {centerLabel && (
              <p className="text-[11px] text-slate-400 truncate max-w-xl">
                📍 Centro: {centerLabel} (Radio {radiusMiles} mi)
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyWithPhone((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-mono border transition-colors cursor-pointer ${
                onlyWithPhone
                  ? "bg-emerald-950/60 border-emerald-400 text-emerald-300"
                  : "bg-[#0A0F1A] border-white/10 text-slate-400 hover:text-white"
              }`}
            >
              📞 Con Teléfono ({withPhoneCount})
            </button>

            <button
              type="button"
              onClick={() => setOnlyNoWebsite((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-mono border transition-colors cursor-pointer ${
                onlyNoWebsite
                  ? "bg-[#1E3A8A]/60 border-[#00E5FF] text-[#00E5FF]"
                  : "bg-[#0A0F1A] border-white/10 text-slate-400 hover:text-white"
              }`}
            >
              ⚡ Sin Web ({noWebCount})
            </button>

            <button
              type="button"
              onClick={() => setOnlyLatino((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-mono border transition-colors cursor-pointer ${
                onlyLatino
                  ? "bg-amber-950/60 border-amber-400 text-amber-300"
                  : "bg-[#0A0F1A] border-white/10 text-slate-400 hover:text-white"
              }`}
            >
              🌮 Latinos ({latinoCount})
            </button>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {isSearching ? (
        <div className="p-14 rounded-2xl bg-[#070B14] border border-white/10 flex flex-col items-center justify-center gap-3 text-xs font-mono text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-[#00E5FF]" />
          <span>Escaneando restaurantes y negocios reales alrededor de &quot;{query}&quot;...</span>
        </div>
      ) : !hasSearched ? (
        <div className="p-12 rounded-2xl bg-[#070B14]/70 border border-white/10 text-center space-y-2">
          <Building2 className="w-8 h-8 text-[#00E5FF]/60 mx-auto" />
          <p className="text-sm font-bold text-white">Listo para escanear cualquier zona</p>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Presiona <strong>Buscar</strong> o selecciona una ciudad rápida arriba para listar negocios reales con dirección, teléfono y enlace directo a Google Maps.
          </p>
        </div>
      ) : filteredProspects.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#070B14] border border-white/10 text-center text-xs font-mono text-slate-400">
          No hay negocios que coincidan con esos filtros. Prueba aumentar el radio a 10 mi o desactivar algún filtro.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredProspects.map((item) => {
            const isSaving = Boolean(savingIds[item.externalId]);
            const saveState = savedIds[item.externalId];

            return (
              <div
                key={item.externalId}
                className="p-5 rounded-2xl bg-[#070B14] border border-white/10 hover:border-[#00E5FF]/40 transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  {/* Top Row: Name + Distance + Score */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-white">{item.name}</h3>
                        {item.isLatinoHint && (
                          <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-950/60 text-amber-300 border border-amber-500/40 uppercase">
                            🌮 Latino
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-slate-400 capitalize mt-0.5">
                        {item.category}
                        {item.cuisine ? ` • ${item.cuisine}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#1E3A8A]/50 text-[#00E5FF] border border-[#00E5FF]/30">
                        {item.distanceMiles} mi
                      </span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-300 border border-emerald-500/30">
                        {item.opportunityScore} pts
                      </span>
                    </div>
                  </div>

                  {/* Opportunity Pill */}
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-mono text-[#00E5FF] bg-[#00E5FF]/10 border border-[#00E5FF]/25 px-2.5 py-1 rounded-lg">
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span>{item.opportunityTag}</span>
                  </div>

                  {/* Address */}
                  <div className="flex items-start gap-2 text-xs text-slate-300 font-mono">
                    <MapPin className="w-3.5 h-3.5 text-[#00E5FF] shrink-0 mt-0.5" />
                    <a
                      href={item.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white underline decoration-slate-600 transition-colors"
                      title="Abrir en Google Maps"
                    >
                      {item.address}
                    </a>
                  </div>

                  {/* Contact Info Row */}
                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-mono">
                    {item.phone ? (
                      <a
                        href={`tel:${item.phone.replace(/[^0-9+]/g, "")}`}
                        className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-bold"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{item.phone}</span>
                      </a>
                    ) : (
                      <a
                        href={item.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-slate-400 hover:text-[#00E5FF] text-[11px]"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Ver tel. en Google Maps</span>
                      </a>
                    )}

                    {item.website && (
                      <a
                        href={item.website.startsWith("http") ? item.website : `https://${item.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#00E5FF] hover:underline text-[11px]"
                      >
                        <Globe className="w-3 h-3" />
                        <span>Sitio Web</span>
                      </a>
                    )}

                    {item.email && (
                      <a
                        href={`mailto:${item.email}`}
                        className="inline-flex items-center gap-1 text-purple-300 hover:underline text-[11px]"
                      >
                        <Mail className="w-3 h-3" />
                        <span>{item.email}</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
                  <a
                    href={item.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono text-slate-200 inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Navigation className="w-3 h-3 text-[#00E5FF]" />
                    <span>Google Maps</span>
                  </a>

                  <button
                    type="button"
                    disabled={isSaving || Boolean(saveState)}
                    onClick={() => handleSaveToCRM(item)}
                    className={`px-3.5 py-1.5 rounded-xl text-[11px] font-mono font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      saveState
                        ? "bg-emerald-950/60 border border-emerald-500/40 text-emerald-300"
                        : "bg-[#1E3A8A] hover:bg-[#1E3A8A]/80 border border-[#00E5FF] text-white"
                    }`}
                  >
                    {isSaving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : saveState ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Plus className="w-3.5 h-3.5 text-[#00E5FF]" />
                    )}
                    <span>
                      {saveState === "exists"
                        ? "Ya en CRM"
                        : saveState === "saved"
                        ? "Guardado en CRM"
                        : "Guardar en CRM"}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
