import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { FOUNDER_EMAIL, sendWithResend } from "@/lib/resend";
import { mutateDb } from "@/lib/storage";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    reply?: string;
    subject?: string;
  };
  const replyText = (body.reply || "").trim();
  if (!replyText) {
    return NextResponse.json(
      { error: "Reply message cannot be empty." },
      { status: 400 }
    );
  }

  let targetEmail = "";
  let targetName = "";
  let origSubject = "";
  let origMessage = "";

  const found = await mutateDb((db) => {
    const msg = db.messages.find((m) => m.id === id);
    if (!msg) return null;
    targetEmail = msg.email;
    targetName = msg.name;
    origSubject = msg.subject;
    origMessage = msg.message;
    return msg;
  });

  if (!found) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  const subject =
    body.subject?.trim() ||
    (origSubject.toLowerCase().startsWith("re:")
      ? origSubject
      : `Re: ${origSubject}`);

  const html = `
    <div style="font-family:Inter,system-ui,sans-serif;max-width:560px;line-height:1.6;color:#0f0f0f">
      <p style="margin:0 0 12px">Hi ${escapeHtml(targetName)},</p>
      <div style="white-space:pre-wrap;margin:0 0 20px">${escapeHtml(replyText)}</div>
      <p style="margin:0 0 20px;color:#555550">— Nosa Osaghae<br/><span style="font-size:12px">${FOUNDER_EMAIL}</span></p>
      <hr style="border:none;border-top:1px solid #e8e8e4;margin:18px 0"/>
      <p style="font-size:12px;color:#77776f;margin:0 0 6px">Your original message:</p>
      <blockquote style="margin:0;padding-left:12px;border-left:2px solid #e8e8e4;color:#555550;white-space:pre-wrap;font-size:13px">${escapeHtml(origMessage)}</blockquote>
    </div>
  `;

  const mailRes = await sendWithResend({
    to: targetEmail,
    subject,
    html,
    text: `Hi ${targetName},\n\n${replyText}\n\n— Nosa Osaghae (${FOUNDER_EMAIL})\n\nOriginal message:\n${origMessage}`,
    replyTo: FOUNDER_EMAIL,
    kind: "reply",
  });

  const replyEntry = {
    id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    body: replyText,
    sentAt: mailRes.record.createdAt,
    resendId: mailRes.resendId,
    status: mailRes.status,
    error: mailRes.error,
  };

  const updated = await mutateDb((db) => {
    const msg = db.messages.find((m) => m.id === id);
    if (msg) {
      msg.replies.push(replyEntry);
      msg.status = "replied";
    }
    db.emails.unshift(mailRes.record);
    return msg || null;
  });

  return NextResponse.json({
    ok: mailRes.ok,
    reply: replyEntry,
    message: updated,
    error: mailRes.error,
  });
}
