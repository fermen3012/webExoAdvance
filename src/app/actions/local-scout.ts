"use server";

import { isServerAdminAuthenticated } from "@/app/actions/auth";
import { createAdminServiceClient } from "@/lib/supabase/server";

export type LocalScoutCategory =
  | "all_food"
  | "fast_food_qsr"
  | "cafes_bakeries"
  | "service_businesses";

export interface LocalScoutProspect {
  externalId: string;
  name: string;
  category: string;
  cuisine: string | null;
  address: string;
  city: string;
  phone: string | null;
  website: string | null;
  email: string | null;
  lat: number;
  lon: number;
  distanceMiles: number;
  opportunityTag: string;
  opportunityScore: number;
  isLatinoHint: boolean;
  googleMapsUrl: string;
}

export interface LocalScoutSearchParams {
  query: string;
  radiusMiles?: number;
  category?: LocalScoutCategory;
}

export interface LocalScoutSearchResult {
  success: boolean;
  centerLabel?: string;
  centerLat?: number;
  centerLon?: number;
  searchedAt: string;
  prospects: LocalScoutProspect[];
  error?: string;
}

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

function haversineMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 3958.8; // Earth radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function buildOverpassQuery(
  lat: number,
  lon: number,
  radiusMeters: number,
  category: LocalScoutCategory
): string {
  let filters = "";

  if (category === "fast_food_qsr") {
    filters = `
      nwr["amenity"~"^(fast_food|food_court|restaurant)$"]["name"](around:${radiusMeters},${lat},${lon});
    `;
  } else if (category === "cafes_bakeries") {
    filters = `
      nwr["amenity"~"^(cafe|ice_cream)$"]["name"](around:${radiusMeters},${lat},${lon});
      nwr["shop"~"^(bakery|coffee|pastry|confectionery)$"]["name"](around:${radiusMeters},${lat},${lon});
    `;
  } else if (category === "service_businesses") {
    filters = `
      nwr["shop"~"^(hairdresser|beauty|barber|car_repair|deli|butcher|convenience)$"]["name"](around:${radiusMeters},${lat},${lon});
      nwr["amenity"~"^(car_wash|bar|pub)$"]["name"](around:${radiusMeters},${lat},${lon});
    `;
  } else {
    // all_food: restaurants, fast food, cafes, bakeries, bars
    filters = `
      nwr["amenity"~"^(restaurant|fast_food|cafe|bar|ice_cream|food_court)$"]["name"](around:${radiusMeters},${lat},${lon});
      nwr["shop"~"^(bakery|coffee|deli)$"]["name"](around:${radiusMeters},${lat},${lon});
    `;
  }

  return `[out:json][timeout:18];(${filters});out center 120;`;
}

function detectLatinoBusiness(name: string, cuisine: string | null): boolean {
  const combined = `${name} ${cuisine || ""}`.toLowerCase();
  const keywords = [
    "taco",
    "taqueria",
    "taquería",
    "mexican",
    "cuban",
    "cubano",
    "latino",
    "latina",
    "colombian",
    "arepa",
    "empanada",
    "pupusa",
    "salvador",
    "peruvian",
    "ceviche",
    "churrasc",
    "mofongo",
    "boricua",
    "puerto",
    "dominican",
    "venezuel",
    "burrito",
    "cantina",
    "bodega",
    "panaderia",
    "panadería",
    "pollo",
    "asado",
    "mariscos",
    "birria",
    "guac",
    "sabor",
    "rancho",
    "hacienda",
    "el ",
    "la ",
    "los ",
    "las ",
    "mi ",
    "don ",
    "doña ",
  ];
  return keywords.some((kw) => combined.includes(kw));
}

function computeOpportunity(
  amenityOrShop: string,
  hasPhone: boolean,
  hasWebsite: boolean,
  isLatino: boolean
): { tag: string; score: number } {
  let score = 70;
  if (!hasWebsite) score += 15;
  if (hasPhone) score += 8;
  if (["fast_food", "food_court", "cafe", "bakery", "ice_cream"].includes(amenityOrShop)) {
    score += 7;
  }
  if (isLatino) score += 5;

  const clampedScore = Math.min(99, score);

  if (!hasWebsite) {
    return { tag: "Sin Web — Alta Oportunidad Menú Digital & QR", score: clampedScore };
  }
  if (["fast_food", "food_court", "bakery", "cafe", "ice_cream"].includes(amenityOrShop)) {
    return { tag: "Mostrador Rápido — Ideal Pantallas TV & Kiosko", score: clampedScore };
  }
  if (isLatino) {
    return { tag: "Restaurante Latino — Alto Fit Menú Digital + OrderPoint", score: clampedScore };
  }
  return { tag: "Candidato Menú Digital TV & POS 0% Comisión", score: clampedScore };
}

