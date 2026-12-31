import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  FOUNDER_EMAIL,
  getDefaultFromAddress,
  isResendConfigured,
} from "@/lib/resend";
import { mutateDb, readDb } from "@/lib/storage";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await readDb();
  return NextResponse.json({
    visitors: db.visitors,
    messages: db.messages,
    emails: db.emails,
    pages: Object.values(db.pages),
    resendConfigured: isResendConfigured(),
    founderEmail: FOUNDER_EMAIL,
    defaultFrom: getDefaultFromAddress(),
  });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const target = searchParams.get("target");

  if (target === "visitors") {
    await mutateDb((db) => {
      db.visitors = [];
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid target" }, { status: 400 });
}
