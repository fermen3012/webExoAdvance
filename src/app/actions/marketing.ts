"use server";

import { createAdminServiceClient } from "@/lib/supabase/server";
import { isServerAdminAuthenticated } from "@/app/actions/auth";
import { Database, Json } from "@/lib/supabase/types";

export type BrainMarketingCampaignRow =
  Database["public"]["Tables"]["brain_marketing_campaigns"]["Row"];

export type MarketingServiceSlug =
  | "orderpoint"
  | "digital-menu-boards"
  | "exokronos"
  | "landing-pages"
  | "florida-llc";

export type MarketingChannel =
  | "facebook_ads"
  | "instagram_reels"
  | "whatsapp_broadcast"
  | "google_ads";

export type MarketingLanguage = "en" | "es" | "bilingual";

export interface AdCopyVariant {
  angle: string;
  headline: string;
  primaryText: string;
  ctaButton: string;
  audienceTip: string;
  visualPrompt: string;
}

export interface ReelScript {
  title: string;
  hook0to3s: string;
  demo3to20s: string;
  cta20to30s: string;
  onScreenText: string;
}

export interface FollowupTouch {
  dayLabel: string;
  goal: string;
  message: string;
}

export interface GeneratedMarketingKit {
  utmUrl: string;
  adCopies: AdCopyVariant[];
  reelScript: ReelScript;
  followupSequence: FollowupTouch[];
  usedAi: boolean;
}

const SERVICE_CATALOG: Record<
  MarketingServiceSlug,
  {
    nameEn: string;
    nameEs: string;
    path: string;
    truthRule: string;
    defaultAudienceEn: string;
    defaultAudienceEs: string;
  }
> = {
  orderpoint: {
    nameEn: "OrderPoint — Self-Service Kiosk & Kitchen Routing Tool",
    nameEs: "OrderPoint — Kiosko Autoservicio y Envío Directo a Cocina",
    path: "/orderpoint",
    truthRule:
      "CRITICAL: OrderPoint is NOT a Point of Sale (POS) and does NOT process payments or billing. It is a restaurant operations tool: self-service kiosk, waitstaff mobile ordering, direct kitchen routing (KDS/printer), and integrates via API with Toast or Clover.",
    defaultAudienceEn: "Restaurant owners, taquerías, cafés & quick-service managers (10-20 mi radius)",
    defaultAudienceEs: "Dueños de restaurantes, taquerías, cafeterías y food trucks (radio 10-20 millas)",
  },
  "digital-menu-boards": {
    nameEn: "Dynamic Digital Menu Boards (TV + Mobile App)",
    nameEs: "Menú Digital Dinámico en Pantallas TV (Controlado desde App)",
    path: "/digital-menu-boards",
    truthRule:
      "Any TV becomes a dynamic menu board updated live from the owner's phone app—no reprinting menus.",
    defaultAudienceEn: "Restaurants, bakeries, cafés & pizzerias with counter TVs",
    defaultAudienceEs: "Restaurantes, panaderías, cafeterías y pizzerías con pantallas en mostrador",
  },
  exokronos: {
    nameEn: "ExoKronos — Employee Time & Attendance Control",
    nameEs: "ExoKronos — Control Digital de Horas de Empleados",
    path: "/exokronos",
    truthRule:
      "Simple digital clock-in/out from phone or tablet, live attendance, overtime tracking, and payroll-ready reports for any company.",
    defaultAudienceEn: "Restaurants, construction crews, cleaning companies, retail & warehouses",
    defaultAudienceEs: "Restaurantes, contratistas, compañías de limpieza, oficinas y bodegas",
  },
  "landing-pages": {
    nameEn: "High-Converting Landing Pages (Mobile-First + WhatsApp)",
    nameEs: "Landing Pages de Alta Conversión (Móvil + WhatsApp + SEO)",
    path: "/landing-pages",
    truthRule:
      "Fast mobile-first websites designed to hook visitors in 5 seconds and convert into direct WhatsApp leads + Google SEO.",
    defaultAudienceEn: "Local business owners, contractors, restaurants & service providers",
    defaultAudienceEs: "Dueños de negocios locales, contratistas, restaurantes y emprendedores",
  },
  "florida-llc": {
    nameEn: "Florida LLC Formation & Launch Guidance",
    nameEs: "Apertura de LLC en Florida (Sunbiz + Guía EIN)",
    path: "/florida-llc",
    truthRule:
      "Official Florida LLC registration filing (Sunbiz), name check, and step-by-step EIN guidance in English & Spanish.",
    defaultAudienceEn: "Entrepreneurs, freelancers, food truck & new business owners in Florida",
    defaultAudienceEs: "Emprendedores latinos, contratistas y nuevos dueños de negocio en Florida",
  },
};

