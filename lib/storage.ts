import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { MongoClient, type Db } from "mongodb";
import { Pool } from "pg";
import { COURSE_OFFERS, type OfferCategory } from "@/lib/portfolio-data";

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

export interface CourseRecord {
  id: string;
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
  published: boolean;
  updatedAt: string;
}

export interface SiteDatabase {
  visitors: VisitorSession[];
  messages: ContactMessage[];
  emails: SentEmailRecord[];
  pages: Record<string, CustomPageRecord>;
  courses?: CourseRecord[] | null;
}

export interface StorageStatusInfo {
  backend: "mongodb" | "postgres" | "upstash" | "local_file" | "ephemeral_tmp";
  persistent: boolean;
  label: string;
}

const DEFAULT_DB: SiteDatabase = {
  visitors: [],
  messages: [],
  emails: [],
  pages: {},
  courses: null,
};

function getMongoConfig(): { uri: string; dbName: string } | null {
  const uri = (
    process.env.MONGODB_URI ||
    process.env.MONGO_URL ||
    process.env.MONGODB_URL ||
    ""
  ).trim();
  if (!uri) return null;

  const explicitDb = (process.env.MONGODB_DB_NAME || "").trim();
  if (explicitDb) return { uri, dbName: explicitDb };

  try {
    const parsed = new URL(uri);
    const pathDb = parsed.pathname.replace(/^\/+/, "").split("/")[0]?.trim();
    return { uri, dbName: pathDb || "nosa_web" };
  } catch {
    return { uri, dbName: "nosa_web" };
  }
}

function getPostgresUrl(): string | null {
  const url =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NETLIFY_DATABASE_URL ||
    "";
  return url.trim() || null;
}

function getUpstashConfig(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ""
  ).trim();
  if (url && token) return { url, token };
  return null;
}

export function getStorageInfo(): StorageStatusInfo {
  if (getMongoConfig()) {
    return {
      backend: "mongodb",
      persistent: true,
      label: "MongoDB Database Connected",
    };
  }
  if (getPostgresUrl()) {
    return {
      backend: "postgres",
      persistent: true,
      label: "PostgreSQL Database Connected",
    };
  }
  if (getUpstashConfig()) {
    return {
      backend: "upstash",
      persistent: true,
      label: "Upstash Redis Connected",
    };
  }
  if (process.env.VERCEL || process.env.NETLIFY) {
    return {
      backend: "ephemeral_tmp",
      persistent: false,
      label: "Ephemeral /tmp Storage (Set MONGODB_URI)",
    };
  }
  return {
    backend: "local_file",
    persistent: true,
    label: "Local Disk Database (data/site-db.json)",
  };
}

// ============================================================
// 0. MONGODB BACKEND
// ============================================================
interface MongoSiteKvDoc {
  _id: string;
  data: unknown;
  updatedAt: string;
}

const globalForMongo = globalThis as unknown as {
  __nosaMongoClientPromise?: Promise<MongoClient>;
  __nosaMongoUri?: string;
  __nosaMongoIdxInit?: Promise<void>;
};

