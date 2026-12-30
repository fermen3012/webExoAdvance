// SEO content registry for dedicated service landing pages.
// Each entry targets high-intent local search queries in Florida (EN + ES keywords).

export interface ServiceFaq {
  q: string;
  a: string;
}

export interface ServiceFeature {
  title: string;
  description: string;
}

export interface ServicePageContent {
  slug: string;
  serviceName: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  eyebrow: string;
  h1: string;
  h1Accent: string;
  intro: string;
  idealFor: string[];
  features: ServiceFeature[];
  steps: string[];
  faqs: ServiceFaq[];
  whatsappMessage: string;
  formService: string;
}

export const SITE_URL = "https://www.exoadvancellc.com";

export const SERVICE_AREAS = [
  "Tampa",
  "New Port Richey",
  "Clearwater",
  "St. Petersburg",
  "Brandon",
  "Wesley Chapel",
  "Orlando",
];

export const SERVICE_PAGES: Record<string, ServicePageContent> = {
  "digital-menu-boards": {
    slug: "digital-menu-boards",
    serviceName: "Dynamic Digital Menu Boards",
    metaTitle: "Digital Menu Boards for Restaurants in Tampa Bay, FL",
    metaDescription:
      "Turn any TV into a dynamic digital menu board. Update prices, dishes and specials from your phone in seconds. Installation in Tampa, Clearwater & New Port Richey.",
    keywords: [
      "digital menu boards Tampa",
      "restaurant TV menu board Florida",
      "dynamic digital menu app",
      "digital signage for restaurants",
      "menu digital en pantallas para restaurantes",
      "menú digital TV Tampa",
    ],
    eyebrow: "DIGITAL MENU BOARDS • TAMPA BAY",
    h1: "Digital menu boards you update",
    h1Accent: "from your phone.",
    intro:
      "Turn any TV into a modern, dynamic menu board. Change prices, photos, daily specials and breakfast/lunch/dinner menus in seconds from an app—no reprinting, no technician visits.",
    idealFor: [
      "Restaurants & taquerías",
      "Cafés & bakeries",
      "Food trucks with screens",
      "Bars & quick-service counters",
    ],
    features: [
      {
        title: "Instant updates from an app",
        description:
          "Edit a price or sold-out item on your phone and every screen in the restaurant updates live.",
      },
      {
        title: "Automatic menu scheduling",
        description:
          "Breakfast, lunch, dinner and happy-hour menus switch automatically at the times you choose.",
      },
      {
        title: "Works on any TV",
        description:
          "Use the commercial TVs you already own or let us recommend the right screens for your space.",
      },
      {
        title: "Turnkey installation",
        description:
          "We set up the screens, design the layout and pair them with the cloud so you are live fast.",
      },
    ],
    steps: [
      "Send us your current menu and photos",
      "We design the screen layout for your brand",
      "We install and pair your TVs on-site",
      "You update everything from your phone",
    ],
    faqs: [
      {
        q: "Can I change menu prices myself?",
        a: "Yes. You update prices, items, photos and specials from a simple app on your phone or computer, and every screen updates in seconds.",
      },
      {
        q: "Do I need to buy special TVs?",
        a: "No. Most commercial or smart TVs work. We can also recommend screens if you are opening a new location.",
      },
      {
        q: "Do you install in my area?",
        a: "We install on-site across Tampa Bay, including Tampa, Clearwater, St. Petersburg, New Port Richey, Brandon and Wesley Chapel.",
      },
      {
        q: "¿Ofrecen atención en español?",
        a: "Sí. Todo el proceso, la instalación y el soporte están disponibles en español e inglés.",
      },
    ],
    whatsappMessage: "Hi Fernando! I'm interested in Digital Menu Boards for my restaurant.",
    formService: "Dynamic Digital Menu Boards",
  },
  exokronos: {
    slug: "exokronos",
    serviceName: "ExoKronos Employee Time Tracking",
    metaTitle: "ExoKronos | Employee Time Clock & Hours Tracking App",
    metaDescription:
      "ExoKronos is a simple employee time clock app. Clock-in/out from phone or tablet, live attendance, overtime tracking and payroll-ready reports for any Florida business.",
    keywords: [
      "employee time clock app",
      "employee hours tracking Florida",
      "time and attendance software small business",
      "restaurant employee time clock",
      "control de horas de empleados",
      "reloj checador digital",
    ],
    eyebrow: "EXOKRONOS • TIME & ATTENDANCE",
    h1: "Know exactly how many hours",
    h1Accent: "your team works.",
    intro:
      "ExoKronos replaces paper timesheets with a simple digital time clock. Employees clock in and out from a phone or tablet, and you see live attendance, overtime and payroll-ready hours.",
    idealFor: [
      "Restaurants & kitchens",
      "Construction & field crews",
      "Retail stores & offices",
      "Cleaning & service companies",
    ],
    features: [
      {
        title: "Clock-in / clock-out in seconds",
        description:
          "Employees punch in from a shared tablet or their own phone with a simple, fast flow.",
      },
      {
        title: "Live attendance view",
        description:
          "See who is working right now, who is late and who has not clocked out—in real time.",
      },
      {
        title: "Overtime tracking",
        description:
          "Weekly hours and overtime are calculated automatically so there are no payroll surprises.",
      },
      {
        title: "Payroll-ready reports",
        description:
          "Export clean hour reports per employee and pay period, ready for your accountant or payroll provider.",
      },
    ],
    steps: [
      "We set up your company and employees",
      "Your team starts clocking in from day one",
      "You monitor hours and overtime live",
      "Export payroll-ready reports each period",
    ],
    faqs: [
      {
        q: "Does ExoKronos work for any type of business?",
        a: "Yes. It works for restaurants, crews, offices, warehouses, stores and service companies of any size.",
      },
      {
        q: "Can employees clock in from their own phones?",
        a: "Yes. Employees can use a shared tablet at the location or their own phone.",
      },
      {
        q: "Does it calculate overtime?",
        a: "Yes. Weekly totals and overtime hours are calculated automatically for every employee.",
      },
      {
        q: "¿Está disponible en español?",
        a: "Sí. Ofrecemos configuración, capacitación y soporte en español e inglés.",
      },
    ],
    whatsappMessage: "Hi Fernando! I'm interested in ExoKronos employee time tracking.",
    formService: "ExoKronos Employee Time Tracking",
  },
  "landing-pages": {
    slug: "landing-pages",
    serviceName: "High-Converting Landing Page Design",
    metaTitle: "Landing Page & Website Design in Tampa Bay, FL",
    metaDescription:
      "Mobile-first landing pages built to sell: fast loading, WhatsApp button, lead forms, Google SEO and bilingual EN/ES. Web design for small businesses in Tampa Bay, Florida.",
    keywords: [
      "landing page design Tampa",
      "small business website design Florida",
      "web design New Port Richey",
      "website with WhatsApp button",
      "diseño de páginas web Tampa",
      "diseño web para negocios latinos Florida",
    ],
    eyebrow: "WEB DESIGN • LANDING PAGES",
    h1: "Websites built to turn visitors",
    h1Accent: "into customers.",
    intro:
      "We design fast, mobile-first landing pages that hook visitors on the first screen and turn them into WhatsApp messages, calls and booked clients—bilingual and ready for Google.",
    idealFor: [
      "Restaurants & food businesses",
      "Contractors & home services",
      "Beauty, auto & wellness businesses",
      "New Florida LLCs launching online",
    ],
    features: [
      {
        title: "Mobile-first design",
        description:
          "Built for the phone first, where most of your customers will find you.",
      },
      {
        title: "Direct WhatsApp & lead capture",
        description:
          "A WhatsApp button and short lead form so prospects contact you in one tap.",
      },
      {
        title: "Fast loading & Google SEO",
        description:
          "Optimized speed, metadata and structured data so Google can index and rank your page.",
      },
      {
        title: "Bilingual EN / ES",
        description:
          "Reach English- and Spanish-speaking customers with professionally written content.",
      },
    ],
    steps: [
      "Quick call to understand your business",
      "We write the copy and design the page",
      "You review and request adjustments",
      "We launch with domain, SSL and Google setup",
    ],
    faqs: [
      {
        q: "How long does it take to build a landing page?",
        a: "Most landing pages are ready in days once we receive your business information, logo and photos.",
      },
      {
        q: "Will my website appear on Google?",
        a: "Yes. We configure SEO metadata, a sitemap and Google Search Console so your page can be indexed.",
      },
      {
        q: "Can I get a WhatsApp button on my website?",
        a: "Yes. Every landing page includes a direct WhatsApp button and a lead capture form.",
      },
      {
        q: "¿Pueden hacer la página en español?",
        a: "Sí. Diseñamos páginas bilingües en español e inglés para llegar a más clientes en Florida.",
      },
    ],
    whatsappMessage: "Hi Fernando! I'm interested in a landing page / website for my business.",
    formService: "High-Converting Landing Page",
  },
  "florida-llc": {
    slug: "florida-llc",
    serviceName: "Florida LLC Formation",
    metaTitle: "Florida LLC Formation Service | Open Your LLC Fast",
    metaDescription:
      "Open your Florida LLC without paperwork stress. Sunbiz filing, name availability check and step-by-step EIN guidance with bilingual English/Spanish support in Tampa Bay.",
    keywords: [
      "Florida LLC formation",
      "open an LLC in Florida",
      "Sunbiz LLC filing help",
      "LLC formation Tampa",
      "abrir LLC en Florida",
      "registrar empresa en Florida en español",
    ],
    eyebrow: "FLORIDA LLC • BUSINESS LAUNCH",
    h1: "Open your Florida LLC",
    h1Accent: "the easy way.",
    intro:
      "We handle your Florida LLC registration and guide you step by step—name availability, state filing and EIN guidance—in English or Spanish, so you can open your business bank account and start selling.",
    idealFor: [
      "First-time entrepreneurs",
      "Restaurant & food truck owners",
      "Contractors & freelancers",
      "Spanish-speaking business owners",
    ],
    features: [
      {
        title: "Name availability check",
        description:
          "We confirm your business name is available in Florida before filing.",
      },
      {
        title: "Official state filing",
        description:
          "We prepare and submit your LLC registration with the Florida Division of Corporations (Sunbiz).",
      },
      {
        title: "EIN guidance",
        description:
          "Step-by-step guidance to obtain your EIN so you can open a business bank account.",
      },
      {
        title: "Bilingual personal support",
        description:
          "Direct support in English and Spanish from a local Florida team.",
      },
    ],
    steps: [
      "Tell us your business name and owners",
      "We verify name availability",
      "We file your LLC with the State of Florida",
      "We guide you through your EIN and next steps",
    ],
    faqs: [
      {
        q: "Do I need to live in Florida to open a Florida LLC?",
        a: "No. You do not need to be a Florida resident, but the LLC needs a registered agent with a Florida address.",
      },
      {
        q: "What do I need to get started?",
        a: "Your desired business name, the owners' information and a business address. We guide you through the rest.",
      },
      {
        q: "Do you help with the EIN?",
        a: "Yes. We provide step-by-step EIN guidance so you can open your business bank account.",
      },
      {
        q: "¿Me pueden ayudar en español?",
        a: "Sí. Todo el proceso de apertura de tu LLC está disponible en español con atención personalizada.",
      },
    ],
    whatsappMessage: "Hi Fernando! I'd like help opening my Florida LLC.",
    formService: "Florida LLC Formation",
  },
};