/**
 * Geocodes a city or street address and fetches real nearby restaurants/businesses
 * that are strong candidates for Digital Menus, TV Boards, and OrderPoint POS.
 */
export async function searchNearbyProspectsAction(
  params: LocalScoutSearchParams
): Promise<LocalScoutSearchResult> {
  const searchedAt = new Date().toISOString();
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) {
    return {
      success: false,
      searchedAt,
      prospects: [],
      error: "Unauthorized admin session.",
    };
  }

  const rawQuery = (params.query || "").trim();
  if (!rawQuery) {
    return {
      success: false,
      searchedAt,
      prospects: [],
      error: "Ingresa una ciudad o dirección (ej. New Port Richey, FL).",
    };
  }

  const radiusMiles = Math.min(Math.max(Number(params.radiusMiles) || 5, 1), 20);
  const radiusMeters = Math.round(radiusMiles * 1609.34);
  const category: LocalScoutCategory = params.category || "all_food";

  try {
    // 1. Geocode City or Street Address via OpenStreetMap Nominatim
    const geoUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&q=${encodeURIComponent(rawQuery)}`;
    const geoRes = await fetch(geoUrl, {
      headers: {
        "User-Agent": "ExoAdvanceCRM/1.0 (contact@exoadvancellc.com)",
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!geoRes.ok) {
      return {
        success: false,
        searchedAt,
        prospects: [],
        error: `Error al localizar la dirección (HTTP ${geoRes.status}). Intenta con ciudad y estado, ej: Tampa, FL.`,
      };
    }

    const geoData = (await geoRes.json()) as Array<{
      lat: string;
      lon: string;
      display_name: string;
      address?: { city?: string; town?: string; village?: string; state?: string };
    }>;

    if (!geoData || geoData.length === 0) {
      return {
        success: false,
        searchedAt,
        prospects: [],
        error: `No encontramos la ubicación "${rawQuery}". Prueba agregando el estado (ej. "New Port Richey, FL").`,
      };
    }

    const center = geoData[0];
    const centerLat = parseFloat(center.lat);
    const centerLon = parseFloat(center.lon);
    const fallbackCity =
      center.address?.city ||
      center.address?.town ||
      center.address?.village ||
      rawQuery.split(",")[0].trim();
    const fallbackState = center.address?.state || "FL";

    // 2. Query Nearby Real Businesses via Overpass API (with automatic mirror fallback)
    const overpassQuery = buildOverpassQuery(centerLat, centerLon, radiusMeters, category);
    let elements: Array<{
      type: string;
      id: number;
      lat?: number;
      lon?: number;
      center?: { lat: number; lon: number };
      tags?: Record<string, string>;
    }> | null = null;

    let lastError = "";
    for (const endpoint of OVERPASS_ENDPOINTS) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 14000);

        const ovRes = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "User-Agent": "ExoAdvanceCRM/1.0 (contact@exoadvancellc.com)",
          },
          body: `data=${encodeURIComponent(overpassQuery)}`,
          signal: controller.signal,
          cache: "no-store",
        });

        clearTimeout(timeoutId);

        if (ovRes.ok) {
          const ovJson = (await ovRes.json()) as { elements?: typeof elements };
          elements = ovJson.elements || [];
          break;
        } else {
          lastError = `HTTP ${ovRes.status}`;
        }
      } catch (err: unknown) {
        lastError = err instanceof Error ? err.message : "Timeout";
      }
    }

    if (elements === null) {
      return {
        success: false,
        searchedAt,
        prospects: [],
        error: `El servidor de mapas estuvo ocupado (${lastError}). Pulsa "Actualizar" para reintentar.`,
      };
    }

    // 3. Deduplicate & Format Results
    const seenKeys = new Set<string>();
    const prospects: LocalScoutProspect[] = [];

    for (const el of elements) {
      const tags = el.tags || {};
      const name = (tags.name || "").trim();
      if (!name) continue;

      const lat = el.lat ?? el.center?.lat;
      const lon = el.lon ?? el.center?.lon;
      if (lat === undefined || lon === undefined) continue;

      const dedupeKey = `${name.toLowerCase()}-${Math.round(lat * 1000)}-${Math.round(lon * 1000)}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      const streetNum = tags["addr:housenumber"] || "";
      const streetName = tags["addr:street"] || "";
      const city = tags["addr:city"] || fallbackCity;
      const state = tags["addr:state"] || fallbackState;
      const postcode = tags["addr:postcode"] || "";

      const streetLine = [streetNum, streetName].filter(Boolean).join(" ");
      const cityStateZip = [city, state, postcode].filter(Boolean).join(", ");
      const address = streetLine
        ? `${streetLine}, ${cityStateZip}`
        : `${cityStateZip} (Ver pin exacto en Google Maps)`;

      const phone = (tags.phone || tags["contact:phone"] || "").trim() || null;
      const website = (tags.website || tags["contact:website"] || tags.url || "").trim() || null;
      const email = (tags.email || tags["contact:email"] || "").trim() || null;
      const rawCategory = tags.amenity || tags.shop || "restaurant";
      const cuisine = tags.cuisine
        ? tags.cuisine.replace(/;/g, " • ").replace(/_/g, " ")
        : null;

      const distanceMiles = haversineMiles(centerLat, centerLon, lat, lon);
      const isLatinoHint = detectLatinoBusiness(name, cuisine);
      const opp = computeOpportunity(rawCategory, Boolean(phone), Boolean(website), isLatinoHint);

      const mapsQuery = streetLine ? `${name} ${streetLine} ${city}` : `${name} ${lat},${lon}`;

      prospects.push({
        externalId: `${el.type}-${el.id}`,
        name,
        category: rawCategory.replace(/_/g, " "),
        cuisine,
        address,
        city,
        phone,
        website,
        email,
        lat,
        lon,
        distanceMiles,
        opportunityTag: opp.tag,
        opportunityScore: opp.score,
        isLatinoHint,
        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`,
      });
    }

    // Prioritize businesses with contact info or closest distance
    prospects.sort((a, b) => {
      const aHasContact = a.phone || a.email || a.website ? 1 : 0;
      const bHasContact = b.phone || b.email || b.website ? 1 : 0;
      if (bHasContact !== aHasContact) return bHasContact - aHasContact;
      return a.distanceMiles - b.distanceMiles;
    });

    return {
      success: true,
      centerLabel: center.display_name,
      centerLat,
      centerLon,
      searchedAt,
      prospects: prospects.slice(0, 80),
    };
  } catch (err: unknown) {
    return {
      success: false,
      searchedAt,
      prospects: [],
      error: err instanceof Error ? err.message : "Error inesperado buscando negocios cercanos.",
    };
  }
}

/**
 * Saves a discovered local prospect directly into public.brain_leads in ExoadvanceSite.
 */
export async function saveScoutedProspectToCRM(
  prospect: LocalScoutProspect
): Promise<{ success: boolean; alreadyExists?: boolean; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) {
    return { success: false, error: "Unauthorized admin session." };
  }

  try {
    const supabase = createAdminServiceClient();

    // Prevent duplicates by company name
    const { data: existing } = await supabase
      .from("brain_leads")
      .select("id")
      .ilike("company", prospect.name)
      .limit(1)
      .maybeSingle();

    if (existing) {
      return { success: true, alreadyExists: true };
    }

    const fallbackSlug = prospect.name.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const resolvedEmail = prospect.email || `contact@${fallbackSlug || "restaurant"}.local`;

    const { error } = await supabase.from("brain_leads").insert({
      full_name: "Owner / Manager",
      company: prospect.name,
      email: resolvedEmail,
      phone: prospect.phone,
      service: "Digital Menu Boards & OrderPoint POS",
      message: `Prospecto detectado por Local Radar (${prospect.distanceMiles} mi). ${prospect.opportunityTag}. Dirección: ${prospect.address}. ${prospect.website ? `Web: ${prospect.website}` : "Sin sitio web listado."}`,
      source: prospect.isLatinoHint ? "local_radar_latino" : "local_radar_scout",
      status: "new",
      notes: `Dirección: ${prospect.address} | Categoría: ${prospect.category}${prospect.cuisine ? ` (${prospect.cuisine})` : ""} | Score: ${prospect.opportunityScore}/100 | Google Maps: ${prospect.googleMapsUrl}`,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, alreadyExists: false };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save prospect to CRM.",
    };
  }
}
