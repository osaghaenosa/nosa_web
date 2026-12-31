import { NextResponse } from "next/server";
import { extractClientIp, extractGeo } from "@/lib/analytics-parser";
import { FOUNDER_EMAIL, sendWithResend } from "@/lib/resend";
import { mutateDb, type ContactMessage } from "@/lib/storage";

interface ContactBody {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  sourcePage?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as ContactBody;
    const name = (body.name || "").trim().slice(0, 120) || "Website Visitor";
    const email = (body.email || "").trim().slice(0, 160);
    const subject =
      (body.subject || "").trim().slice(0, 180) ||
      `Direct message from ${name}`;
    const message = (body.message || "").trim().slice(0, 5000);
    const sourcePage = (body.sourcePage || "/contact").trim().slice(0, 120);

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!message || message.length < 2) {
      return NextResponse.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    const ip = extractClientIp(request.headers);
    const geo = extractGeo(request.headers, ip);
    const now = new Date().toISOString();

    const entry: ContactMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name,
      email,
      subject,
      message,
      sourcePage,
      ip,
      country: geo.country,
      createdAt: now,
      status: "unread",
      replies: [],
    };

    const html = `
      <div style="font-family:Inter,system-ui,sans-serif;max-width:560px;line-height:1.6;color:#0f0f0f">
        <p style="font-size:12px;color:#77776f;margin:0 0 8px">New direct message from ${escapeHtml(sourcePage)}</p>
        <h2 style="margin:0 0 12px">${escapeHtml(subject)}</h2>
        <p style="margin:0 0 4px"><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
        <p style="margin:0 0 16px"><strong>Location / IP:</strong> ${escapeHtml(geo.country)} · ${escapeHtml(ip)}</p>
        <div style="padding:16px;border-radius:12px;background:#f2f2ef;white-space:pre-wrap">${escapeHtml(message)}</div>
      </div>
    `;

    const mailRes = await sendWithResend({
      to: FOUNDER_EMAIL,
      subject: `[Website Contact] ${subject}`,
      html,
      text: `From: ${name} (${email})\nPage: ${sourcePage}\n\n${message}`,
      replyTo: email,
      kind: "notification",
    });

    await mutateDb((db) => {
      db.messages.unshift(entry);
      db.emails.unshift(mailRes.record);
    });

    return NextResponse.json({
      ok: true,
      id: entry.id,
      emailDelivered: mailRes.ok,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to send your message right now." },
      { status: 500 }
    );
  }
}
