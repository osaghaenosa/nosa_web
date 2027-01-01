import { NextResponse } from "next/server";
import {
  extractClientIp,
  extractGeo,
  parseUserAgent,
} from "@/lib/analytics-parser";
import { recordVisitorPing } from "@/lib/storage";

interface TrackPayload {
  sessionId?: string;
  path?: string;
  title?: string;
  referrer?: string;
  deltaSeconds?: number;
  isEnter?: boolean;
}

export async function POST(request: Request) {
  try {
    const raw = await request.text();
    const body = (raw ? JSON.parse(raw) : {}) as TrackPayload;
    const sessionId = (body.sessionId || "").trim().slice(0, 80);
    const pagePath = (body.path || "/").trim().slice(0, 200);

    if (!sessionId || pagePath.startsWith("/admin")) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const ua = request.headers.get("user-agent") || "";
    const ip = extractClientIp(request.headers);
    const geo = extractGeo(request.headers, ip);
    const dev = parseUserAgent(ua);
    const delta =
      typeof body.deltaSeconds === "number" &&
      Number.isFinite(body.deltaSeconds) &&
      body.deltaSeconds > 0
        ? Math.min(Math.round(body.deltaSeconds), 300)
        : 0;

    await recordVisitorPing({
      sessionId,
      ip,
      country: geo.country,
      city: geo.city,
      region: geo.region,
      device: dev.device,
      deviceType: dev.deviceType,
      browser: dev.browser,
      os: dev.os,
      userAgent: ua.slice(0, 350),
      referrer: body.referrer?.slice(0, 300) || undefined,
      path: pagePath,
      title: body.title?.slice(0, 120),
      deltaSeconds: delta,
      isEnter: body.isEnter,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Analytics track error:", err);
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
