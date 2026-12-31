import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type DeviceType = "Mobile" | "Tablet" | "Desktop" | "Bot";

export interface PageVisitEntry {
  path: string;
  title?: string;
  enteredAt: string;
  lastActiveAt: string;
  durationSeconds: number;
}

export interface VisitorSession {
  id: string;
  ip: string;
  country: string;
  city?: string;
  region?: string;
  device: string;
  deviceType: DeviceType;
  browser: string;
  os: string;
  userAgent: string;
  referrer?: string;
  startedAt: string;
  lastSeenAt: string;
  pages: PageVisitEntry[];
}

export interface ContactReply {
  id: string;
  body: string;
  sentAt: string;
  resendId?: string;
  status: "sent" | "logged_no_key" | "failed";
  error?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  sourcePage: string;
  ip?: string;
  country?: string;
  createdAt: string;
  status: "unread" | "replied";
  replies: ContactReply[];
}

export interface SentEmailRecord {
  id: string;
  resendId?: string;
  from: string;
  to: string[];
  subject: string;
  html: string;
  text?: string;
  kind: "compose" | "reply" | "notification";
  status: "sent" | "logged_no_key" | "failed";
  error?: string;
  createdAt: string;
}

export type BlockType =
  | "hero"
  | "text"
  | "feature_grid"
  | "image"
  | "cta"
  | "contact_form"
  | "html_embed";

export interface BuilderBlock {
  id: string;
  type: BlockType;
  heading?: string;
  subheading?: string;
  body?: string;
  buttonLabel?: string;
  buttonHref?: string;
  imageUrl?: string;
  imageAlt?: string;
  secondaryHeading?: string;
  secondaryBody?: string;
  align?: "left" | "center";
  code?: string;
}

export interface CustomPageRecord {
  slug: string;
  title: string;
  description: string;
  mode: "builder" | "code";
  overrideMode: "replace" | "append";
  published: boolean;
  blocks: BuilderBlock[];
  html: string;
  css: string;
  js: string;
  updatedAt: string;
}

export interface SiteDatabase {
  visitors: VisitorSession[];
  messages: ContactMessage[];
  emails: SentEmailRecord[];
  pages: Record<string, CustomPageRecord>;
}

const DEFAULT_DB: SiteDatabase = {
  visitors: [],
  messages: [],
  emails: [],
  pages: {},
};

function getDbPath() {
  if (process.env.SITE_DB_PATH) {
    return process.env.SITE_DB_PATH;
  }
  if (process.env.VERCEL || process.env.NETLIFY) {
    return path.join("/tmp", "nosa-site-db.json");
  }
  return path.join(process.cwd(), "data", "site-db.json");
}

let writeChain: Promise<unknown> = Promise.resolve();

export async function readDb(): Promise<SiteDatabase> {
  const dbPath = getDbPath();
  try {
    const raw = await readFile(/*turbopackIgnore: true*/ dbPath, "utf8");
    const parsed = JSON.parse(raw) as Partial<SiteDatabase>;
    return {
      visitors: Array.isArray(parsed.visitors) ? parsed.visitors : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      emails: Array.isArray(parsed.emails) ? parsed.emails : [],
      pages:
        parsed.pages && typeof parsed.pages === "object" ? parsed.pages : {},
    };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

export async function mutateDb<T>(
  mutator: (db: SiteDatabase) => Promise<T> | T
): Promise<T> {
  const run = writeChain.then(async () => {
    const db = await readDb();
    const result = await mutator(db);
    const dbPath = getDbPath();
    await mkdir(/*turbopackIgnore: true*/ path.dirname(dbPath), { recursive: true });
    await writeFile(/*turbopackIgnore: true*/ dbPath, JSON.stringify(db, null, 2), "utf8");
    return result;
  });

  writeChain = run.catch(() => undefined);
  return run;
}

export function normalizeSlug(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "/") return "/";
  const cleaned = trimmed
    .replace(/^\/+/, "")
    .replace(/\/+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9/_-]/g, "-");
  return cleaned ? `/${cleaned}` : "/";
}

export async function getPublishedPage(
  slug: string
): Promise<CustomPageRecord | null> {
  const normalized = normalizeSlug(slug);
  const db = await readDb();
  const page = db.pages[normalized];
  if (!page || !page.published) return null;
  return page;
}
