"use server";

import { isServerAdminAuthenticated } from "@/app/actions/auth";
import { createAdminServiceClient } from "@/lib/supabase/server";

export type LocalScoutCategory =
  | "all_food"
  | "latino_restaurants"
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
  dataSource?: string;
  error?: string;
}

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

const LATINO_KEYWORDS = [
  "taco",
  "taqueria",
  "taquería",
  "mexican",
  "cuban",
  "cubano",
  "latino",
  "latina",
  "latin",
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
  "cocina",
  "fiesta",
  "jalisco",
  "oaxaca",
  "guadalajara",
  "azteca",
  "maya",
  "inca",
  "habana",
  "havana",
  "caribe",
  "caribbean",
  "spanish",
  "argentin",
  "brazil",
  "el ",
  "la ",
  "los ",
  "las ",
  "mi ",
  "don ",
  "doña ",
];

function haversineMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 3958.8;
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
  // Use lightweight node + way queries (skipping expensive relation scans) for speed & reliability
  let filters = "";

  if (category === "latino_restaurants") {
    filters = `
      node["amenity"~"^(restaurant|fast_food|cafe|food_court|bar)$"]["cuisine"~"mexican|latin|cuban|colombian|peruvian|venezuelan|salvadoran|puerto_rican|dominican|argentinian|brazilian|tex-mex|spanish|caribbean|tacos|empanada",i](around:${radiusMeters},${lat},${lon});
      way["amenity"~"^(restaurant|fast_food|cafe|food_court|bar)$"]["cuisine"~"mexican|latin|cuban|colombian|peruvian|venezuelan|salvadoran|puerto_rican|dominican|argentinian|brazilian|tex-mex|spanish|caribbean|tacos|empanada",i](around:${radiusMeters},${lat},${lon});
      node["amenity"~"^(restaurant|fast_food|cafe)$"]["name"~"taco|taqueria|mexic|cuban|latin|colomb|peruv|venez|arepa|empanada|pupusa|burrito|cantina|pollo|churrasc|birria|guac|sabor|rancho|hacienda|cocina|jalisco|habana|havana|mofongo|boricua|mariscos",i](around:${radiusMeters},${lat},${lon});
      way["amenity"~"^(restaurant|fast_food|cafe)$"]["name"~"taco|taqueria|mexic|cuban|latin|colomb|peruv|venez|arepa|empanada|pupusa|burrito|cantina|pollo|churrasc|birria|guac|sabor|rancho|hacienda|cocina|jalisco|habana|havana|mofongo|boricua|mariscos",i](around:${radiusMeters},${lat},${lon});
    `;
  } else if (category === "fast_food_qsr") {
    filters = `
      node["amenity"~"^(fast_food|food_court|restaurant)$"]["name"](around:${radiusMeters},${lat},${lon});
      way["amenity"~"^(fast_food|food_court|restaurant)$"]["name"](around:${radiusMeters},${lat},${lon});
    `;
  } else if (category === "cafes_bakeries") {
    filters = `
      node["amenity"~"^(cafe|ice_cream)$"]["name"](around:${radiusMeters},${lat},${lon});
      way["amenity"~"^(cafe|ice_cream)$"]["name"](around:${radiusMeters},${lat},${lon});
      node["shop"~"^(bakery|coffee|pastry)$"]["name"](around:${radiusMeters},${lat},${lon});
      way["shop"~"^(bakery|coffee|pastry)$"]["name"](around:${radiusMeters},${lat},${lon});
    `;
  } else if (category === "service_businesses") {
    filters = `
      node["shop"~"^(hairdresser|beauty|barber|car_repair|deli|butcher)$"]["name"](around:${radiusMeters},${lat},${lon});
      way["shop"~"^(hairdresser|beauty|barber|car_repair|deli|butcher)$"]["name"](around:${radiusMeters},${lat},${lon});
      node["amenity"~"^(car_wash|bar|pub)$"]["name"](around:${radiusMeters},${lat},${lon});
    `;
  } else {
    filters = `
      node["amenity"~"^(restaurant|fast_food|cafe|bar|ice_cream|food_court)$"]["name"](around:${radiusMeters},${lat},${lon});
      way["amenity"~"^(restaurant|fast_food|cafe|bar|ice_cream|food_court)$"]["name"](around:${radiusMeters},${lat},${lon});
      node["shop"~"^(bakery|coffee|deli)$"]["name"](around:${radiusMeters},${lat},${lon});
    `;
  }

  return `[out:json][timeout:12];(${filters});out center 120;`;
}

