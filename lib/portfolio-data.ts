export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://nosaosaghae.com";

export const CONTACT_EMAIL = "osaghae.nosa2001@gmail.com";

export const PORTRAIT_URL = "/images/profile/image.jpeg";

export const HERO_CHIPS = [
  {
    cls: "c1",
    src: "/images/projects/zacnosinventory.png",
    alt: "Zacnos Inventory",
    label: "Zacnos Inventory",
  },
  {
    cls: "c2",
    src: "/images/projects/sharpaza.png",
    alt: "Sharp Aza",
    label: "Sharp Aza",
  },
  {
    cls: "c3",
    src: "/images/projects/kada.png",
    alt: "Kada",
    label: "Kada",
  },
  {
    cls: "c4",
    src: "/images/projects/lightshop.png",
    alt: "Lightshop",
    label: "Lightshop",
  },
  {
    cls: "c5",
    src: "/images/projects/zacnosinventory.png",
    alt: "Zacnos Inventory",
    label: "Zacnos Inventory",
  },
  {
    cls: "c6",
    src: "/images/projects/sharpaza.png",
    alt: "Sharp Aza",
    label: "Sharp Aza",
  },
] as const;

export const PLACEHOLDERS = {
  img: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23dcdcd8'/%3E%3Cpath d='M270 400l95-120 65 80 50-50 90 90z' fill='%23c0c0bb'/%3E%3Ccircle cx='340' cy='250' r='28' fill='%23c0c0bb'/%3E%3C/svg%3E",
  avatar:
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23e2e2de'/%3E%3Ccircle cx='200' cy='160' r='66' fill='%23c4c4bf'/%3E%3Cpath d='M70 400c0-72 58-124 130-124s130 52 130 124z' fill='%23c4c4bf'/%3E%3C/svg%3E",
  logo: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect x='14' y='14' width='72' height='72' rx='20' fill='%23dcdcd8'/%3E%3Ccircle cx='50' cy='50' r='16' fill='%23bdbdb8'/%3E%3C/svg%3E",
  scene:
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23dcdcd8'/%3E%3Ccircle cx='560' cy='190' r='52' fill='%23eeeeea'/%3E%3Cpath d='M0 600V400l150-130 120 100 160-190 200 220 170-110v310z' fill='%23c4c4bf'/%3E%3Cpath d='M0 600V480l170-90 160 80 150-100 320 110v120z' fill='%23acaca7'/%3E%3C/svg%3E",
} as const;

export const NAV_ITEMS = [
  { num: "1", label: "Home", href: "/" },
  { num: "2", label: "About", href: "/about" },
  { num: "3", label: "Works", href: "/works" },
  { num: "4", label: "Courses", href: "/courses" },
  { num: "5", label: "Services", href: "/services" },
  { num: "6", label: "Partners", href: "/partners" },
  { num: "7", label: "Contact", href: "/contact" },
  { num: "8", label: "Editing", href: "/video-editing" },
] as const;

export const DESKTOP_NAV_ITEMS = [
  { num: "1", label: "Home", href: "/" },
  { num: "2", label: "About", href: "/about" },
  { num: "3", label: "Works", href: "/works" },
  { num: "4", label: "Courses", href: "/courses" },
  { num: "5", label: "Services", href: "/services" },
  { num: "6", label: "Partners", href: "/partners" },
  { num: "7", label: "Editing", href: "/video-editing" },
] as const;

