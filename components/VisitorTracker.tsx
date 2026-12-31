"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

function getOrCreateSessionId(): string {
  try {
    const key = "nosa_visitor_sid";
    let sid = sessionStorage.getItem(key);
    if (!sid) {
      sid = `v_${Date.now().toString(36)}_${Math.random()
        .toString(36)
        .slice(2, 10)}`;
      sessionStorage.setItem(key, sid);
    }
    return sid;
  } catch {
    return `v_${Date.now().toString(36)}_${Math.random()
      .toString(36)
      .slice(2, 8)}`;
  }
}

function sendTrack(
  payload: {
    sessionId: string;
    path: string;
    title?: string;
    referrer?: string;
    deltaSeconds: number;
    isEnter?: boolean;
  },
  useBeacon = false
) {
  const json = JSON.stringify(payload);
  if (useBeacon && typeof navigator !== "undefined" && navigator.sendBeacon) {
    const blob = new Blob([json], { type: "application/json" });
    navigator.sendBeacon("/api/analytics/track", blob);
    return;
  }

  fetch("/api/analytics/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: json,
    keepalive: true,
  }).catch(() => undefined);
}

export function VisitorTracker() {
  const pathname = usePathname();
  const lastFlushRef = useRef<number>(0);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const sessionId = getOrCreateSessionId();
    lastFlushRef.current = Date.now();

    sendTrack({
      sessionId,
      path: pathname,
      title: document.title,
      referrer: document.referrer || undefined,
      deltaSeconds: 0,
      isEnter: true,
    });

    const flush = (useBeacon: boolean) => {
      const now = Date.now();
      const delta = Math.round((now - lastFlushRef.current) / 1000);
      lastFlushRef.current = now;
      if (delta <= 0) return;

      sendTrack(
        {
          sessionId,
          path: pathname,
          title: document.title,
          deltaSeconds: delta,
        },
        useBeacon
      );
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        flush(false);
      } else {
        lastFlushRef.current = Date.now();
      }
    }, 10000);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        flush(true);
      } else {
        lastFlushRef.current = Date.now();
      }
    };

    const onPageHide = () => {
      flush(true);
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      flush(true);
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [pathname]);

  return null;
}