const CORPORATE_CHAIN_BLOCKLIST = [
  "taco bell",
  "chipotle",
  "chili's",
  "mcdonald's",
  "burger king",
  "wendy's",
  "subway",
  "starbucks",
  "dunkin'",
  "dunkin",
  "domino's",
  "pizza hut",
  "papa john's",
  "little caesars",
  "kfc",
  "popeyes",
  "chick-fil-a",
  "arby's",
  "sonic drive-in",
  "panera bread",
  "applebee's",
  "olive garden",
  "outback steakhouse",
  "panda express",
  "moe's southwest",
  "qdoba",
  "del taco",
  "tijuana flats",
  "waffle house",
  "denny's",
  "ihop",
  "dairy queen",
  "five guys",
  "jersey mike's",
  "jimmy john's",
  "firehouse subs",
  "zaxby's",
  "culver's",
  "checkers",
  "hardee's",
  "krispy kreme",
  "baskin-robbins",
];

function isNationalChain(name: string): boolean {
  const lower = name.toLowerCase();
  return CORPORATE_CHAIN_BLOCKLIST.some((chain) => lower.includes(chain));
}

function detectLatinoBusiness(name: string, cuisine: string | null): boolean {
  const combined = `${name} ${cuisine || ""}`.toLowerCase();
  return LATINO_KEYWORDS.some((kw) => combined.includes(kw));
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

  if (isLatino && !hasWebsite) {
    return { tag: "Restaurante Latino Sin Web — Prioridad #1 Menú Digital", score: clampedScore };
  }
  if (isLatino) {
    return { tag: "Restaurante Latino — Alto Fit Menú Digital + OrderPoint", score: clampedScore };
  }
  if (!hasWebsite) {
    return { tag: "Sin Web — Alta Oportunidad Menú Digital & QR", score: clampedScore };
  }
  if (["fast_food", "food_court", "bakery", "cafe", "ice_cream"].includes(amenityOrShop)) {
    return { tag: "Mostrador Rápido — Ideal Pantallas TV & Kiosko", score: clampedScore };
  }
  return { tag: "Candidato Menú Digital TV & OrderPoint (Kiosko/Meseras)", score: clampedScore };
}

/**
 * Fallback live search using Photon (Komoot) + Nominatim bounded POI search (100% JSON, zero XML).
 */
async function fetchFallbackNearbyPOIs(
  centerLat: number,
  centerLon: number,
  radiusMiles: number,
  category: LocalScoutCategory,
  fallbackCity: string,
  fallbackState: string
): Promise<LocalScoutProspect[]> {
  const searchTerms =
    category === "latino_restaurants"
      ? ["mexican restaurant", "tacos", "cuban restaurant", "latin restaurant"]
      : category === "cafes_bakeries"
      ? ["bakery", "cafe", "coffee"]
      : category === "service_businesses"
      ? ["barber", "car wash", "deli"]
      : ["restaurant", "pizza", "tacos", "cafe"];

  // Compute bounding box around centerLat/centerLon
  const latDelta = radiusMiles / 69.0;
  const lonDelta = radiusMiles / (69.0 * Math.max(0.2, Math.cos((centerLat * Math.PI) / 180)));
  const minLon = (centerLon - lonDelta).toFixed(5);
  const maxLon = (centerLon + lonDelta).toFixed(5);
  const minLat = (centerLat - latDelta).toFixed(5);
  const maxLat = (centerLat + latDelta).toFixed(5);

  const collected: LocalScoutProspect[] = [];
  const seen = new Set<string>();

  await Promise.all(
    searchTerms.map(async (term) => {
      try {
        const controller = new AbortController();
        const tid = setTimeout(() => controller.abort(), 8000);
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&extratags=1&bounded=1&viewbox=${minLon},${maxLat},${maxLon},${minLat}&limit=25&q=${encodeURIComponent(term)}`;
        const res = await fetch(url, {
          headers: {
            "User-Agent": "ExoAdvanceCRM/1.0 (contact@exoadvancellc.com)",
            Accept: "application/json",
          },
          signal: controller.signal,
          cache: "no-store",
        });
        clearTimeout(tid);

        if (!res.ok) return;
        const text = await res.text();
        if (text.trimStart().startsWith("<")) return;

        const rows = JSON.parse(text) as Array<{
          place_id: number;
          name?: string;
          display_name: string;
          lat: string;
          lon: string;
          type?: string;
          address?: Record<string, string>;
          extratags?: Record<string, string>;
        }>;

        for (const r of rows) {
          const name = (r.name || r.display_name.split(",")[0] || "").trim();
          if (!name || isNationalChain(name)) continue;
          const lat = parseFloat(r.lat);
          const lon = parseFloat(r.lon);
          const dist = haversineMiles(centerLat, centerLon, lat, lon);
          if (dist > radiusMiles * 1.15) continue;

          const key = `${name.toLowerCase()}-${Math.round(lat * 1000)}`;
          if (seen.has(key)) continue;
          seen.add(key);

          const addr = r.address || {};
          const extra = r.extratags || {};
          const streetLine = [addr.house_number, addr.road].filter(Boolean).join(" ");
          const city = addr.city || addr.town || addr.village || fallbackCity;
          const state = addr.state || fallbackState;
          const postcode = addr.postcode || "";
          const address = streetLine
            ? `${streetLine}, ${[city, state, postcode].filter(Boolean).join(", ")}`
            : r.display_name.split(",").slice(1, 4).join(",").trim() || `${city}, ${state}`;

          const phone = (extra.phone || extra["contact:phone"] || "").trim() || null;
          const website = (extra.website || extra["contact:website"] || extra.url || "").trim() || null;
          const email = (extra.email || extra["contact:email"] || "").trim() || null;
          const cuisine = extra.cuisine ? extra.cuisine.replace(/;/g, " • ").replace(/_/g, " ") : null;
          const rawCat = r.type || "restaurant";
          const isLatinoHint = category === "latino_restaurants" || detectLatinoBusiness(name, cuisine);
          const opp = computeOpportunity(rawCat, Boolean(phone), Boolean(website), isLatinoHint);
          const mapsQuery = streetLine ? `${name} ${streetLine} ${city}` : `${name} ${city}`;

          collected.push({
            externalId: `nom-${r.place_id}`,
            name,
            category: rawCat.replace(/_/g, " "),
            cuisine,
            address,
            city,
            phone,
            website,
            email,
            lat,
            lon,
            distanceMiles: dist,
            opportunityTag: opp.tag,
            opportunityScore: opp.score,
            isLatinoHint,
            googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`,
          });
        }
      } catch {
        // Ignore single term fallback timeout
      }
    })
  );

  return collected;
}

