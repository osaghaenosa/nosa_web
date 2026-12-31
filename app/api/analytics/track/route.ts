import { NextResponse } from "next/server";
import {
  extractClientIp,
  extractGeo,
  parseUserAgent,
} from "@/lib/analytics-parser";
import { mutateDb } from "@/lib/storage";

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
    const body = (await request.json().catch(() => ({}))) as TrackPayload;
    const sessionId = (body.sessionId || "").trim().slice(0, 80);
    const pagePath = (body.path || "/").trim().slice(0, 200);

    if (!sessionId || pagePath.startsWith("/admin")) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const ua = request.headers.get("user-agent") || "";
    const ip = extractClientIp(request.headers);
    const geo = extractGeo(request.headers, ip);
    const dev = parseUserAgent(ua);
    const now = new Date().toISOString();
    const delta =
      typeof body.deltaSeconds === "number" &&
      Number.isFinite(body.deltaSeconds) &&
      body.deltaSeconds > 0
        ? Math.min(Math.round(body.deltaSeconds), 300)
        : 0;

    await mutateDb((db) => {
      let session = db.visitors.find((v) => v.id === sessionId);
      if (!session) {
        session = {
          id: sessionId,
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
        if (session.ip === "127.0.0.1" && ip !== "127.0.0.1") {
          session.ip = ip;
        }
        if (
          (session.country === "Unknown" ||
            session.country === "Localhost (DEV)") &&
          geo.country !== "Unknown"
        ) {
          session.country = geo.country;
        }
      }

      const lastPage = session.pages[session.pages.length - 1];
      if (body.isEnter || !lastPage || lastPage.path !== pagePath) {
        if (!lastPage || lastPage.path !== pagePath || body.isEnter) {
          // Only push a new entry if path changed or session has no pages yet
          if (!lastPage || lastPage.path !== pagePath) {
            session.pages.push({
              path: pagePath,
              title: body.title?.slice(0, 120),
              enteredAt: now,
              lastActiveAt: now,
              durationSeconds: delta,
            });
          } else {
            lastPage.lastActiveAt = now;
            lastPage.durationSeconds += delta;
          }
        }
      } else {
        lastPage.lastActiveAt = now;
        lastPage.durationSeconds += delta;
        if (body.title && !lastPage.title) {
          lastPage.title = body.title.slice(0, 120);
        }
      }
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