export interface ProjectItem {
  title: string;
  role: string;
  description: string;
  image: string;
  imagePosition?: string;
  icon: string;
  iconAlt: string;
  imageAlt: string;
  href?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    title: "Zacnos Technology",
    role: "Company · Co-founder",
    description:
      "A technology company Nosa co-founded, with ambitions to build a serious technology business.",
    image: "/images/story/ch03-team-office.jpg",
    imagePosition: "center 22%",
    icon: "/images/projects/kada.png",
    iconAlt: "Zacnos Technology icon",
    imageAlt: "Nosa Osaghae with the team at Zacnos Technology",
  },
  {
    title: "Zacnos Inventory",
    role: "Software product",
    description:
      "Software that helps businesses manage their inventory, branches, products, and operations.",
    image: "/images/works/zacnos-inventory.jpg",
    imagePosition: "center center",
    icon: "/images/projects/zacnosinventory.png",
    iconAlt: "Zacnos Inventory icon",
    imageAlt: "Warehouse and multi-aisle inventory shelving managed with Zacnos Inventory",
  },
  {
    title: "Sharp Aza",
    role: "Fintech concept",
    description:
      "A financial technology concept built around bill payments, gift cards, cryptocurrency conversions, and referrals.",
    image: "/images/works/sharp-aza.jpg",
    imagePosition: "center center",
    icon: "/images/projects/sharpaza.png",
    iconAlt: "Sharp Aza icon",
    imageAlt: "Contactless mobile payment and fintech checkout terminal representing Sharp Aza",
  },
  {
    title: "Video Editing",
    role: "Creative work · Full portfolio",
    description:
      "Started on a phone in early 2026. Editing, sound design, and pacing that earned about $1,000 and paid off the debt.",
    image: "/images/works/video-editing.jpg",
    imagePosition: "center center",
    icon: "/images/projects/video-editing.svg",
    iconAlt: "Video editing icon",
    imageAlt: "Multi-track video editing timeline on a studio monitor",
    href: "/video-editing",
  },
  {
    title: "TikTok",
    role: "Content",
    description:
      "An account that reached 500 followers, with thousands of likes and videos in the tens of thousands of views.",
    image: "/images/works/tiktok.jpg",
    imagePosition: "center center",
    icon: "/images/projects/tiktok.svg",
    iconAlt: "TikTok icon",
    imageAlt: "Smartphone creator rig mounted on a tripod with studio lights for short-form TikTok filming",
    href: "https://www.tiktok.com/@thetechweapon",
  },
  {
    title: "YouTube Channel",
    role: "Content · Finance and economics",
    description:
      "A channel that crossed 1,000 subscribers, with one video passing 120,000 views.",
    image: "/images/works/youtube.jpg",
    imagePosition: "center center",
    icon: "/images/projects/youtube.svg",
    iconAlt: "YouTube channel icon",
    imageAlt: "Studio condenser microphone, headphones, and editing workstation for YouTube production",
  },
  {
    title: "LinkedIn",
    role: "Network · Content & Outreach",
    description:
      "Connecting with international founders and clients, sharing edits, software builds, and lessons from building in public.",
    image: "/images/story/epilogue-vision.jpg",
    imagePosition: "center 18%",
    icon: "/images/projects/linkedin.svg",
    iconAlt: "LinkedIn icon",
    imageAlt: "Nosa Osaghae professional portrait for LinkedIn",
    href: "https://www.linkedin.com/in/nosa-osaghae-7a4472405",
  },
];

export type OfferCategory = "courses" | "mentorship" | "classes" | "materials";

export interface CourseOffer {
  slug: string;
  category: OfferCategory;
  tag: string;
  title: string;
  summary: string;
  fullDescription: string;
  bullets: string[];
  benefits: string[];
  format: string;
  duration?: string;
  price?: string;
  ctaLabel?: string;
  ctaHref?: string;
  image: string;
  imagePosition?: string;
}