function sanitizeSlugToken(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
}

function buildUtmUrl(
  serviceSlug: MarketingServiceSlug,
  channel: MarketingChannel,
  targetCity: string,
  campaignName?: string
): string {
  const base = "https://www.exoadvancellc.com";
  const path = SERVICE_CATALOG[serviceSlug]?.path || "/";
  const sourceMap: Record<MarketingChannel, string> = {
    facebook_ads: "facebook",
    instagram_reels: "instagram",
    whatsapp_broadcast: "whatsapp",
    google_ads: "google",
  };
  const mediumMap: Record<MarketingChannel, string> = {
    facebook_ads: "paid_social",
    instagram_reels: "reels_social",
    whatsapp_broadcast: "direct_message",
    google_ads: "cpc",
  };
  const campaignToken = sanitizeSlugToken(
    campaignName || `${serviceSlug}_${targetCity}`
  );
  const params = new URLSearchParams({
    utm_source: sourceMap[channel] || "facebook",
    utm_medium: mediumMap[channel] || "paid_social",
    utm_campaign: campaignToken || serviceSlug,
  });
  return `${base}${path}?${params.toString()}`;
}

function buildFallbackKit(params: {
  serviceSlug: MarketingServiceSlug;
  channel: MarketingChannel;
  targetCity: string;
  language: MarketingLanguage;
  campaignName?: string;
}): GeneratedMarketingKit {
  const { serviceSlug, channel, targetCity, language, campaignName } = params;
  const svc = SERVICE_CATALOG[serviceSlug];
  const utmUrl = buildUtmUrl(serviceSlug, channel, targetCity, campaignName);
  const isEs = language === "es";
  const isBi = language === "bilingual";
  const city = targetCity.trim() || "Tampa Bay, FL";

  const adCopiesByService: Record<MarketingServiceSlug, AdCopyVariant[]> = {
    orderpoint: [
      {
        angle: isEs ? "Velocidad a Cocina + Toast/Clover API" : "Kitchen Speed + Toast/Clover API",
        headline: isEs
          ? `¿Filas largas en tu restaurante en ${city}?`
          : `Long lines at your ${city} restaurant?`,
        primaryText: isEs
          ? `Agrega un Kiosko Autoservicio OrderPoint conectado por API a tu Toast o Clover (NO es un POS: no cambia tu caja actual). Tus clientes ordenan solos y cada plato llega al instante a cocina.\n\n✅ Demo en vivo de 10 min en ${city}\n📲 WhatsApp directo: (727) 307-2089\n👉 ${utmUrl}`
          : isBi
          ? `Keep your Toast or Clover POS — add OrderPoint self-service kiosks & waitstaff ordering! Dishes go straight to the kitchen in milliseconds.\n\n✅ 10-min live demo in ${city} (EN / ES)\n📲 WhatsApp: (727) 307-2089\n👉 ${utmUrl}`
          : `Keep your current Toast or Clover POS — add OrderPoint self-service kiosks and mobile waitstaff ordering. Every dish goes straight to your kitchen with zero bottlenecks.\n\n✅ 10-min live demo in ${city}\n📲 WhatsApp: (727) 307-2089\n👉 ${utmUrl}`,
        ctaButton: isEs ? "Enviar mensaje" : "Send Message",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: `Split screen photo of a busy restaurant counter in ${city} with a sleek 11-inch touchscreen self-service kiosk and a kitchen screen displaying incoming dishes clearly.`,
      },
      {
        angle: isEs ? "Cero errores de meseros" : "Zero Order Mistakes",
        headline: isEs
          ? "Meseros más rápidos, cocina sin errores"
          : "Faster Servers. Zero Kitchen Mistakes.",
        primaryText: isEs
          ? `Con OrderPoint tus meseros toman la orden desde cualquier iPhone o Android en la mesa y el ticket sale directo en cocina. Funciona junto a tu caja actual.\n\nPrueba presencial en ${city} 👉 (727) 307-2089`
          : `Servers take table orders on any phone and send dishes straight to the kitchen—working smoothly alongside Toast or Clover via API. Book a 10-min demo in ${city}: (727) 307-2089`,
        ctaButton: isEs ? "Más información" : "Learn More",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "Waitstaff holding a smartphone tableside tapping a clean dark-blue ordering interface while chefs plate food in background.",
      },
      {
        angle: isEs ? "Ticket promedio +22%" : "+22% Higher Average Ticket",
        headline: isEs
          ? "Sube tus ventas con combos visuales en kiosko"
          : "Boost Combo Sales with Visual Kiosk Upsells",
        primaryText: isEs
          ? `Los clientes que ordenan en kiosko agregan más bebidas y extras. OrderPoint es tu herramienta de control y kiosko (sin cambiar tu procesador).\n\nEscríbenos hoy: ${utmUrl}`
          : `Guests customize combos and add sides automatically on OrderPoint's 11" kiosk—while you keep your existing checkout. See it live in ${city}: ${utmUrl}`,
        ctaButton: isEs ? "Cotizar ahora" : "Get Quote",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "Close-up of a restaurant customer tapping 'Add Drink & Fries' on a bright 11-inch Samsung kiosk stand.",
      },
    ],
    "digital-menu-boards": [
      {
        angle: isEs ? "Actualiza precios desde tu celular" : "Update Prices from Your Phone",
        headline: isEs
          ? `Cambia precios de tu menú TV en segundos (${city})`
          : `Update Your TV Menu Prices in Seconds (${city})`,
        primaryText: isEs
          ? `¿Sigues pagando por reimprimir menús cada vez que suben los precios? Convierte cualquier TV en un Menú Digital Dinámico que controlas desde una app en tu teléfono.\n\n✅ Instalación llave en mano en ${city}\n📲 WhatsApp: (727) 307-2089\n👉 ${utmUrl}`
          : `Stop reprinting menus every time prices change. Turn any TV into a Dynamic Digital Menu Board you update live from your phone.\n\n✅ Turnkey install in ${city}\n📲 WhatsApp: (727) 307-2089\n👉 ${utmUrl}`,
        ctaButton: isEs ? "Enviar mensaje" : "Send Message",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: `Three crisp wall-mounted restaurant TV screens showing vibrant food photography and prices, with a hand holding a phone updating a price in real time.`,
      },
      {
        angle: isEs ? "Desayuno / Almuerzo / Cena automático" : "Auto Breakfast / Lunch / Dinner Switch",
        headline: isEs
          ? "Menú automático según la hora del día"
          : "Menus That Switch Automatically All Day",
        primaryText: isEs
          ? `Programa tus pantallas para mostrar Desayuno, Almuerzo y Cena automáticamente + menú QR sincronizado. Atención bilingüe en ${city}: (727) 307-2089.`
          : `Schedule Breakfast, Lunch & Dinner boards to switch automatically on all your TVs, synced with your QR menu. Local install in ${city}: ${utmUrl}`,
        ctaButton: isEs ? "Ver demo" : "Learn More",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "Modern café counter with glowing digital menu boards transitioning from breakfast coffee to lunch specials.",
      },
      {
        angle: isEs ? "Más ventas visuales" : "Eye-Catching Food Visuals",
        headline: isEs
          ? "Haz que tus platillos se vendan solos en pantalla"
          : "Make Your Best Dishes Stand Out on Screen",
        primaryText: isEs
          ? `Destaca tus especiales del día en alta definición y vende más combos sin esfuerzo. Cotiza tu instalación en ${city}: ${utmUrl}`
          : `Highlight daily specials and high-margin combos on bright TV menu boards. Message us for a fast quote in ${city}: (727) 307-2089`,
        ctaButton: isEs ? "Cotizar ahora" : "Get Quote",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "High-contrast digital TV menu board displaying tacos, burgers, and combo pricing in sharp editorial layout.",
      },
    ],
    exokronos: [
      {
        angle: isEs ? "Adiós hojas de papel" : "Ditch Paper Timesheets",
        headline: isEs
          ? `Control exacto de horas de tus empleados (${city})`
          : `Track Employee Hours Without Paperwork (${city})`,
        primaryText: isEs
          ? `Con ExoKronos tu equipo marca entrada y salida desde teléfono o tablet, y tú ves quién llegó, horas extra y reportes listos para nómina en tiempo real.\n\n📲 Pide tu demo: (727) 307-2089\n👉 ${utmUrl}`
          : `With ExoKronos, your team clocks in/out from a phone or tablet while you see live attendance, overtime, and payroll-ready hour reports.\n\n📲 Book a demo: (727) 307-2089\n👉 ${utmUrl}`,
        ctaButton: isEs ? "Enviar mensaje" : "Send Message",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "Clean tablet mounted near staff entrance showing a modern digital clock-in screen and live employee attendance list.",
      },
      {
        angle: isEs ? "Control de Overtime" : "Stop Payroll & Overtime Surprises",
        headline: isEs
          ? "Cero errores en tu nómina semanal"
          : "Zero Weekly Payroll Guesswork",
        primaryText: isEs
          ? `Ideal para restaurantes, cuadrillas de construcción, limpieza y oficinas en ${city}. Descarga las horas exactas en 1 clic: ${utmUrl}`
          : `Built for restaurants, field crews, retail & offices in ${city}. Automatic overtime alerts and clean payroll exports: ${utmUrl}`,
        ctaButton: isEs ? "Más información" : "Learn More",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "Business owner reviewing a clean weekly overtime and payroll hours summary on a smartphone.",
      },
      {
        angle: isEs ? "Asistencia en vivo" : "Live Attendance From Anywhere",
        headline: isEs
          ? "Mira quién ya marcó entrada desde tu teléfono"
          : "See Who Clocked In Live From Your Phone",
        primaryText: isEs
          ? `Controla múltiples turnos sin estar en el local. Activa ExoKronos para tu empresa hoy en ${city}: (727) 307-2089.`
          : `Monitor shifts from anywhere without being on-site. Launch ExoKronos for your company in ${city}: (727) 307-2089.`,
        ctaButton: isEs ? "Solicitar demo" : "Get Quote",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "Manager checking live employee clock-in status dashboard on mobile phone in dark modern UI.",
      },
    ],
    "landing-pages": [
      {
        angle: isEs ? "Páginas hechas para vender en móvil" : "Mobile-First Sales Websites",
        headline: isEs
          ? `Tu negocio en ${city} necesita clientes, no solo una web`
          : `Turn Mobile Visitors Into WhatsApp Clients (${city})`,
        primaryText: isEs
          ? `Diseñamos Landing Pages rápidas que atrapan al cliente desde la primera pantalla del celular y lo llevan directo a tu WhatsApp, con SEO en Google y versión EN/ES.\n\n📲 Cotiza hoy: (727) 307-2089\n👉 ${utmUrl}`
          : `We build fast, mobile-first landing pages engineered to hook customers in 5 seconds and send them straight to your WhatsApp + Google SEO.\n\n📲 Quote today: (727) 307-2089\n👉 ${utmUrl}`,
        ctaButton: isEs ? "Cotizar mi web" : "Get Quote",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "Smartphone mockup floating over dark navy desk showing a sleek mobile landing page with a glowing WhatsApp CTA button.",
      },
      {
        angle: isEs ? "Aparece en Google" : "Rank on Google Locally",
        headline: isEs
          ? "Que te encuentren en Google cuando buscan tus servicios"
          : "Show Up When Local Customers Search Google",
        primaryText: isEs
          ? `Páginas web bilingües (Inglés/Español), rápidas y optimizadas para búsquedas locales en ${city}. Lista en pocos días: ${utmUrl}`
          : `Bilingual EN/ES websites built with Schema.org SEO and fast mobile speed to win local searches in ${city}: ${utmUrl}`,
        ctaButton: isEs ? "Más información" : "Learn More",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "Google search results bar alongside a high-converting mobile website preview.",
      },
      {
        angle: isEs ? "Ideal para anuncios" : "Built for Facebook & Google Ads",
        headline: isEs
          ? "Deja de perder clics de tus anuncios"
          : "Stop Wasting Ad Clicks on Slow Websites",
        primaryText: isEs
          ? `Conecta tus anuncios de Facebook e Instagram a una página diseñada para convertir clics en llamadas y WhatsApps reales: (727) 307-2089.`
          : `Send your Facebook & Google Ads traffic to a conversion-focused page built for instant WhatsApp inquiries: (727) 307-2089.`,
        ctaButton: isEs ? "Enviar mensaje" : "Send Message",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "Clean conversion funnel graphic connecting Facebook ad click to mobile landing page and WhatsApp lead.",
      },
    ],
    "florida-llc": [
      {
        angle: isEs ? "Sin estrés ni errores en Sunbiz" : "Stress-Free Florida LLC Setup",
        headline: isEs
          ? `Abre tu LLC en Florida rápido y en tu idioma (${city})`
          : `Open Your Florida LLC Fast — Bilingual Support`,
        primaryText: isEs
          ? `¿Listo para facturar legalmente y abrir tu cuenta bancaria de empresa? Registramos tu LLC en Florida (Sunbiz) y te guiamos paso a paso con tu EIN en español o inglés.\n\n📲 Escríbenos por WhatsApp: (727) 307-2089\n👉 ${utmUrl}`
          : `Launch your business legally in Florida without paperwork headaches. Official Sunbiz LLC filing + step-by-step EIN guidance in English & Spanish.\n\n📲 WhatsApp: (727) 307-2089\n👉 ${utmUrl}`,
        ctaButton: isEs ? "Abrir mi LLC" : "Start My LLC",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "Clean executive desk with Florida LLC registration certificate, business bank card mockup, and bilingual consultation badge.",
      },
      {
        angle: isEs ? "Para emprendedores latinos" : "Bilingual EN / ES Guidance",
        headline: isEs
          ? "Te guiamos paso a paso en Español e Inglés"
          : "Step-by-Step LLC & EIN Launch Guidance",
        primaryText: isEs
          ? `Verificación de nombre disponible, registro estatal en Florida y guía completa de EIN para empezar a operar en ${city}: ${utmUrl}`
          : `Name availability check, Florida Division of Corporations filing, and EIN launch support in ${city}: ${utmUrl}`,
        ctaButton: isEs ? "Más información" : "Learn More",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "Entrepreneur smiling in front of a new shop/office holding a laptop with 'LLC Approved' notification.",
      },
      {
        angle: isEs ? "Paquete LLC + Página Web" : "LLC + Website Launch Bundle",
        headline: isEs
          ? "Lanza tu empresa y tu página web en una sola semana"
          : "Launch Your Florida LLC + Website Together",
        primaryText: isEs
          ? `Abre tu LLC en Florida y sal al mercado con tu Landing Page lista para recibir clientes por WhatsApp. Pregunta hoy: (727) 307-2089.`
          : `Combine your Florida LLC formation with a mobile-first landing page to start getting clients right away: (727) 307-2089.`,
        ctaButton: isEs ? "Cotizar paquete" : "Get Quote",
        audienceTip: isEs ? svc.defaultAudienceEs : svc.defaultAudienceEn,
        visualPrompt: "Two-step launch card: Step 1 Florida LLC Filing -> Step 2 Live Business Website.",
      },
    ],
  };

  const reelByService: Record<MarketingServiceSlug, ReelScript> = {
    orderpoint: {
      title: isEs ? "Reel 30s: Kiosko + Cocina sin cambiar tu POS" : "30s Reel: Kiosk + Kitchen Without Changing Your POS",
      hook0to3s: isEs
        ? "\"Si tienes restaurante con Toast o Clover, mira esto antes de hacer otra fila en caja...\""
        : "\"If your restaurant uses Toast or Clover, watch how to cut counter lines in half...\"",
      demo3to20s: isEs
        ? "Graba a alguien tocando un combo en el kiosko de 11 pulgadas -> corta a la impresora térmica o pantalla de cocina sacando la orden al instante. Explica: 'OrderPoint NO es un POS; es tu herramienta de control y kiosko conectada por API.'"
        : "Film a guest tapping a combo on the 11-inch kiosk -> cut to the kitchen screen/printer receiving the dish immediately. Explain: 'OrderPoint is not a POS—it plugs into Toast or Clover via API.'",
      cta20to30s: isEs
        ? `"¿Estás en ${city}? Te llevo el kiosko 10 minutos a tu local gratis. Escríbeme al (727) 307-2089."`
        : `"In ${city}? We'll bring the kiosk to your restaurant for a 10-min live test. Message (727) 307-2089."`,
      onScreenText: isEs
        ? "NO ES UN POS • CONECTA CON TOAST & CLOVER • DEMO 10 MIN"
        : "NOT A POS • TOAST & CLOVER API • 10-MIN DEMO",
    },
    "digital-menu-boards": {
      title: isEs ? "Reel 30s: Cambia precios en tu TV desde el celular" : "30s Reel: Update TV Menu Prices from Your Phone",
      hook0to3s: isEs
        ? "\"¿Todavía gastas dinero imprimiendo menús cada vez que suben los precios?\""
        : "\"Still paying to reprint menus every time a price changes?\"",
      demo3to20s: isEs
        ? "Graba tu celular editando un precio en la app y enfoca la pantalla de TV atrás cambiando el precio en vivo en 2 segundos."
        : "Film your phone changing an item price in the app while the restaurant TV behind you updates live in 2 seconds.",
      cta20to30s: isEs
        ? `"Convierte tus TVs hoy en ${city}. Link en bio o WhatsApp (727) 307-2089."`
        : `"Upgrade your restaurant TVs in ${city}. DM or WhatsApp (727) 307-2089."`,
      onScreenText: isEs ? "MENÚ TV EN VIVO DESDE TU APP" : "LIVE TV MENU FROM YOUR PHONE",
    },
    exokronos: {
      title: isEs ? "Reel 30s: Adiós tarjetas de papel de empleados" : "30s Reel: Ditch Paper Employee Timesheets",
      hook0to3s: isEs
        ? "\"¿Cuántas horas de más estás pagando por no llevar control exacto de entradas y salidas?\""
        : "\"Stop guessing employee hours every Friday before payroll.\"",
      demo3to20s: isEs
        ? "Muestra a un empleado marcando entrada en 2 segundos en la tablet y luego el reporte semanal limpio con overtime calculado en tu teléfono."
        : "Show a staff member clocking in on a tablet in 2 seconds, then cut to the clean weekly overtime report on your phone.",
      cta20to30s: isEs
        ? `"Activa ExoKronos para tu negocio en ${city}. Escríbenos al (727) 307-2089."`
        : `"Set up ExoKronos for your team in ${city}. Message (727) 307-2089."`,
      onScreenText: isEs ? "CONTROL DE HORAS + OVERTIME" : "CLOCK-IN + PAYROLL REPORTS",
    },
    "landing-pages": {
      title: isEs ? "Reel 30s: Tu web debe traer WhatsApps, no solo verse bonita" : "30s Reel: Websites Built for WhatsApp Leads",
      hook0to3s: isEs
        ? "\"El 80% de tus clientes te busca desde el teléfono. Si tu web tarda o no tiene WhatsApp directo, pierdes la venta.\""
        : "\"80% of local customers find you on their phone. If they can't message you in 1 tap, you lose the sale.\"",
      demo3to20s: isEs
        ? "Muestra en pantalla cómo carga una Landing Page en móvil en <1 segundo y cómo el botón de WhatsApp abre el chat directo contigo."
        : "Screen-record a mobile landing page loading instantly and tapping the floating WhatsApp button to send a pre-filled quote message.",
      cta20to30s: isEs
        ? `"Creamos tu página en inglés y español en ${city}. WhatsApp (727) 307-2089."`
        : `"Get your bilingual mobile site live fast in ${city}. WhatsApp (727) 307-2089."`,
      onScreenText: isEs ? "WEB MÓVIL + WHATSAPP + GOOGLE SEO" : "MOBILE-FIRST + WHATSAPP + SEO",
    },
    "florida-llc": {
      title: isEs ? "Reel 30s: Cómo abrir tu LLC en Florida sin enredos" : "30s Reel: Open Your Florida LLC Without Stress",
      hook0to3s: isEs
        ? "\"¿Quieres abrir tu compañía LLC en Florida pero no sabes por dónde empezar con Sunbiz y el EIN?\""
        : "\"Ready to open your Florida LLC and business bank account without paperwork mistakes?\"",
      demo3to20s: isEs
        ? "Explica los 3 pasos simples: 1) Verificamos el nombre, 2) Hacemos el registro oficial en Florida, 3) Te guiamos con tu EIN en tu idioma."
        : "Walk through 3 simple steps: 1) Name check, 2) Official Florida Sunbiz filing, 3) Step-by-step EIN guidance in English or Spanish.",
      cta20to30s: isEs
        ? `"Escríbeme 'LLC' por WhatsApp al (727) 307-2089 y la registramos esta semana."`
        : `"Message 'LLC' on WhatsApp at (727) 307-2089 to get started this week."`,
      onScreenText: isEs ? "LLC EN FLORIDA • ATENCIÓN EN ESPAÑOL" : "FLORIDA LLC • EN / ES SUPPORT",
    },
  };

  const followupSequence: FollowupTouch[] = isEs
    ? [
        {
          dayLabel: "Día 1 — Primer Contacto",
          goal: "Despertar interés sin presionar",
          message: `Hola [Nombre], te saluda Fernando de Exo Advance LLC aquí en ${city}. Vi tu negocio y quería compartirte cómo ayudamos a locales en Florida con ${svc.nameEs}. ¿Te puedo mandar un ejemplo rápido de 30 segundos por aquí?`,
        },
        {
          dayLabel: "Día 3 — Valor Directo",
          goal: "Mostrar beneficio concreto y link con tracking",
          message: `Hola [Nombre], paso rápido por aquí. Muchos negocios en ${city} pierden clientes o tiempo por no automatizar esto. Aquí puedes ver cómo funciona en vivo: ${utmUrl} — si te hace sentido, lo platicamos en 5 minutos.`,
        },
        {
          dayLabel: "Día 7 — Cierre Suave",
          goal: "Ofrecer demo corta o cotización sin compromiso",
          message: `Hola [Nombre], última nota para no quitarte tiempo: esta semana voy a estar visitando negocios en ${city}. Si quieres que te muestre una demo rápida de 10 minutos (o te prepare una cotización sin compromiso), respóndeme con la hora que te quede mejor.`,
        },
      ]
    : [
        {
          dayLabel: "Day 1 — Warm Intro",
          goal: "Spark curiosity with zero pressure",
          message: `Hi [Name], this is Fernando with Exo Advance LLC here in ${city}. I came across your business and wanted to share how we help local owners with ${svc.nameEn}. Mind if I send over a quick 30-second example?`,
        },
        {
          dayLabel: "Day 3 — Value Follow-Up",
          goal: "Share concrete outcome + tracked landing page",
          message: `Hey [Name], quick follow-up—here's a quick look at how ${svc.nameEn} works for ${city} businesses: ${utmUrl}. Happy to answer any questions if you'd like to take a look.`,
        },
        {
          dayLabel: "Day 7 — Soft Close",
          goal: "Offer 10-min live demo or quick quote",
          message: `Hi [Name], last quick check-in: I'm in ${city} this week. If you'd like a 10-minute live walkthrough or a quick flat-rate quote with zero obligation, just reply with a good time!`,
        },
      ];

  return {
    utmUrl,
    adCopies: adCopiesByService[serviceSlug],
    reelScript: reelByService[serviceSlug],
    followupSequence,
    usedAi: false,
  };
}