async function getMongoDb(): Promise<Db> {
  const cfg = getMongoConfig()!;
  if (
    !globalForMongo.__nosaMongoClientPromise ||
    globalForMongo.__nosaMongoUri !== cfg.uri
  ) {
    const client = new MongoClient(cfg.uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    globalForMongo.__nosaMongoUri = cfg.uri;
    globalForMongo.__nosaMongoClientPromise = client.connect().catch((err) => {
      globalForMongo.__nosaMongoClientPromise = undefined;
      globalForMongo.__nosaMongoIdxInit = undefined;
      throw err;
    });
  }

  const connectedClient = await globalForMongo.__nosaMongoClientPromise;
  const db = connectedClient.db(cfg.dbName);

  if (!globalForMongo.__nosaMongoIdxInit) {
    globalForMongo.__nosaMongoIdxInit = (async () => {
      const visitorsCol = db.collection<VisitorSession>("visitors");
      await Promise.all([
        visitorsCol.createIndex({ id: 1 }, { unique: true }),
        visitorsCol.createIndex({ lastSeenAt: -1 }),
      ]);
    })().catch((err) => {
      globalForMongo.__nosaMongoIdxInit = undefined;
      throw err;
    });
  }

  await globalForMongo.__nosaMongoIdxInit;
  return db;
}

async function mongoReadKv<T>(db: Db, key: string, fallback: T): Promise<T> {
  const kv = db.collection<MongoSiteKvDoc>("site_kv");
  const doc = await kv.findOne({ _id: key });
  if (!doc || doc.data === undefined) return fallback;
  return doc.data as T;
}

async function mongoWriteKv<T>(db: Db, key: string, data: T): Promise<void> {
  const kv = db.collection<MongoSiteKvDoc>("site_kv");
  await kv.updateOne(
    { _id: key },
    {
      $set: {
        data,
        updatedAt: new Date().toISOString(),
      },
    },
    { upsert: true }
  );
}

// ============================================================
// 1. POSTGRESQL BACKEND
// ============================================================
const globalForPg = globalThis as unknown as {
  __nosaPgPool?: Pool;
  __nosaPgInit?: Promise<void>;
};

function getPgPool(): Pool {
  if (!globalForPg.__nosaPgPool) {
    const conn = getPostgresUrl()!;
    const isLocal =
      conn.includes("localhost") ||
      conn.includes("127.0.0.1") ||
      conn.includes("sslmode=disable");
    globalForPg.__nosaPgPool = new Pool({
      connectionString: conn,
      max: 5,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
    });
  }
  return globalForPg.__nosaPgPool;
}

async function ensurePgTables(): Promise<Pool> {
  const pool = getPgPool();
  if (!globalForPg.__nosaPgInit) {
    globalForPg.__nosaPgInit = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS nosa_visitors (
          id TEXT PRIMARY KEY,
          ip TEXT NOT NULL,
          country TEXT NOT NULL,
          city TEXT,
          region TEXT,
          device TEXT NOT NULL,
          device_type TEXT NOT NULL,
          browser TEXT NOT NULL,
          os TEXT NOT NULL,
          user_agent TEXT NOT NULL,
          referrer TEXT,
          started_at TIMESTAMPTZ NOT NULL,
          last_seen_at TIMESTAMPTZ NOT NULL,
          pages JSONB NOT NULL DEFAULT '[]'::jsonb
        );
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS idx_nosa_visitors_last_seen
        ON nosa_visitors (last_seen_at DESC);
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS nosa_site_kv (
          key TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
    })().catch((err) => {
      globalForPg.__nosaPgInit = undefined;
      throw err;
    });
  }
  await globalForPg.__nosaPgInit;
  return pool;
}

async function pgReadKv<T>(key: string, fallback: T): Promise<T> {
  const pool = await ensurePgTables();
  const res = await pool.query<{ data: T }>(
    `SELECT data FROM nosa_site_kv WHERE key = $1 LIMIT 1`,
    [key]
  );
  if (res.rows.length === 0) return fallback;
  return res.rows[0].data;
}