export const COURSE_OFFERS: CourseOffer[] = [
  {
    slug: "phone-first-video-editing",
    category: "courses",
    tag: "Course",
    title: "Phone-First Video Editing",
    summary:
      "Learn to edit videos that hold attention using just your phone.",
    fullDescription:
      "You do not need an expensive workstation to deliver client-grade edits. This course walks step-by-step through the exact mobile workflow that took Nosa from his first smartphone cuts to earning around $1,000 from real clients.",
    bullets: [
      "An editing workflow from start to finish",
      "Sound design and transitions",
      "Pacing that keeps people watching",
    ],
    benefits: [
      "Produce sharp, high-retention short-form and ad edits strictly on your phone",
      "Master audio layering, SFX timing, and clean cuts that stop viewers from scrolling",
      "Build repeatable project templates so you edit faster without sacrificing quality",
      "Walk away with portfolio-ready pieces you can pitch to real clients immediately",
    ],
    format: "Video lessons",
    duration: "Self-paced · 6 modules",
    price: "$29 / ₦35,000",
    image: "/images/courses/short-form-editing.jpg",
  },
  {
    slug: "from-skill-to-paid-work",
    category: "courses",
    tag: "Course",
    title: "From Skill to Paid Work",
    summary:
      "Position your skills, find clients and turn attention into money.",
    fullDescription:
      "Being good at your craft is only half the battle. Built from sending 500+ cold emails and refining real client outreach, this course breaks down how to package your skill into an irresistible offer and close international clients.",
    bullets: [
      "Positioning and clear offers",
      "Outreach and cold email basics",
      "Pricing and negotiation",
    ],
    benefits: [
      "Turn raw editing or technical skills into a clear, high-trust service offer",
      "Send personalized cold emails and LinkedIn messages that actually earn replies",
      "Confidently price projects at $50, $150, and $300+ without undercutting yourself",
      "Handle client calls, revisions, and invoicing smoothly from anywhere",
    ],
    format: "Video lessons",
    duration: "Self-paced · 5 modules",
    price: "$39 / ₦45,000",
    image: "/images/story/ch04-client-meeting.jpg",
  },
  {
    slug: "ship-your-first-software-product",
    category: "courses",
    tag: "Course",
    title: "Ship Your First Software Product",
    summary: "Go from an idea in your head to a working product.",
    fullDescription:
      "Learn how builders go from zero to live production software without getting trapped in endless tutorials. Covering APIs, databases, authentication, payments, and shipping practical business tools.",
    bullets: [
      "Connecting APIs and integrations",
      "Backends and interfaces",
      "Deploying a real application",
    ],
    benefits: [
      "Design full-stack interfaces and clean data models people genuinely use",
      "Connect payment gateways, transactional emails, and external APIs reliably",
      "Ship and deploy a live web application under your own domain",
      "Think like a founder-engineer when debugging and iterating quickly",
    ],
    format: "Video lessons and projects",
    duration: "Self-paced · 8 lessons",
    price: "$49 / ₦55,000",
    image: "/images/courses/fullstack-saas.jpg",
  },
  {
    slug: "create-and-sell-with-ai",
    category: "courses",
    tag: "Course",
    title: "Create and Sell with AI",
    summary:
      "Use your skills and the tools you already have to make something people will pay for.",
    fullDescription:
      "AI lowers the barrier to execution, which means taste, positioning, and problem selection matter more than ever. Learn how to combine AI tools with your real skills to ship digital products and client deliverables faster.",
    bullets: [
      "Knowing what to create",
      "Knowing who needs it",
      "Positioning and selling it",
    ],
    benefits: [
      "Spot real problems businesses will pay to solve right now",
      "Accelerate scripting, design, prototyping, and content production with AI",
      "Package AI-assisted workflows into sellable retainers and digital assets",
      "Stand out through human taste and storytelling instead of generic AI output",
    ],
    format: "Video lessons",
    duration: "Self-paced · 5 modules",
    price: "$35 / ₦40,000",
    image: "/images/courses/ai-storytelling.jpg",
  },
  {
    slug: "1-on-1-mentorship",
    category: "mentorship",
    tag: "Mentorship",
    title: "1-on-1 Mentorship",
    summary:
      "Personal guidance on video editing, tech or business, built around your goals.",
    fullDescription:
      "Direct, personalized mentorship tailored completely to where you are right now. Whether you want to level up your video editing rate, launch a software product, or fix your client acquisition funnel, we build an actionable roadmap together.",
    bullets: [
      "A clear goal and roadmap",
      "Regular check-in calls",
      "Honest feedback on your work",
    ],
    benefits: [
      "A custom 30-to-90-day execution roadmap built around your skills and resources",
      "Direct critique of your edits, portfolio, outreach scripts, or code every week",
      "Private 1-on-1 strategy calls plus ongoing accountability check-ins",
      "Honest, practical guidance drawn from real building, freelancing, and shipping",
    ],
    format: "Private calls",
    duration: "Monthly / Custom cohort",
    price: "$120 / month (optional custom plans)",
    image: "/images/story/ch03-team-office.jpg",
  },
  {
    slug: "group-mentorship",
    category: "mentorship",
    tag: "Mentorship",
    title: "Group Mentorship",
    summary:
      "Learn alongside other builders and creators with shared sessions and accountability.",
    fullDescription:
      "A tight-knit cohort for ambitious editors, developers, and creators who want structure, live Q&A, peer reviews, and weekly momentum without going it alone.",
    bullets: [
      "Group calls and Q&A",
      "Peer feedback and support",
      "Shared goals and accountability",
    ],
    benefits: [
      "Weekly live group calls with breakdown sessions and open Q&A",
      "Constructive peer reviews on your edits, projects, and cold pitches",
      "Shared weekly milestones so you consistently finish what you start",
      "Network directly with serious builders and creators on the same path",
    ],
    format: "Group calls",
    duration: "4-week cohort",
    price: "$45 / cohort",
    image: "/images/story/brotherhood.jpg",
  },
  {
    slug: "live-editing-masterclass",
    category: "classes",
    tag: "Class",
    title: "Live Editing Masterclass",
    summary:
      "A hands-on class where you edit alongside Nosa and get feedback in real time.",
    fullDescription:
      "Watch a complete high-retention edit come together from raw footage to final export, ask questions live as decisions are made, and get immediate feedback on your timeline pacing and sound design.",
    bullets: [
      "Edit a full video live",
      "Ask questions as you go",
      "Take home the project files",
    ],
    benefits: [
      "See real-time creative decision making from rough cut to polished export",
      "Download practice footage, SFX stems, and reference project files",
      "Ask live questions tailored to your editing bottlenecks",
    ],
    format: "Live class",
    duration: "2-hour interactive session",
    image: "/images/courses/short-form-editing.jpg",
  },
  {
    slug: "live-build-workshop",
    category: "classes",
    tag: "Class",
    title: "Live Build Workshop",
    summary: "Watch an idea turn into a working app, step by step.",
    fullDescription:
      "An unscripted, practical build workshop showing how to scope an idea cleanly, wire up backend endpoints and APIs live, and push a working MVP online in one sitting.",
    bullets: [
      "Planning and scoping an idea",
      "Building with APIs live",
      "Launching and next steps",
    ],
    benefits: [
      "Learn how to scope small, shippable products instead of over-engineering",
      "Follow along step-by-step with clean architecture and real API integrations",
      "Get replay access and source code checklist after the live session",
    ],
    format: "Live workshop",
    duration: "2-hour build session",
    image: "/images/courses/fullstack-saas.jpg",
  },
  {
    slug: "editing-starter-pack",
    category: "materials",
    tag: "Material",
    title: "Editing Starter Pack",
    summary:
      "Templates, sound effects and a checklist to speed up your editing.",
    fullDescription:
      "Plug-and-play sound effects, pacing templates, and a pre-export quality checklist designed so you stop hunting for assets before every edit and start shipping cleanly.",
    bullets: [
      "Editing templates",
      "Sound effects collection",
      "Pre-export checklist",
    ],
    benefits: [
      "Cut editing setup time in half with curated SFX and transition packs",
      "Keep pacing and loudness consistent across every client delivery",
      "Use the pre-export checklist before sending any draft to a client",
    ],
    format: "Digital download",
    duration: "Instant access",
    image: "/images/works/video-editing.jpg",
  },
  {
    slug: "client-outreach-toolkit",
    category: "materials",
    tag: "Material",
    title: "Client Outreach Toolkit",
    summary:
      "Message templates, a pricing guide and a pitch checklist for finding your first clients.",
    fullDescription:
      "Practical cold email scripts, LinkedIn DM frameworks, pricing tiers, and follow-up cadences refined through hundreds of real outreach conversations.",
    bullets: [
      "Email and message templates",
      "Pricing guide",
      "Pitch checklist",
    ],
    benefits: [
      "Proven cold email and DM templates you can adapt without sounding robotic",
      "Clear pricing anchor sheet for per-video, monthly retainer, and project rates",
      "Step-by-step follow-up checklist so good leads never fall through the cracks",
    ],
    format: "Digital download",
    duration: "Instant access",
    image: "/images/story/late-grind.jpg",
    imagePosition: "center 68%",
  },
];

