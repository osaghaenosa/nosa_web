import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  mutateDb,
  normalizeSlug,
  readDb,
  type CustomPageRecord,
} from "@/lib/storage";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = await readDb();
  return NextResponse.json({ pages: Object.values(db.pages) });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as Partial<CustomPageRecord>;
  const rawSlug = (body.slug || "").trim();
  if (!rawSlug) {
    return NextResponse.json(
      { error: "Page slug is required (e.g. / or /launch)." },
      { status: 400 }
    );
  }

  const slug = normalizeSlug(rawSlug);
  if (slug === "/admin" || slug.startsWith("/admin/") || slug.startsWith("/api")) {
    return NextResponse.json(
      { error: "Reserved system route cannot be overridden." },
      { status: 400 }
    );
  }

  const record: CustomPageRecord = {
    slug,
    title: (body.title || slug).trim(),
    description: (body.description || "").trim(),
    mode: body.mode === "code" ? "code" : "builder",
    overrideMode: body.overrideMode === "append" ? "append" : "replace",
    published: Boolean(body.published),
    blocks: Array.isArray(body.blocks) ? body.blocks : [],
    html: typeof body.html === "string" ? body.html : "",
    css: typeof body.css === "string" ? body.css : "",
    js: typeof body.js === "string" ? body.js : "",
    updatedAt: new Date().toISOString(),
  };

  await mutateDb((db) => {
    db.pages[slug] = record;
  });

  try {
    revalidatePath(slug);
  } catch {
    // Ignore revalidation errors in non-standard contexts
  }

  return NextResponse.json({ ok: true, page: record });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const rawSlug = searchParams.get("slug") || "";
  if (!rawSlug) {
    return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  }
  const slug = normalizeSlug(rawSlug);

  await mutateDb((db) => {
    delete db.pages[slug];
  });

  try {
    revalidatePath(slug);
  } catch {
    // Ignore
  }

  return NextResponse.json({ ok: true });
}