async function pgWriteKv<T>(key: string, data: T): Promise<void> {
  const pool = await ensurePgTables();
  await pool.query(
    `INSERT INTO nosa_site_kv (key, data, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
    [key, JSON.stringify(data)]
  );
}

function mapPgVisitorRow(row: Record<string, unknown>): VisitorSession {
  return {
    id: String(row.id),
    ip: String(row.ip || "127.0.0.1"),
    country: String(row.country || "Unknown"),
    city: row.city ? String(row.city) : undefined,
    region: row.region ? String(row.region) : undefined,
    device: String(row.device || "Unknown"),
    deviceType: (row.device_type as DeviceType) || "Desktop",
    browser: String(row.browser || "Unknown"),
    os: String(row.os || "Unknown"),
    userAgent: String(row.user_agent || ""),
    referrer: row.referrer ? String(row.referrer) : undefined,
    startedAt: new Date(String(row.started_at)).toISOString(),
    lastSeenAt: new Date(String(row.last_seen_at)).toISOString(),
    pages: Array.isArray(row.pages) ? (row.pages as PageVisitEntry[]) : [],
  };
}

// ============================================================
// 2. UPSTASH REDIS / VERCEL KV BACKEND
// ============================================================
const UPSTASH_KEY = "nosa_site_db_v1";

async function upstashRead(): Promise<SiteDatabase> {
  const cfg = getUpstashConfig()!;
  const res = await fetch(`${cfg.url}/get/${encodeURIComponent(UPSTASH_KEY)}`, {
    headers: { Authorization: `Bearer ${cfg.token}` },
    cache: "no-store",
  });
  if (!res.ok) {
    return structuredClone(DEFAULT_DB);
  }
  const json = (await res.json()) as { result?: string | null };
  if (!json.result) return structuredClone(DEFAULT_DB);
  try {
    const parsed = JSON.parse(json.result) as Partial<SiteDatabase>;
    return normalizeDbShape(parsed);
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

async function upstashWrite(db: SiteDatabase): Promise<void> {
  const cfg = getUpstashConfig()!;
  await fetch(`${cfg.url}/set/${encodeURIComponent(UPSTASH_KEY)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(JSON.stringify(db)),
  });
}

// ============================================================
// 3. LOCAL FILE FALLBACK
// ============================================================
function getDbPath() {
  if (process.env.SITE_DB_PATH) {
    return process.env.SITE_DB_PATH;
  }
  if (process.env.VERCEL || process.env.NETLIFY) {
    return path.join("/tmp", "nosa-site-db.json");
  }
  return path.join(process.cwd(), "data", "site-db.json");
}

function normalizeDbShape(parsed: Partial<SiteDatabase>): SiteDatabase {
  return {
    visitors: Array.isArray(parsed.visitors) ? parsed.visitors : [],
    messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    emails: Array.isArray(parsed.emails) ? parsed.emails : [],
    pages:
      parsed.pages && typeof parsed.pages === "object" ? parsed.pages : {},
    courses: Array.isArray(parsed.courses) ? parsed.courses : null,
  };
}