export const SERVICES_LIST = [
  {
    num: "01",
    title: "Video Editing",
    description:
      "Short-form, long-form, ads and social content, with sound design, pacing and transitions that hold attention.",
  },
  {
    num: "02",
    title: "Websites and Web Apps",
    description:
      "Designed and built from scratch: responsive, fast and ready to launch.",
  },
  {
    num: "03",
    title: "Software and Business Tools",
    description:
      "Custom systems for inventory, operations and more, with APIs, payments and other integrations.",
  },
  {
    num: "04",
    title: "Content Creation and Strategy",
    description:
      "Content plans and production that build an audience, credibility and clients.",
  },
  {
    num: "05",
    title: "Design and Branding",
    description:
      "Visual identity, interfaces and creative assets that look consistent and professional.",
  },
  {
    num: "06",
    title: "AI and Automation",
    description:
      "Using AI tools and integrations to make workflows faster and cheaper.",
  },
  {
    num: "07",
    title: "Something Else",
    description:
      "Not on the list? Tell me about it. I’ll be honest about whether I’m the right person, and find a way to make it work.",
  },
] as const;

export const PROCESS_STEPS = [
  {
    step: "Step 1",
    title: "Brief",
    description: "Tell me about your project, goals and timeline.",
  },
  {
    step: "Step 2",
    title: "Proposal",
    description: "You receive a clear scope, price and schedule.",
  },
  {
    step: "Step 3",
    title: "Build",
    description: "I create it and keep you updated along the way.",
  },
  {
    step: "Step 4",
    title: "Deliver",
    description: "Revisions, handover and support after launch.",
  },
] as const;

