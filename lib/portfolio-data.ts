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
    image: "/images/story/ch04-client-meeting.jpg",
    imagePosition: "center 24%",
    icon: "/images/projects/zacnosinventory.png",
    iconAlt: "Zacnos Inventory icon",
    imageAlt: "Business meeting discussing Zacnos Inventory operations",
  },
  {
    title: "Sharp Aza",
    role: "Fintech concept",
    description:
      "A financial technology concept built around bill payments, gift cards, cryptocurrency conversions, and referrals.",
    image: "/images/story/native-kaftan.jpg",
    imagePosition: "center 22%",
    icon: "/images/projects/sharpaza.png",
    iconAlt: "Sharp Aza icon",
    imageAlt: "Nosa Osaghae building Sharp Aza fintech concept",
  },
  {
    title: "Video Editing",
    role: "Creative work · Full portfolio",
    description:
      "Started on a phone in early 2026. Editing, sound design, and pacing that earned about $1,000 and paid off the debt.",
    image: "/images/story/bleed01-frame.jpg",
    imagePosition: "center 32%",
    icon: "/images/projects/video-editing.svg",
    iconAlt: "Video editing icon",
    imageAlt: "Nosa Osaghae framing a visual story with his hands",
    href: "/video-editing",
  },
  {
    title: "TikTok",
    role: "Content",
    description:
      "An account that reached 500 followers, with thousands of likes and videos in the tens of thousands of views.",
    image: "/images/story/ch05-creator-mic.jpg",
    imagePosition: "center 20%",
    icon: "/images/projects/tiktok.svg",
    iconAlt: "TikTok icon",
    imageAlt: "Nosa Osaghae filming content outdoors with a clip-on microphone",
    href: "https://www.tiktok.com/@thetechweapon",
  },
  {
    title: "YouTube Channel",
    role: "Content · Finance and economics",
    description:
      "A channel that crossed 1,000 subscribers, with one video passing 120,000 views.",
    image: "/images/story/late-grind.jpg",
    imagePosition: "center 68%",
    icon: "/images/projects/youtube.svg",
    iconAlt: "YouTube channel icon",
    imageAlt: "Nosa Osaghae behind the scenes creating YouTube content",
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
  category: OfferCategory;
  tag: string;
  title: string;
  summary: string;
  bullets: [string, string, string];
  format: string;
  image: string;
  imagePosition?: string;
}

export const COURSE_OFFERS: CourseOffer[] = [
  {
    category: "courses",
    tag: "Course",
    title: "Phone-First Video Editing",
    summary:
      "Learn to edit videos that hold attention using just your phone.",
    bullets: [
      "An editing workflow from start to finish",
      "Sound design and transitions",
      "Pacing that keeps people watching",
    ],
    format: "Video lessons",
    image: "/images/courses/short-form-editing.jpg",
  },
  {
    category: "courses",
    tag: "Course",
    title: "From Skill to Paid Work",
    summary:
      "Position your skills, find clients and turn attention into money.",
    bullets: [
      "Positioning and clear offers",
      "Outreach and cold email basics",
      "Pricing and negotiation",
    ],
    format: "Video lessons",
    image: "/images/story/ch04-client-meeting.jpg",
  },
  {
    category: "courses",
    tag: "Course",
    title: "Ship Your First Software Product",
    summary: "Go from an idea in your head to a working product.",
    bullets: [
      "Connecting APIs and integrations",
      "Backends and interfaces",
      "Deploying a real application",
    ],
    format: "Video lessons and projects",
    image: "/images/courses/fullstack-saas.jpg",
  },
  {
    category: "courses",
    tag: "Course",
    title: "Create and Sell with AI",
    summary:
      "Use your skills and the tools you already have to make something people will pay for.",
    bullets: [
      "Knowing what to create",
      "Knowing who needs it",
      "Positioning and selling it",
    ],
    format: "Video lessons",
    image: "/images/courses/ai-storytelling.jpg",
  },
  {
    category: "mentorship",
    tag: "Mentorship",
    title: "1-on-1 Mentorship",
    summary:
      "Personal guidance on video editing, tech or business, built around your goals.",
    bullets: [
      "A clear goal and roadmap",
      "Regular check-in calls",
      "Honest feedback on your work",
    ],
    format: "Private calls",
    image: "/images/story/ch03-team-office.jpg",
  },
  {
    category: "mentorship",
    tag: "Mentorship",
    title: "Group Mentorship",
    summary:
      "Learn alongside other builders and creators with shared sessions and accountability.",
    bullets: [
      "Group calls and Q&A",
      "Peer feedback and support",
      "Shared goals and accountability",
    ],
    format: "Group calls",
    image: "/images/story/brotherhood.jpg",
  },
  {
    category: "classes",
    tag: "Class",
    title: "Live Editing Masterclass",
    summary:
      "A hands-on class where you edit alongside Nosa and get feedback in real time.",
    bullets: [
      "Edit a full video live",
      "Ask questions as you go",
      "Take home the project files",
    ],
    format: "Live class",
    image: "/images/courses/short-form-editing.jpg",
  },
  {
    category: "classes",
    tag: "Class",
    title: "Live Build Workshop",
    summary: "Watch an idea turn into a working app, step by step.",
    bullets: [
      "Planning and scoping an idea",
      "Building with APIs live",
      "Launching and next steps",
    ],
    format: "Live workshop",
    image: "/images/courses/fullstack-saas.jpg",
  },
  {
    category: "materials",
    tag: "Material",
    title: "Editing Starter Pack",
    summary:
      "Templates, sound effects and a checklist to speed up your editing.",
    bullets: [
      "Editing templates",
      "Sound effects collection",
      "Pre-export checklist",
    ],
    format: "Digital download",
    image: "/images/story/bleed01-frame.jpg",
  },
  {
    category: "materials",
    tag: "Material",
    title: "Client Outreach Toolkit",
    summary:
      "Message templates, a pricing guide and a pitch checklist for finding your first clients.",
    bullets: [
      "Email and message templates",
      "Pricing guide",
      "Pitch checklist",
    ],
    format: "Digital download",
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
