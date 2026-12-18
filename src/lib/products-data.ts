export interface ProductServiceItem {
  id: string;
  name: string;
  category: "restaurant" | "software" | "bi" | "automation";
  program: string;
  badge: string;
  description: string;
  targetClient: string;
  features: string[];
  pricingModel: string;
  impactMetrics: { label: string; value: string }[];
  routeHref: string;
  demoHref?: string;
}

export const EXO_PRODUCTS_SERVICES: ProductServiceItem[] = [
  {
    id: "orderpoint-kiosk-waitstaff",
    name: "OrderPoint — Kiosk & Waitstaff Tool",
    category: "restaurant",
    program: "Restaurant Ordering Operations",
    badge: "Self-Service & Waitstaff",
    description:
      "A self-service ordering kiosk and mobile waitstaff tool for restaurants. Customers order faster at the counter and servers take table orders straight to the kitchen—without replacing your cashier or processing payments.",
    targetClient: "Restaurants, taquerias, cafes, and fast-casual spots that want faster order-taking and zero kitchen confusion.",
    features: [
      "Touchscreen self-service ordering kiosk for counter customers",
      "Mobile waitstaff ordering tool for floor servers (iPhone & Android)",
      "Instant order routing to kitchen screen (KDS) or thermal printer",
      "Quick modifiers and bilingual EN/ES interface for staff and guests",
      "Pure operational ordering tool (does not process billing or card payments)",
    ],
    pricingModel: "Simple setup + flat monthly software subscription (no contracts)",
    impactMetrics: [
      { label: "Order Speed", value: "2x Faster" },
      { label: "Kitchen Errors", value: "Near 0%" },
      { label: "Billing / POS Lock-in", value: "None" },
    ],
    routeHref: "/orderpoint",
    demoHref: "/orderpoint",
  },
  {
    id: "exo-digital-menu",
    name: "Dynamic Digital Menu Boards",
    category: "restaurant",
    program: "Live TV Screens & Mobile App",
    badge: "Updated From App",
    description:
      "Turn any TV into a live digital menu board you control from an app. Change prices, hide sold-out dishes, and launch daily promos across all your screens in seconds.",
    targetClient: "Restaurants, bakeries, coffee shops, food trucks, and retail counters using TV menu displays.",
    features: [
      "Update prices, photos, and combos instantly from your phone or web app",
      "Automatic schedule switching (Breakfast, Lunch, Dinner, Happy Hour)",
      "Multi-screen TV sync with crisp HD templates and rotating promos",
      "Built-in scannable QR menu synced to the exact same catalog",
      "Zero printing costs when prices or seasonal items change",
    ],
    pricingModel: "Monthly per-location plan with instant cloud updates",
    impactMetrics: [
      { label: "Menu Update Time", value: "< 10 sec" },
      { label: "Reprint Costs", value: "$0" },
      { label: "Screen Control", value: "100% App" },
    ],
    routeHref: "/#services",
  },
  {
    id: "exo-kronos",
    name: "ExoKronos — Employee Time Control",
    category: "bi",
    program: "Workforce & Hours Management",
    badge: "Any Company",
    description:
      "Simple, accurate employee time and attendance tracking built for any company. Control clock-ins, clock-outs, breaks, and total hours worked from one clean dashboard.",
    targetClient: "Restaurants, landscaping crews, offices, warehouses, clinics, and service companies of any size.",
    features: [
      "Fast digital clock-in and clock-out for field or on-site staff",
      "Live view of who is currently working and total hours per shift",
      "Automatic overtime tracking and time adjustment audit logs",
      "Clean, payroll-ready hours reports exported in one click",
      "Works for single teams or multi-location companies",
    ],
    pricingModel: "Affordable monthly company subscription",
    impactMetrics: [
      { label: "Payroll Prep Time", value: "-80%" },
      { label: "Timecard Errors", value: "Eliminated" },
      { label: "Team Visibility", value: "Live 24/7" },
    ],
    routeHref: "/#services",
  },
  {
    id: "exo-landing-pages",
    name: "High-Converting Landing Pages",
    category: "software",
    program: "Sales-First Web Design",
    badge: "Built to Sell",
    description:
      "Modern, mobile-first landing pages engineered to grab attention in the first 5 seconds, build instant trust, and convert visitors into direct WhatsApp chats and leads.",
    targetClient: "Local businesses, service providers, startups, and entrepreneurs ready to generate daily inquiries.",
    features: [
      "Mobile-first layout crafted to hook customers on the very first screen",
      "Direct WhatsApp button, fast lead capture form, and instant alerts",
      "Blazing-fast load speeds and clean Google local SEO structure",
      "Bilingual English/Spanish copy tailored to your target market",
      "Hosted on enterprise cloud with SSL security and custom domain",
    ],
    pricingModel: "Turnkey fixed-price launch package",
    impactMetrics: [
      { label: "Mobile Load Speed", value: "< 1.2s" },
      { label: "Lead Capture", value: "WhatsApp + CRM" },
      { label: "Launch Time", value: "Days, not months" },
    ],
    routeHref: "/#services",
  },
  {
    id: "florida-llc-formation",
    name: "Florida LLC Formation",
    category: "automation",
    program: "Business Launch in Florida",
    badge: "Florida HQ",
    description:
      "Start your company legally in Florida without paperwork headaches. We guide and handle your Florida LLC registration so you can open bank accounts and start selling fast.",
    targetClient: "Entrepreneurs, restaurant owners, contractors, and freelancers launching a business in Florida.",
    features: [
      "Florida LLC name check and official Sunbiz Articles of Organization filing",
      "Guided EIN (Tax ID) setup steps so you can open a business bank account",
      "Clear, bilingual English & Spanish step-by-step support",
      "Fast turnaround with zero hidden upsells or confusing legal jargon",
      "Optional bundle with your new business Landing Page & domain",
    ],
    pricingModel: "Flat transparent formation package",
    impactMetrics: [
      { label: "State Focus", value: "100% Florida" },
      { label: "Support Language", value: "EN / ES" },
      { label: "Paperwork Stress", value: "Zero" },
    ],
    routeHref: "/#services",
  },
];