export const PARTNERSHIPS = [
  {
    title: "Brand Collaborations",
    description:
      "Video and content collaborations that put your product or story in front of the right audience.",
    alt: "Brand collaborations icon",
  },
  {
    title: "Business and Tech Partnerships",
    description:
      "Co-building products, platforms and integrations, from software tools to fintech ideas.",
    alt: "Business and tech partnerships icon",
  },
  {
    title: "Creator Collaborations",
    description:
      "Joint content, shared projects and cross-promotion with creators and educators.",
    alt: "Creator collaborations icon",
  },
  {
    title: "Education Partnerships",
    description:
      "Workshops, classes and mentorship programmes for schools, communities and organisations.",
    alt: "Education partnerships icon",
  },
  {
    title: "Referral and Affiliate",
    description:
      "Earn by referring clients, or promote courses and tools you believe in.",
    alt: "Referral and affiliate icon",
  },
  {
    title: "Sponsorships and Events",
    description:
      "Speaking, panels and sponsored content for events and communities.",
    alt: "Sponsorships and events icon",
  },
] as const;

export const CONTACT_LINKS = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/nosa-osaghae-7a4472405",
    arrow: "↗",
    external: true,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/nosa87014",
    arrow: "↗",
    external: true,
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@thetechweapon",
    arrow: "↗",
    external: true,
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/2349030275188",
    arrow: "↗",
    external: true,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/1D8psrooHQ/",
    arrow: "↗",
    external: true,
  },
] as const;