export async function generateMarketingAssets(input: {
  serviceSlug: MarketingServiceSlug;
  channel: MarketingChannel;
  targetCity: string;
  language: MarketingLanguage;
  campaignName?: string;
  customAngle?: string;
}): Promise<{ success: boolean; kit?: GeneratedMarketingKit; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) {
    return { success: false, error: "Unauthorized admin session." };
  }

  const fallback = buildFallbackKit(input);
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return { success: true, kit: fallback };
  }

  const svc = SERVICE_CATALOG[input.serviceSlug];
  const langInstruction =
    input.language === "es"
      ? "Write ALL ad copies, reel script, and WhatsApp follow-ups in natural, persuasive US/Latin-American Spanish."
      : input.language === "bilingual"
      ? "Write ad copies and follow-ups blending clear English with bilingual EN/ES appeal suitable for Florida."
      : "Write ALL content in crisp, high-converting US English.";

  const prompt = `You are Exo Advance LLC's Senior Growth Marketing Agent in Florida (WhatsApp: (727) 307-2089, Website: https://www.exoadvancellc.com).
Generate a high-converting client acquisition marketing kit as STRICT JSON (no markdown fences) for:
- Service: ${svc.nameEn}
- Product Truth Rule: ${svc.truthRule}
- Channel: ${input.channel}
- Target City/Area: ${input.targetCity || "Tampa Bay, FL"}
- Tracked Landing URL to include in CTAs: ${fallback.utmUrl}
- Extra Angle/Offer from user: ${input.customAngle || "None"}
- Language: ${langInstruction}

Return ONLY valid JSON matching this exact structure:
{
  "adCopies": [
    {
      "angle": "short angle name",
      "headline": "max 45 chars punchy headline",
      "primaryText": "persuasive ad copy with bullets, WhatsApp (727) 307-2089, and the tracked URL",
      "ctaButton": "Send Message | Learn More | Get Quote",
      "audienceTip": "specific local targeting tip for Meta/Google Ads",
      "visualPrompt": "clear photo/creative description for image or video ad"
    }
  ],
  "reelScript": {
    "title": "short title",
    "hook0to3s": "spoken hook in first 3 seconds",
    "demo3to20s": "what to film on phone + spoken explanation",
    "cta20to30s": "spoken call to action with WhatsApp (727) 307-2089",
    "onScreenText": "short bold caption overlay"
  },
  "followupSequence": [
    { "dayLabel": "Day 1", "goal": "goal", "message": "WhatsApp message with [Name] placeholder" },
    { "dayLabel": "Day 3", "goal": "goal", "message": "WhatsApp follow-up including tracked URL" },
    { "dayLabel": "Day 7", "goal": "goal", "message": "Soft close offering 10-min demo or quote" }
  ]
}
Include exactly 3 items in adCopies and 3 items in followupSequence.`;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are a direct-response B2B growth marketer for Florida local businesses and restaurants. Never call OrderPoint a POS.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      return { success: true, kit: fallback };
    }

    const json = await response.json();
    const rawContent = json?.choices?.[0]?.message?.content;
    if (!rawContent) {
      return { success: true, kit: fallback };
    }

    const parsed = JSON.parse(rawContent) as Partial<GeneratedMarketingKit>;
    if (
      !Array.isArray(parsed.adCopies) ||
      parsed.adCopies.length === 0 ||
      !parsed.reelScript ||
      !Array.isArray(parsed.followupSequence)
    ) {
      return { success: true, kit: fallback };
    }

    return {
      success: true,
      kit: {
        utmUrl: fallback.utmUrl,
        adCopies: parsed.adCopies.slice(0, 3),
        reelScript: parsed.reelScript,
        followupSequence: parsed.followupSequence.slice(0, 3),
        usedAi: true,
      },
    };
  } catch {
    return { success: true, kit: fallback };
  }
}