async function fileRead(): Promise<SiteDatabase> {
  const dbPath = getDbPath();
  try {
    const raw = await readFile(/*turbopackIgnore: true*/ dbPath, "utf8");
    return normalizeDbShape(JSON.parse(raw) as Partial<SiteDatabase>);
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

async function fileWrite(db: SiteDatabase): Promise<void> {
  const dbPath = getDbPath();
  await mkdir(/*turbopackIgnore: true*/ path.dirname(dbPath), {
    recursive: true,
  });
  await writeFile(
    /*turbopackIgnore: true*/ dbPath,
    JSON.stringify(db, null, 2),
    "utf8"
  );
}

// ============================================================
// UNIFIED PUBLIC DATABASE API
// ============================================================
let writeChain: Promise<unknown> = Promise.resolve();

export async function readDb(): Promise<SiteDatabase> {
  if (getMongoConfig()) {
    const db = await getMongoDb();
    const [visitors, messages, emails, pages, courses] = await Promise.all([
      db
        .collection<VisitorSession>("visitors")
        .find({}, { projection: { _id: 0 } })
        .sort({ lastSeenAt: -1 })
        .limit(1000)
        .toArray(),
      mongoReadKv<ContactMessage[]>(db, "messages", []),
      mongoReadKv<SentEmailRecord[]>(db, "emails", []),
      mongoReadKv<Record<string, CustomPageRecord>>(db, "pages", {}),
      mongoReadKv<CourseRecord[] | null>(db, "courses", null),
    ]);
    return {
      visitors: Array.isArray(visitors) ? visitors : [],
      messages: Array.isArray(messages) ? messages : [],
      emails: Array.isArray(emails) ? emails : [],
      pages: pages && typeof pages === "object" ? pages : {},
      courses: Array.isArray(courses) ? courses : null,
    };
  }

  if (getPostgresUrl()) {
    const pool = await ensurePgTables();
    const [visRes, messages, emails, pages, courses] = await Promise.all([
      pool.query(
        `SELECT * FROM nosa_visitors ORDER BY last_seen_at DESC LIMIT 1000`
      ),
      pgReadKv<ContactMessage[]>("messages", []),
      pgReadKv<SentEmailRecord[]>("emails", []),
      pgReadKv<Record<string, CustomPageRecord>>("pages", {}),
      pgReadKv<CourseRecord[] | null>("courses", null),
    ]);
    return {
      visitors: visRes.rows.map(mapPgVisitorRow),
      messages: Array.isArray(messages) ? messages : [],
      emails: Array.isArray(emails) ? emails : [],
      pages: pages && typeof pages === "object" ? pages : {},
      courses: Array.isArray(courses) ? courses : null,
    };
  }

  if (getUpstashConfig()) {
    return upstashRead();
  }

  return fileRead();
}

export async function mutateDb<T>(
  mutator: (db: SiteDatabase) => Promise<T> | T
): Promise<T> {
  const run = writeChain.then(async () => {
    if (getMongoConfig()) {
      const mdb = await getMongoDb();
      const db = await readDb();
      const result = await mutator(db);
      const writes: Promise<void>[] = [
        mongoWriteKv(mdb, "messages", db.messages),
        mongoWriteKv(mdb, "emails", db.emails),
        mongoWriteKv(mdb, "pages", db.pages),
      ];
      if (Array.isArray(db.courses)) {
        writes.push(mongoWriteKv(mdb, "courses", db.courses));
      }
      await Promise.all(writes);
      return result;
    }

    if (getPostgresUrl()) {
      const db = await readDb();
      const result = await mutator(db);
      const writes: Promise<void>[] = [
        pgWriteKv("messages", db.messages),
        pgWriteKv("emails", db.emails),
        pgWriteKv("pages", db.pages),
      ];
      if (Array.isArray(db.courses)) {
        writes.push(pgWriteKv("courses", db.courses));
      }
      await Promise.all(writes);
      return result;
    }

    if (getUpstashConfig()) {
      const db = await upstashRead();
      const result = await mutator(db);
      await upstashWrite(db);
      return result;
    }

    const db = await fileRead();
    const result = await mutator(db);
    await fileWrite(db);
    return result;
  });

  writeChain = run.catch(() => undefined);
  return run;
}

export interface VisitorPingInput {
  sessionId: string;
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
  path: string;
  title?: string;
  deltaSeconds: number;
  isEnter?: boolean;
}

export async function recordVisitorPing(input: VisitorPingInput): Promise<void> {
  const now = new Date().toISOString();

  if (getMongoConfig()) {
    const db = await getMongoDb();
    const col = db.collection<VisitorSession>("visitors");
    const existing = await col.findOne(
      { id: input.sessionId },
      { projection: { _id: 0 } }
    );

    if (!existing) {
      const newSession: VisitorSession = {
        id: input.sessionId,
        ip: input.ip,
        country: input.country,
        city: input.city,
        region: input.region,
        device: input.device,
        deviceType: input.deviceType,
        browser: input.browser,
        os: input.os,
        userAgent: input.userAgent,
        referrer: input.referrer,
        startedAt: now,
        lastSeenAt: now,
        pages: [
          {
            path: input.path,
            title: input.title,
            enteredAt: now,
            lastActiveAt: now,
            durationSeconds: input.deltaSeconds,
          },
        ],
      };

      const upsertRes = await col.updateOne(
        { id: input.sessionId },
        { $setOnInsert: newSession },
        { upsert: true }
      );
      if (upsertRes.upsertedCount > 0) {
        return;
      }
      // Concurrent request inserted first; re-fetch and append cleanly below.
      const raced = await col.findOne(
        { id: input.sessionId },
        { projection: { _id: 0 } }
      );
      if (raced) {
        const pages: PageVisitEntry[] = Array.isArray(raced.pages)
          ? [...raced.pages]
          : [];
        const lastPage = pages[pages.length - 1];
        if (!lastPage || lastPage.path !== input.path) {
          pages.push({
            path: input.path,
            title: input.title,
            enteredAt: now,
            lastActiveAt: now,
            durationSeconds: input.deltaSeconds,
          });
        } else {
          lastPage.lastActiveAt = now;
          lastPage.durationSeconds += input.deltaSeconds;
        }
        await col.updateOne(
          { id: input.sessionId },
          { $set: { lastSeenAt: now, pages } }
        );
      }
      return;
    }

    const pages: PageVisitEntry[] = Array.isArray(existing.pages)
      ? [...existing.pages]
      : [];
    const lastPage = pages[pages.length - 1];

    if (!lastPage || lastPage.path !== input.path) {
      pages.push({
        path: input.path,
        title: input.title,
        enteredAt: now,
        lastActiveAt: now,
        durationSeconds: input.deltaSeconds,
      });
    } else {
      lastPage.lastActiveAt = now;
      lastPage.durationSeconds += input.deltaSeconds;
      if (input.title && !lastPage.title) {
        lastPage.title = input.title;
      }
    }

    const nextIp =
      existing.ip === "127.0.0.1" && input.ip !== "127.0.0.1"
        ? input.ip
        : existing.ip;
    const nextCountry =
      (existing.country === "Unknown" ||
        existing.country === "Localhost (DEV)") &&
      input.country !== "Unknown"
        ? input.country
        : existing.country;

    await col.updateOne(
      { id: input.sessionId },
      {
        $set: {
          ip: nextIp,
          country: nextCountry,
          lastSeenAt: now,
          pages,
        },
      }
    );
    return;
  }

  if (getPostgresUrl()) {
    const pool = await ensurePgTables();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const existing = await client.query<{
        ip: string;
        country: string;
        pages: PageVisitEntry[];
      }>(
        `SELECT ip, country, pages FROM nosa_visitors WHERE id = $1 FOR UPDATE`,
        [input.sessionId]
      );

      if (existing.rows.length === 0) {
        const initialPages: PageVisitEntry[] = [
          {
            path: input.path,
            title: input.title,
            enteredAt: now,
            lastActiveAt: now,
            durationSeconds: input.deltaSeconds,
          },
        ];
        await client.query(
          `INSERT INTO nosa_visitors (
            id, ip, country, city, region, device, device_type, browser, os,
            user_agent, referrer, started_at, last_seen_at, pages
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb)`,
          [
            input.sessionId,
            input.ip,
            input.country,
            input.city || null,
            input.region || null,
            input.device,
            input.deviceType,
            input.browser,
            input.os,
            input.userAgent,
            input.referrer || null,
            now,
            now,
            JSON.stringify(initialPages),
          ]
        );
      } else {
        const row = existing.rows[0];
        const pages: PageVisitEntry[] = Array.isArray(row.pages)
          ? [...row.pages]
          : [];
        const lastPage = pages[pages.length - 1];

        if (!lastPage || lastPage.path !== input.path) {
          pages.push({
            path: input.path,
            title: input.title,
            enteredAt: now,
            lastActiveAt: now,
            durationSeconds: input.deltaSeconds,
          });
        } else {
          lastPage.lastActiveAt = now;
          lastPage.durationSeconds += input.deltaSeconds;
          if (input.title && !lastPage.title) {
            lastPage.title = input.title;
          }
        }

        const nextIp =
          row.ip === "127.0.0.1" && input.ip !== "127.0.0.1"
            ? input.ip
            : row.ip;
        const nextCountry =
          (row.country === "Unknown" || row.country === "Localhost (DEV)") &&
          input.country !== "Unknown"
            ? input.country
            : row.country;

        await client.query(
          `UPDATE nosa_visitors
           SET ip = $2, country = $3, last_seen_at = $4, pages = $5::jsonb
           WHERE id = $1`,
          [input.sessionId, nextIp, nextCountry, now, JSON.stringify(pages)]
        );
      }

      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw err;
    } finally {
      client.release();
    }
    return;
  }

  await mutateDb((db) => {
    let session = db.visitors.find((v) => v.id === input.sessionId);
    if (!session) {
      session = {
        id: input.sessionId,
        ip: input.ip,
        country: input.country,
        city: input.city,
        region: input.region,
        device: input.device,
        deviceType: input.deviceType,
        browser: input.browser,
        os: input.os,
        userAgent: input.userAgent,
        referrer: input.referrer,
        startedAt: now,
        lastSeenAt: now,
        pages: [],
      };
      db.visitors.unshift(session);
      if (db.visitors.length > 1000) {
        db.visitors.length = 1000;
      }
    } else {
      session.lastSeenAt = now;
      if (session.ip === "127.0.0.1" && input.ip !== "127.0.0.1") {
        session.ip = input.ip;
      }
      if (
        (session.country === "Unknown" ||
          session.country === "Localhost (DEV)") &&
        input.country !== "Unknown"
      ) {
        session.country = input.country;
      }
    }

    const lastPage = session.pages[session.pages.length - 1];
    if (!lastPage || lastPage.path !== input.path) {
      session.pages.push({
        path: input.path,
        title: input.title,
        enteredAt: now,
        lastActiveAt: now,
        durationSeconds: input.deltaSeconds,
      });
    } else {
      lastPage.lastActiveAt = now;
      lastPage.durationSeconds += input.deltaSeconds;
      if (input.title && !lastPage.title) {
        lastPage.title = input.title;
      }
    }
  });
}

export async function clearAllVisitors(): Promise<void> {
  if (getMongoConfig()) {
    const db = await getMongoDb();
    await db.collection<VisitorSession>("visitors").deleteMany({});
    return;
  }
  if (getPostgresUrl()) {
    const pool = await ensurePgTables();
    await pool.query(`DELETE FROM nosa_visitors`);
    return;
  }
  await mutateDb((db) => {
    db.visitors = [];
  });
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
  if (getMongoConfig()) {
    const db = await getMongoDb();
    const pages = await mongoReadKv<Record<string, CustomPageRecord>>(
      db,
      "pages",
      {}
    );
    const page = pages[normalized];
    if (!page || !page.published) return null;
    return page;
  }
  if (getPostgresUrl()) {
    const pages = await pgReadKv<Record<string, CustomPageRecord>>("pages", {});
    const page = pages[normalized];
    if (!page || !page.published) return null;
    return page;
  }
  const db = await readDb();
  const page = db.pages[normalized];
  if (!page || !page.published) return null;
  return page;
}

export function slugifyCourseTitle(raw: string): string {
  return (
    raw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `course-${Date.now()}`
  );
}

export function getSeededCourses(): CourseRecord[] {
  const now = new Date("2026-12-31T00:00:00.000Z").toISOString();
  return COURSE_OFFERS.map((offer, idx) => ({
    id: `crs_seed_${idx + 1}`,
    slug: offer.slug,
    category: offer.category,
    tag: offer.tag,
    title: offer.title,
    summary: offer.summary,
    fullDescription: offer.fullDescription,
    bullets: [...offer.bullets],
    benefits: [...offer.benefits],
    format: offer.format,
    duration: offer.duration || "",
    price: offer.price || "",
    ctaLabel: offer.ctaLabel || "",
    ctaHref: offer.ctaHref || "",
    image: offer.image,
    imagePosition: offer.imagePosition || "center 24%",
    published: true,
    updatedAt: now,
  }));
}

export async function getCourses(opts?: {
  publishedOnly?: boolean;
}): Promise<CourseRecord[]> {
  let list: CourseRecord[] | null = null;
  if (getMongoConfig()) {
    const db = await getMongoDb();
    list = await mongoReadKv<CourseRecord[] | null>(db, "courses", null);
  } else if (getPostgresUrl()) {
    list = await pgReadKv<CourseRecord[] | null>("courses", null);
  } else {
    const db = await readDb();
    list = Array.isArray(db.courses) ? db.courses : null;
  }

  const resolved = Array.isArray(list) ? list : getSeededCourses();
  if (opts?.publishedOnly) {
    return resolved.filter((c) => c.published !== false);
  }
  return resolved;
}

export async function getCourseBySlug(
  slug: string,
  opts?: { includeUnpublished?: boolean }
): Promise<CourseRecord | null> {
  const target = slugifyCourseTitle(slug);
  const courses = await getCourses({
    publishedOnly: !opts?.includeUnpublished,
  });
  return courses.find((c) => slugifyCourseTitle(c.slug) === target) || null;
}

export async function upsertCourse(
  input: Partial<CourseRecord>
): Promise<CourseRecord> {
  const now = new Date().toISOString();
  return mutateDb((db) => {
    const list: CourseRecord[] = Array.isArray(db.courses)
      ? [...db.courses]
      : getSeededCourses();

    const title = (input.title || "").trim();
    const baseSlug = slugifyCourseTitle(input.slug || title);
    const id = (input.id || "").trim() || `crs_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const existingIdx = list.findIndex((c) => c.id === id);

    // Ensure unique slug among other courses
    let uniqueSlug = baseSlug;
    let suffix = 2;
    while (
      list.some(
        (c, idx) => idx !== existingIdx && c.slug === uniqueSlug
      )
    ) {
      uniqueSlug = `${baseSlug}-${suffix++}`;
    }

    const category: OfferCategory =
      input.category === "mentorship" ||
      input.category === "classes" ||
      input.category === "materials"
        ? input.category
        : "courses";

    const defaultTag =
      category === "mentorship"
        ? "Mentorship"
        : category === "classes"
          ? "Class"
          : category === "materials"
            ? "Material"
            : "Course";

    const record: CourseRecord = {
      id,
      slug: uniqueSlug,
      category,
      tag: (input.tag || "").trim() || defaultTag,
      title,
      summary: (input.summary || "").trim(),
      fullDescription: (input.fullDescription || "").trim(),
      bullets: Array.isArray(input.bullets)
        ? input.bullets.map((b) => String(b).trim()).filter(Boolean)
        : [],
      benefits: Array.isArray(input.benefits)
        ? input.benefits.map((b) => String(b).trim()).filter(Boolean)
        : [],
      format: (input.format || "").trim() || "Video lessons",
      duration: (input.duration || "").trim(),
      price: (input.price || "").trim(),
      ctaLabel: (input.ctaLabel || "").trim(),
      ctaHref: (input.ctaHref || "").trim(),
      image:
        (input.image || "").trim() || "/images/courses/short-form-editing.jpg",
      imagePosition: (input.imagePosition || "").trim() || "center 24%",
      published: input.published !== undefined ? Boolean(input.published) : true,
      updatedAt: now,
    };

    if (existingIdx >= 0) {
      list[existingIdx] = record;
    } else {
      list.unshift(record);
    }

    db.courses = list;
    return record;
  });
}

export async function deleteCourse(idOrSlug: string): Promise<void> {
  const key = idOrSlug.trim();
  await mutateDb((db) => {
    const list: CourseRecord[] = Array.isArray(db.courses)
      ? [...db.courses]
      : getSeededCourses();
    db.courses = list.filter((c) => c.id !== key && c.slug !== key);
  });
}
