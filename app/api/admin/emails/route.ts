import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  FOUNDER_EMAIL,
  getDefaultFromAddress,
  listResendEmails,
  sendWithResend,
} from "@/lib/resend";
import { mutateDb, readDb } from "@/lib/storage";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [remote, db] = await Promise.all([listResendEmails(), readDb()]);

  return NextResponse.json({
    configured: remote.configured,
    remoteOk: remote.ok,
    remoteError: remote.error,
    remoteEmails: remote.emails,
    localEmails: db.emails,
    founderEmail: FOUNDER_EMAIL,
    defaultFrom: getDefaultFromAddress(),
  });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    from?: string;
    to?: string;
    subject?: string;
    html?: string;
    text?: string;
    replyTo?: string;
  };

  const to = (body.to || "").trim();
  const subject = (body.subject || "").trim();
  const rawBody = (body.html || body.text || "").trim();

  if (!to) {
    return NextResponse.json(
      { error: "Recipient email is required." },
      { status: 400 }
    );
  }
  if (!subject) {
    return NextResponse.json(
      { error: "Subject is required." },
      { status: 400 }
    );
  }
  if (!rawBody) {
    return NextResponse.json(
      { error: "Email body is required." },
      { status: 400 }
    );
  }

  const html =
    body.html && /<[a-z][\s\S]*>/i.test(body.html)
      ? body.html
      : `<div style="font-family:Inter,system-ui,sans-serif;line-height:1.6;white-space:pre-wrap">${rawBody
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")}</div>`;

  const result = await sendWithResend({
    from: body.from,
    to,
    subject,
    html,
    text: body.text || rawBody,
    replyTo: body.replyTo || FOUNDER_EMAIL,
    kind: "compose",
  });

  await mutateDb((db) => {
    db.emails.unshift(result.record);
  });

  return NextResponse.json({
    ok: result.ok,
    status: result.status,
    error: result.error,
    record: result.record,
  });
}