/**
 * Geocodes a city or street address and fetches real nearby restaurants/businesses
 * with resilient JSON validation and automatic multi-provider fallback.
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
    // 1. Geocode City or Street Address via Nominatim (with strict JSON guard)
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

    const geoText = await geoRes.text();
    if (geoText.trimStart().startsWith("<")) {
      return {
        success: false,
        searchedAt,
        prospects: [],
        error: "El servicio de geolocalización respondió temporalmente ocupado. Pulsa Actualizar en unos segundos.",
      };
    }

    const geoData = JSON.parse(geoText) as Array<{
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

    // 2. Primary Search: Overpass API with strict XML/HTML guard across mirrors
    type OverpassElement = {
      type: string;
      id: number;
      lat?: number;
      lon?: number;
      center?: { lat: number; lon: number };
      tags?: Record<string, string>;
    };
    const overpassQuery = buildOverpassQuery(centerLat, centerLon, radiusMeters, category);
    let elements: OverpassElement[] | null = null;

    for (const endpoint of OVERPASS_ENDPOINTS) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 11000);

        const ovRes = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "application/json",
            "User-Agent": "ExoAdvanceCRM/1.0 (contact@exoadvancellc.com)",
          },
          body: `data=${encodeURIComponent(overpassQuery)}`,
          signal: controller.signal,
          cache: "no-store",
        });

        clearTimeout(timeoutId);

        if (!ovRes.ok) continue;

        const rawText = await ovRes.text();
        // Guard against Overpass returning XML/HTML error pages with HTTP 200
        if (!rawText || rawText.trimStart().startsWith("<")) {
          continue;
        }

        const ovJson = JSON.parse(rawText) as { elements?: OverpassElement[] };
        if (Array.isArray(ovJson.elements)) {
          elements = ovJson.elements;
          break;
        }
      } catch {
        // Try next mirror silently
      }
    }

    const prospects: LocalScoutProspect[] = [];
    let dataSource = "Overpass Live";

    if (elements && elements.length > 0) {
      const seenKeys = new Set<string>();

      for (const el of elements) {
        const tags = el.tags || {};
        const name = (tags.name || "").trim();
        if (!name || isNationalChain(name)) continue;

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
        const isLatinoHint = category === "latino_restaurants" || detectLatinoBusiness(name, cuisine);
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
    } else {
      // 3. Automatic Zero-XML JSON Fallback (Nominatim Bounded POI Search)
      dataSource = "Nominatim Fallback Live";
      const fallbackItems = await fetchFallbackNearbyPOIs(
        centerLat,
        centerLon,
        radiusMiles,
        category,
        fallbackCity,
        fallbackState
      );
      prospects.push(...fallbackItems);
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
      dataSource,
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
      service: "Dynamic Digital Menu Boards & OrderPoint",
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