export async function fetchMarketingCampaigns(): Promise<{
  success: boolean;
  campaigns: BrainMarketingCampaignRow[];
  error?: string;
}> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) {
    return { success: false, campaigns: [], error: "Unauthorized admin session." };
  }

  try {
    const supabase = createAdminServiceClient();
    const { data, error } = await supabase
      .from("brain_marketing_campaigns")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return { success: false, campaigns: [], error: error.message };
    }
    return { success: true, campaigns: (data || []) as BrainMarketingCampaignRow[] };
  } catch (err: unknown) {
    return {
      success: false,
      campaigns: [],
      error: err instanceof Error ? err.message : "Failed to load campaigns.",
    };
  }
}

export async function saveMarketingCampaign(input: {
  name: string;
  serviceSlug: MarketingServiceSlug;
  channel: MarketingChannel;
  targetCity: string;
  language: MarketingLanguage;
  utmUrl: string;
  adCopies: AdCopyVariant[];
  reelScript: ReelScript;
  followupSequence: FollowupTouch[];
  notes?: string;
}): Promise<{ success: boolean; campaign?: BrainMarketingCampaignRow; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) {
    return { success: false, error: "Unauthorized admin session." };
  }

  const name = (input.name || "").trim();
  if (!name) {
    return { success: false, error: "Ingresa un nombre para guardar la campaña." };
  }

  try {
    const supabase = createAdminServiceClient();
    const { data, error } = await supabase
      .from("brain_marketing_campaigns")
      .insert({
        name,
        service_slug: input.serviceSlug,
        channel: input.channel,
        target_city: input.targetCity.trim() || "Tampa Bay, FL",
        language: input.language,
        status: "active",
        utm_url: input.utmUrl,
        ad_copies: input.adCopies as unknown as NonNullable<Json>,
        reel_script: input.reelScript as unknown as NonNullable<Json>,
        followup_sequence: input.followupSequence as unknown as NonNullable<Json>,
        notes: input.notes?.trim() || null,
      })
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    return { success: true, campaign: data as BrainMarketingCampaignRow };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save campaign.",
    };
  }
}

export async function updateMarketingCampaignStatus(
  id: string,
  status: "draft" | "active" | "paused" | "completed"
): Promise<{ success: boolean; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  try {
    const supabase = createAdminServiceClient();
    const { error } = await supabase
      .from("brain_marketing_campaigns")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update status.",
    };
  }
}

export async function deleteMarketingCampaign(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const isAuthed = await isServerAdminAuthenticated();
  if (!isAuthed) return { success: false, error: "Unauthorized." };

  try {
    const supabase = createAdminServiceClient();
    const { error } = await supabase
      .from("brain_marketing_campaigns")
      .delete()
      .eq("id", id);

    if (error) return { success: false, error: error.message };
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete campaign.",
    };
  }
}
