export type BlueprintStatus = "LIVE" | "BUILDING" | "QUEUED";

export interface BlueprintLayer {
  id: string;
  code: string;
  label: string;
  status: BlueprintStatus;
  module: string;
  summary: string;
  href?: string;
}

export const BLUEPRINT_LAYERS: BlueprintLayer[] = [
  {
    id: "identity",
    code: "01",
    label: "Identity & Domain",
    status: "LIVE",
    module: "CORE // DNS + PROFILE",
    summary:
      "Primary brand identity, canonical routing, and direct contact directory deployed on production edge.",
    href: "/contact",
  },
  {
    id: "ticketing",
    code: "02",
    label: "Course Ticketing",
    status: "LIVE",
    module: "ACADEMY // CHECKOUT",
    summary:
      "Cohort and self-paced course catalog active with instant registration ticketing via Gumroad and Selar.",
    href: "/courses",
  },
  {
    id: "portfolio",
    code: "03",
    label: "Portfolio Archive",
    status: "BUILDING",
    module: "SYSTEM // INDEXING",
    summary:
      "Structured index of shipped software products, web architectures, and technical experiments currently in assembly.",
  },
  {
    id: "cases",
    code: "04",
    label: "Studio Case Studies",
    status: "QUEUED",
    module: "EDITORIAL // ARCHIVE",
    summary:
      "Deep-dive production breakdowns covering engineering decisions, visual systems, and measurable outcomes.",
  },
];

export interface CourseItem {
  id: string;
  code: string;
  category: string;
  title: string;
  summary: string;
  breakdown: string;
  price: string;
  outcomes: [string, string, string];
  imageSrc: string;
  imageAlt: string;
  gumroadUrl: string;
  selarUrl: string;
}

export const COURSES: CourseItem[] = [
  {
    id: "full-stack-web-saas-mastery",
    code: "CRS-01",
    category: "ENGINEERING / SAAS",
    title: "Full-Stack Web & SaaS Mastery",
    summary:
      "Design, architect, and ship production TypeScript web applications with authentication, billing, and clean UI systems.",
    breakdown:
      "A structured engineering track focused on shipping complete SaaS products from zero to production. You learn modern Next.js App Router patterns, relational data modeling, payment webhooks, and disciplined interface architecture without bloated abstractions.",
    price: "$49 / ₦45,000",
    outcomes: [
      "Architect production Next.js App Router applications with TypeScript and clean component boundaries.",
      "Implement secure authentication, database schemas, and automated checkout webhook pipelines.",
      "Deploy resilient full-stack products with sharp editorial typography and responsive performance.",
    ],
    imageSrc: "/images/courses/fullstack-saas.jpg",
    imageAlt:
      "Architectural obsidian and royal blue modular grid artwork for Full-Stack Web & SaaS Mastery",
    gumroadUrl: "https://gumroad.com",
    selarUrl: "https://selar.co",
  },
  {
    id: "high-retention-short-form-editing",
    code: "CRS-02",
    category: "POST-PRODUCTION / PACING",
    title: "High-Retention Short-Form Editing",
    summary:
      "Master visual rhythm, hook architecture, sound design, and crisp motion pacing built to hold viewer attention.",
    breakdown:
      "Built for creators and editors who want repeatable retention rather than random effects. Break down frame-level pacing, narrative hooks, kinetic typography, and audio layering workflows that keep viewers watching through the final second.",
    price: "$35 / ₦30,000",
    outcomes: [
      "Structure opening three-second visual and narrative hooks that stop feed scrolling immediately.",
      "Cut dialogue, b-roll, and crisp typographic callouts to tight rhythmic beats without visual clutter.",
      "Build modular sound design and color pipelines for rapid, consistent daily or weekly delivery.",
    ],
    imageSrc: "/images/courses/short-form-editing.jpg",
    imageAlt:
      "Minimalist dark timeline and crimson playhead editorial artwork for High-Retention Short-Form Editing",
    gumroadUrl: "https://gumroad.com",
    selarUrl: "https://selar.co",
  },
  {
    id: "ai-storytelling-cinematic-workflows",
    code: "CRS-03",
    category: "GENERATIVE CINEMA / AI",
    title: "AI Storytelling & Cinematic Workflows",
    summary:
      "Combine narrative direction, consistent visual worldbuilding, and AI video tooling into cohesive cinematic films.",
    breakdown:
      "Move beyond disconnected one-off generations into director-led visual storytelling. Learn shot scripting, character and lighting consistency, voice synthesis, and editorial assembly to produce coherent short films and brand spots.",
    price: "$39 / ₦35,000",
    outcomes: [
      "Translate written scripts into shot-by-shot visual storyboards with consistent style and lighting.",
      "Direct generative image and video models with repeatable camera, lens, and motion control.",
      "Assemble AI-generated scenes with voiceovers, score, and film grain into polished final cuts.",
    ],
    imageSrc: "/images/courses/ai-storytelling.jpg",
    imageAlt:
      "Anamorphic architectural monoliths and optical reticle artwork for AI Storytelling & Cinematic Workflows",
    gumroadUrl: "https://gumroad.com",
    selarUrl: "https://selar.co",
  },
];

export interface ContactChannel {
  index: string;
  platform: string;
  handle: string;
  href: string;
  external: boolean;
}

export const CONTACT_CHANNELS: ContactChannel[] = [
  {
    index: "01",
    platform: "WhatsApp",
    handle: "+234 903 027 5188",
    href: "https://wa.me/2349030275188",
    external: true,
  },
  {
    index: "02",
    platform: "Facebook",
    handle: "Nosa Osaghae",
    href: "https://www.facebook.com/share/1D8psrooHQ/",
    external: true,
  },
  {
    index: "03",
    platform: "Instagram",
    handle: "@nosa87014",
    href: "https://www.instagram.com/nosa87014",
    external: true,
  },
  {
    index: "04",
    platform: "LinkedIn",
    handle: "Nosa Osaghae",
    href: "https://www.linkedin.com/in/nosa-osaghae-7a4472405",
    external: true,
  },
  {
    index: "05",
    platform: "TikTok",
    handle: "@thetechweapon",
    href: "https://www.tiktok.com/@thetechweapon",
    external: true,
  },
  {
    index: "06",
    platform: "Email",
    handle: "osaghae.nosa2001@gmail.com",
    href: "mailto:osaghae.nosa2001@gmail.com",
    external: false,
  },
];
