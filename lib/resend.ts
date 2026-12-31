import type { SentEmailRecord } from "@/lib/storage";

export const FOUNDER_EMAIL = "founder@nosaosaghae.com";

export function getDefaultFromAddress(): string {
  return (
    process.env.RESEND_FROM_EMAIL || `Nosa Osaghae <${FOUNDER_EMAIL}>`
  );
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export interface SendResendParams {
  from?: string;
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  kind?: SentEmailRecord["kind"];
}

export async function sendWithResend(params: SendResendParams): Promise<{
  ok: boolean;
  resendId?: string;
  status: SentEmailRecord["status"];
  error?: string;
  record: SentEmailRecord;
}> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = params.from?.trim() || getDefaultFromAddress();
  const toList = Array.isArray(params.to)
    ? params.to.map((x) => x.trim()).filter(Boolean)
    : params.to
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);

  const id = `eml_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const createdAt = new Date().toISOString();

  if (!apiKey) {
    const error = "RESEND_API_KEY is not configured in environment variables.";
    const record: SentEmailRecord = {
      id,
      from,
      to: toList,
      subject: params.subject,
      html: params.html,
      text: params.text,
      kind: params.kind || "compose",
      status: "logged_no_key",
      error,
      createdAt,
    };
    return { ok: false, status: "logged_no_key", error, record };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: toList,
        subject: params.subject,
        html: params.html,
        text: params.text,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      error?: string;
    };

    if (!res.ok) {
      const error =
        data.message || data.error || `Resend API error (${res.status})`;
      const record: SentEmailRecord = {
        id,
        from,
        to: toList,
        subject: params.subject,
        html: params.html,
        text: params.text,
        kind: params.kind || "compose",
        status: "failed",
        error,
        createdAt,
      };
      return { ok: false, status: "failed", error, record };
    }

    const record: SentEmailRecord = {
      id,
      resendId: data.id,
      from,
      to: toList,
      subject: params.subject,
      html: params.html,
      text: params.text,
      kind: params.kind || "compose",
      status: "sent",
      createdAt,
    };
    return { ok: true, resendId: data.id, status: "sent", record };
  } catch (err) {
    const error =
      err instanceof Error ? err.message : "Network error calling Resend API";
    const record: SentEmailRecord = {
      id,
      from,
      to: toList,
      subject: params.subject,
      html: params.html,
      text: params.text,
      kind: params.kind || "compose",
      status: "failed",
      error,
      createdAt,
    };
    return { ok: false, status: "failed", error, record };
  }
}

export interface ResendRemoteEmail {
  id: string;
  to: string[];
  from: string;
  subject: string;
  created_at: string;
  last_event?: string;
}

export async function listResendEmails(): Promise<{
  ok: boolean;
  configured: boolean;
  emails: ResendRemoteEmail[];
  error?: string;
}> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      configured: false,
      emails: [],
      error: "RESEND_API_KEY is not set in environment variables.",
    };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      cache: "no-store",
    });

    const data = (await res.json().catch(() => ({}))) as {
      data?: ResendRemoteEmail[];
      message?: string;
    };

    if (!res.ok) {
      return {
        ok: false,
        configured: true,
        emails: [],
        error: data.message || `Resend API error (${res.status})`,
      };
    }

    return {
      ok: true,
      configured: true,
      emails: Array.isArray(data.data) ? data.data : [],
    };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      emails: [],
      error:
        err instanceof Error ? err.message : "Failed to query Resend API",
    };
  }
}
