"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminCoursesPanel } from "@/components/AdminCoursesPanel";
import type {
  BlockType,
  BuilderBlock,
  ContactMessage,
  CourseRecord,
  CustomPageRecord,
  DeviceType,
  SentEmailRecord,
  StorageStatusInfo,
  VisitorSession,
} from "@/lib/storage";
import type { ResendRemoteEmail } from "@/lib/resend";

type AdminTab =
  | "overview"
  | "courses"
  | "visitors"
  | "messages"
  | "emails"
  | "studio";

const EXISTING_ROUTES = [
  { slug: "/", label: "Home (/)" },
  { slug: "/about", label: "About (/about)" },
  { slug: "/works", label: "Works (/works)" },
  { slug: "/courses", label: "Courses (/courses)" },
  { slug: "/services", label: "Services (/services)" },
  { slug: "/partners", label: "Partners (/partners)" },
  { slug: "/contact", label: "Contact (/contact)" },
  { slug: "/video-editing", label: "Editing (/video-editing)" },
];

const BLOCK_TEMPLATES: {
  type: BlockType;
  label: string;
  create: () => BuilderBlock;
}[] = [
  {
    type: "hero",
    label: "Hero Section",
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: "hero",
      subheading: "ANNOUNCEMENT",
      heading: "Headline goes here",
      body: "Write a clear, concise introduction for this page.",
      buttonLabel: "Get in touch",
      buttonHref: "/contact",
      align: "left",
    }),
  },
  {
    type: "text",
    label: "Text / Story Block",
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: "text",
      heading: "Section Heading",
      body: "Write your story, update, or detailed content here.",
      align: "left",
    }),
  },
  {
    type: "feature_grid",
    label: "2-Col Feature",
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: "feature_grid",
      heading: "First Highlight",
      body: "Describe the first key benefit or milestone.",
      secondaryHeading: "Second Highlight",
      secondaryBody: "Describe the second key benefit or milestone.",
    }),
  },
  {
    type: "image",
    label: "Image Banner",
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: "image",
      imageUrl: "/images/story/ch02-studio-phone.jpg",
      imageAlt: "Nosa Osaghae studio",
      heading: "Optional caption for this image.",
    }),
  },
  {
    type: "cta",
    label: "CTA Banner",
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: "cta",
      subheading: "NEXT STEP",
      heading: "Let's build something together.",
      buttonLabel: "Contact Me",
      buttonHref: "/contact",
    }),
  },
  {
    type: "contact_form",
    label: "Direct Contact Form",
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: "contact_form",
    }),
  },
  {
    type: "html_embed",
    label: "Custom HTML / JS Block",
    create: () => ({
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: "html_embed",
      code: `<div style="padding:24px;border:1px solid var(--line);border-radius:16px">\n  <h3>Interactive HTML/JS Block</h3>\n  <p id="demo-status">Ready.</p>\n</div>`,
    }),
  },
];

function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m < 60) return `${m}m ${rem}s`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function AdminDashboard({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [loadingData, setLoadingData] = useState(false);
  const [liveMode, setLiveMode] = useState(true);
  const [storageInfo, setStorageInfo] = useState<StorageStatusInfo | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const [visitors, setVisitors] = useState<VisitorSession[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [localEmails, setLocalEmails] = useState<SentEmailRecord[]>([]);
  const [remoteEmails, setRemoteEmails] = useState<ResendRemoteEmail[]>([]);
  const [remoteEmailError, setRemoteEmailError] = useState<string | undefined>();
  const [resendConfigured, setResendConfigured] = useState(false);
  const [founderEmail, setFounderEmail] = useState("founder@nosaosaghae.com");
  const [defaultFrom, setDefaultFrom] = useState(
    "Nosa Osaghae <founder@nosaosaghae.com>"
  );
  const [pages, setPages] = useState<CustomPageRecord[]>([]);
  const [courses, setCourses] = useState<CourseRecord[]>([]);

  // Visitors filters
  const [visitorQuery, setVisitorQuery] = useState("");
  const [deviceFilter, setDeviceFilter] = useState<"All" | DeviceType>("All");

  // Inbox reply state
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replySending, setReplySending] = useState(false);
  const [replyBanner, setReplyBanner] = useState<string | null>(null);

  // Resend Compose state
  const [composeFrom, setComposeFrom] = useState(
    "Nosa Osaghae <founder@nosaosaghae.com>"
  );
  const [composeTo, setComposeTo] = useState("founder@nosaosaghae.com");
  const [composeSubject, setComposeSubject] = useState("");
  const [composeBody, setComposeBody] = useState("");
  const [composeSending, setComposeSending] = useState(false);
  const [composeBanner, setComposeBanner] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  // Page Studio state
  const [studioSlug, setStudioSlug] = useState("/");
  const [newSlugInput, setNewSlugInput] = useState("");
  const [studioTitle, setStudioTitle] = useState("Home");
  const [studioDesc, setStudioDesc] = useState("");
  const [studioMode, setStudioMode] = useState<"builder" | "code">("builder");
  const [studioOverrideMode, setStudioOverrideMode] = useState<
    "replace" | "append"
  >("append");
  const [studioPublished, setStudioPublished] = useState(false);
  const [studioBlocks, setStudioBlocks] = useState<BuilderBlock[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragPaletteType, setDragPaletteType] = useState<BlockType | null>(null);
  const [studioHtml, setStudioHtml] = useState(
    `<section class="custom-hero">\n  <span class="tag">LIVE EDITION</span>\n  <h1>Built inside Page Studio</h1>\n  <p id="live-msg">Interactive HTML + CSS + JavaScript page.</p>\n  <button id="demo-btn" type="button">Test Interactive JS</button>\n</section>`
  );
  const [studioCss, setStudioCss] = useState(
    `.custom-hero {\n  max-width: 820px;\n  margin: 64px auto;\n  padding: 40px 28px;\n  border: 1px solid var(--line);\n  border-radius: 24px;\n}\n.custom-hero h1 {\n  font-size: clamp(32px, 5vw, 56px);\n  letter-spacing: -0.04em;\n  margin: 12px 0;\n}\n.custom-hero button {\n  margin-top: 16px;\n  padding: 11px 22px;\n  border-radius: 999px;\n  border: 0;\n  background: var(--btn-bg);\n  color: var(--btn-fg);\n  font-weight: 600;\n  cursor: pointer;\n}`
  );
  const [studioJs, setStudioJs] = useState(
    `var btn = document.getElementById('demo-btn');\nvar msg = document.getElementById('live-msg');\nif (btn && msg) {\n  btn.addEventListener('click', function () {\n    msg.textContent = 'JavaScript executed at ' + new Date().toLocaleTimeString();\n  });\n}`
  );
  const [studioStatus, setStudioStatus] = useState<string | null>(null);
  const [savingPage, setSavingPage] = useState(false);

  const loadAll = useCallback(async (opts?: { silent?: boolean; visitorsOnly?: boolean }) => {
    const silent = opts?.silent ?? false;
    const visitorsOnly = opts?.visitorsOnly ?? false;
    if (!silent) setLoadingData(true);
    try {
      const ovPromise = fetch("/api/admin/overview", { cache: "no-store" });
      const emPromise = visitorsOnly
        ? Promise.resolve(null)
        : fetch("/api/admin/emails", { cache: "no-store" });

      const [ovRes, emRes] = await Promise.all([ovPromise, emPromise]);

      if (ovRes.status === 401) {
        setAuthenticated(false);
        return;
      }

      if (ovRes.ok) {
        const ov = (await ovRes.json()) as {
          visitors: VisitorSession[];
          messages: ContactMessage[];
          emails: SentEmailRecord[];
          pages: CustomPageRecord[];
          courses?: CourseRecord[];
          resendConfigured: boolean;
          founderEmail: string;
          defaultFrom: string;
          storage?: StorageStatusInfo;
          serverTime?: string;
        };
        setVisitors(ov.visitors || []);
        setMessages(ov.messages || []);
        setLocalEmails(ov.emails || []);
        setPages(ov.pages || []);
        if (Array.isArray(ov.courses)) setCourses(ov.courses);
        setResendConfigured(Boolean(ov.resendConfigured));
        setFounderEmail(ov.founderEmail || "founder@nosaosaghae.com");
        setDefaultFrom(ov.defaultFrom || "Nosa Osaghae <founder@nosaosaghae.com>");
        setComposeFrom((prev) => prev || ov.defaultFrom);
        if (ov.storage) setStorageInfo(ov.storage);
        setLastSyncedAt(ov.serverTime || new Date().toISOString());
      }

      if (emRes && emRes.ok) {
        const em = (await emRes.json()) as {
          remoteOk: boolean;
          remoteError?: string;
          remoteEmails: ResendRemoteEmail[];
          localEmails: SentEmailRecord[];
        };
        setRemoteEmails(em.remoteEmails || []);
        setRemoteEmailError(em.remoteError);
        if (Array.isArray(em.localEmails)) {
          setLocalEmails(em.localEmails);
        }
      }
    } finally {
      if (!silent) setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    const id = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(id);
  }, [authenticated, loadAll]);

  useEffect(() => {
    if (!authenticated || !liveMode) return;
    const interval = window.setInterval(() => {
      void loadAll({ silent: true, visitorsOnly: true });
    }, 3000);
    return () => window.clearInterval(interval);
  }, [authenticated, liveMode, loadAll]);

  const loadPageIntoStudio = useCallback(
    (slug: string, pageList: CustomPageRecord[] = pages) => {
      setStudioSlug(slug);
      setStudioStatus(null);
      const found = pageList.find((p) => p.slug === slug);
      if (found) {
        setStudioTitle(found.title);
        setStudioDesc(found.description);
        setStudioMode(found.mode);
        setStudioOverrideMode(found.overrideMode);
        setStudioPublished(found.published);
        setStudioBlocks(found.blocks);
        setSelectedBlockId(found.blocks[0]?.id || null);
        setStudioHtml(found.html);
        setStudioCss(found.css);
        setStudioJs(found.js);
      } else {
        setStudioTitle(slug === "/" ? "Home" : slug.replace("/", ""));
        setStudioDesc("");
        setStudioMode("builder");
        setStudioOverrideMode(
          EXISTING_ROUTES.some((r) => r.slug === slug) ? "append" : "replace"
        );
        setStudioPublished(false);
        setStudioBlocks([]);
        setSelectedBlockId(null);
      }
    },
    [pages]
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setAuthError(data.error || "Invalid password.");
      } else {
        setAuthenticated(true);
        setPassword("");
      }
    } catch {
      setAuthError("Network error signing in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const filteredVisitors = useMemo(() => {
    const q = visitorQuery.trim().toLowerCase();
    return visitors.filter((v) => {
      if (deviceFilter !== "All" && v.deviceType !== deviceFilter) {
        return false;
      }
      if (!q) return true;
      return (
        v.ip.toLowerCase().includes(q) ||
        v.country.toLowerCase().includes(q) ||
        v.device.toLowerCase().includes(q) ||
        v.pages.some((p) => p.path.toLowerCase().includes(q))
      );
    });
  }, [visitors, visitorQuery, deviceFilter]);

  const unreadCount = useMemo(
    () => messages.filter((m) => m.status === "unread").length,
    [messages]
  );

  const syncedMs = useMemo(
    () => (lastSyncedAt ? Date.parse(lastSyncedAt) : 0),
    [lastSyncedAt]
  );

  const isVisitorActive = useCallback(
    (v: VisitorSession) => {
      if (!syncedMs) return false;
      const seenMs = Date.parse(v.lastSeenAt);
      return Number.isFinite(seenMs) && syncedMs - seenMs <= 30_000;
    },
    [syncedMs]
  );

  const activeVisitorsCount = useMemo(
    () => visitors.filter((v) => isVisitorActive(v)).length,
    [visitors, isVisitorActive]
  );

  const selectedMessage = useMemo(
    () =>
      messages.find((m) => m.id === selectedMsgId) || messages[0] || null,
    [messages, selectedMsgId]
  );

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMessage || !replyText.trim()) return;
    setReplySending(true);
    setReplyBanner(null);

    try {
      const res = await fetch(
        `/api/admin/messages/${selectedMessage.id}/reply`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reply: replyText }),
        }
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        message?: ContactMessage;
      };
      if (data.message) {
        setMessages((prev) =>
          prev.map((m) => (m.id === data.message!.id ? data.message! : m))
        );
      }
      if (data.ok) {
        setReplyText("");
        setReplyBanner(
          `Reply emailed directly to ${selectedMessage.email} via Resend.`
        );
      } else {
        setReplyText("");
        setReplyBanner(
          data.error
            ? `Reply saved locally, Resend reported: ${data.error}`
            : "Reply saved locally."
        );
      }
      loadAll();
    } finally {
      setReplySending(false);
    }
  };

  const handleSendCompose = async (e: React.FormEvent) => {
    e.preventDefault();
    setComposeSending(true);
    setComposeBanner(null);

    try {
      const res = await fetch("/api/admin/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from: composeFrom || defaultFrom,
          to: composeTo,
          subject: composeSubject,
          html: composeBody,
          text: composeBody,
          replyTo: founderEmail,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (data.ok) {
        setComposeBanner({
          ok: true,
          text: `Email sent to ${composeTo} via Resend.`,
        });
        setComposeSubject("");
        setComposeBody("");
      } else {
        setComposeBanner({
          ok: false,
          text: data.error || "Email logged locally; Resend did not send.",
        });
      }
      loadAll();
    } finally {
      setComposeSending(false);
    }
  };

  const handleAddBlock = (type: BlockType) => {
    const tpl = BLOCK_TEMPLATES.find((t) => t.type === type);
    if (!tpl) return;
    const block = tpl.create();
    setStudioBlocks((prev) => [...prev, block]);
    setSelectedBlockId(block.id);
  };

  const handleMoveBlock = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= studioBlocks.length) return;
    setStudioBlocks((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleDropBlock = (targetIndex: number) => {
    if (dragPaletteType) {
      const tpl = BLOCK_TEMPLATES.find((t) => t.type === dragPaletteType);
      if (tpl) {
        const block = tpl.create();
        setStudioBlocks((prev) => {
          const next = [...prev];
          next.splice(targetIndex, 0, block);
          return next;
        });
        setSelectedBlockId(block.id);
      }
      setDragPaletteType(null);
      setDragIndex(null);
      return;
    }

    if (dragIndex === null || dragIndex < 0 || dragIndex === targetIndex) {
      setDragIndex(null);
      return;
    }
    setStudioBlocks((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDragIndex(null);
  };

  const selectedBlock = useMemo(
    () => studioBlocks.find((b) => b.id === selectedBlockId) || null,
    [studioBlocks, selectedBlockId]
  );

  const updateSelectedBlock = (patch: Partial<BuilderBlock>) => {
    if (!selectedBlockId) return;
    setStudioBlocks((prev) =>
      prev.map((b) => (b.id === selectedBlockId ? { ...b, ...patch } : b))
    );
  };

  const handleSavePage = async (publishOverride?: boolean) => {
    setSavingPage(true);
    setStudioStatus(null);
    const pub =
      typeof publishOverride === "boolean" ? publishOverride : studioPublished;
    if (typeof publishOverride === "boolean") {
      setStudioPublished(publishOverride);
    }

    try {
      const res = await fetch("/api/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: studioSlug,
          title: studioTitle,
          description: studioDesc,
          mode: studioMode,
          overrideMode: studioOverrideMode,
          published: pub,
          blocks: studioBlocks,
          html: studioHtml,
          css: studioCss,
          js: studioJs,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        page?: CustomPageRecord;
        error?: string;
      };
      if (res.ok && data.ok && data.page) {
        setStudioStatus(
          pub
            ? `Saved & published live at ${data.page.slug}`
            : `Saved draft for ${data.page.slug}`
        );
        await loadAll();
      } else {
        setStudioStatus(data.error || "Failed to save page.");
      }
    } finally {
      setSavingPage(false);
    }
  };

  const handleDeletePage = async (slug: string) => {
    await fetch(`/api/admin/pages?slug=${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    setStudioStatus(`Removed custom configuration for ${slug}`);
    await loadAll();
    loadPageIntoStudio("/", pages.filter((p) => p.slug !== slug));
  };

  const codePreviewSrcDoc = useMemo(() => {
    return `<!DOCTYPE html><html><head><style>body{margin:0;padding:16px;font-family:Inter,system-ui,sans-serif;background:#ffffff;color:#0f0f0f}:root{--line:#e8e8e4;--btn-bg:#0f0f0f;--btn-fg:#ffffff}${studioCss}</style></head><body>${studioHtml}<script>try{${studioJs}}catch(e){console.error(e)}</script></body></html>`;
  }, [studioHtml, studioCss, studioJs]);

  if (!authenticated) {
    return (
      <div className="adm-wrap" style={{ maxWidth: "460px", paddingTop: "80px" }}>
        <div className="adm-card" style={{ padding: "28px" }}>
          <p className="adm-kpi-label">Nosa Osaghae · Admin</p>
          <h1 style={{ margin: "0 0 8px", fontSize: "28px", letterSpacing: "-0.03em" }}>
            Sign in to Admin
          </h1>
          <p style={{ margin: "0 0 20px", fontSize: "14px", color: "var(--mute)" }}>
            Enter your admin password to view live visitor analytics, manage
            pages, reply to messages, and send Resend emails.
          </p>

          <form onSubmit={handleLogin} style={{ display: "grid", gap: "12px" }}>
            <input
              type="password"
              required
              autoFocus
              placeholder="Admin password"
              className="adm-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {authError ? (
              <p style={{ margin: 0, fontSize: "13px", color: "#ef4444" }}>
                {authError}
              </p>
            ) : null}
            <button type="submit" className="adm-btn" disabled={loggingIn}>
              {loggingIn ? "Signing in..." : "Open Admin Dashboard"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="adm-wrap">
      <div className="adm-head adm-shell-bar">
        <div>
          <p className="adm-kpi-label" style={{ marginBottom: "6px", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <span>Nosa Osaghae · Command Center</span>
            {storageInfo ? (
              <span className={`adm-pill ${storageInfo.persistent ? "green" : "red"}`}>
                {storageInfo.label}
              </span>
            ) : null}
          </p>
          <h1>Admin Dashboard</h1>
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            alignItems: "center",
          }}
        >
          <button
            type="button"
            className="adm-btn ghost"
            onClick={() => setLiveMode((v) => !v)}
            title="Toggle 3-second real-time visitor polling"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              borderColor: liveMode ? "var(--accent)" : undefined,
            }}
          >
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: liveMode ? "var(--accent)" : "var(--mute)",
              }}
            />
            {liveMode ? "LIVE · 3s" : "Live Paused"}
          </button>
          <button
            type="button"
            className="adm-btn ghost"
            onClick={() => void loadAll()}
            disabled={loadingData}
          >
            {loadingData ? "Refreshing..." : "Refresh Data"}
          </button>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="adm-btn ghost"
          >
            View Live Site ↗
          </a>
          <button
            type="button"
            className="adm-btn ghost"
            onClick={handleLogout}
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="adm-tabs" role="tablist" aria-label="Admin sections">
        {(
          [
            ["overview", "Overview"],
            ["courses", `Courses & Mentorships (${courses.length})`],
            ["visitors", `Visitors (${visitors.length})`],
            [
              "messages",
              `Direct Messages${unreadCount ? ` (${unreadCount} new)` : ""}`,
            ],
            ["emails", "Resend Emails"],
            ["studio", "Page Studio (Drag & Drop / Code)"],
          ] as [AdminTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`adm-tab ${tab === id ? "on" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {storageInfo && !storageInfo.persistent ? (
        <div
          className="adm-card"
          style={{
            marginBottom: "18px",
            borderColor: "rgba(239, 68, 68, 0.45)",
            background: "rgba(239, 68, 68, 0.06)",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
            }}
          >
            <div>
              <strong style={{ color: "#ef4444", fontSize: "13px" }}>
                Ephemeral Serverless Storage (/tmp)
              </strong>
              <p style={{ margin: "4px 0 0", fontSize: "12px", color: "var(--mute)" }}>
                Set <code>MONGODB_URI</code> (MongoDB Atlas),{" "}
                <code>DATABASE_URL</code> (PostgreSQL), or{" "}
                <code>UPSTASH_REDIS_REST_URL</code> +{" "}
                <code>UPSTASH_REDIS_REST_TOKEN</code> in your hosting environment
                variables so visitors persist permanently across instances.
              </p>
            </div>
            <span className="adm-pill red">Not Persistent</span>
          </div>
        </div>
      ) : null}

      {/* OVERVIEW TAB */}
      {tab === "overview" ? (
        <div style={{ display: "grid", gap: "20px" }}>
          <div className="adm-kpis">
            <div className="adm-card">
              <div className="adm-kpi-label">Tracked Visitors</div>
              <div className="adm-kpi-val">{visitors.length}</div>
              <p style={{ margin: "6px 0 0", fontSize: "12px", color: "var(--mute)" }}>
                <strong style={{ color: "var(--accent)" }}>
                  {activeVisitorsCount} active now
                </strong>{" "}
                · Mobile: {visitors.filter((v) => v.deviceType === "Mobile").length}{" "}
                · Desktop:{" "}
                {visitors.filter((v) => v.deviceType === "Desktop").length}
              </p>
            </div>
            <div className="adm-card">
              <div className="adm-kpi-label">Direct Messages</div>
              <div className="adm-kpi-val">{messages.length}</div>
              <p style={{ margin: "6px 0 0", fontSize: "12px", color: "var(--mute)" }}>
                {unreadCount} awaiting reply
              </p>
            </div>
            <div className="adm-card">
              <div className="adm-kpi-label">Resend API</div>
              <div className="adm-kpi-val">
                {resendConfigured ? "Connected" : "No Key"}
              </div>
              <p style={{ margin: "6px 0 0", fontSize: "12px", color: "var(--mute)" }}>
                {remoteEmails.length || localEmails.length} emails tracked
              </p>
            </div>
            <div className="adm-card">
              <div className="adm-kpi-label">Studio Pages</div>
              <div className="adm-kpi-val">
                {pages.filter((p) => p.published).length}
              </div>
              <p style={{ margin: "6px 0 0", fontSize: "12px", color: "var(--mute)" }}>
                {pages.length} total custom/edited pages
              </p>
            </div>
            <div className="adm-card">
              <div className="adm-kpi-label">Courses &amp; Mentorships</div>
              <div className="adm-kpi-val">
                {courses.filter((c) => c.published).length}
              </div>
              <p style={{ margin: "6px 0 0", fontSize: "12px", color: "var(--mute)" }}>
                <button
                  type="button"
                  onClick={() => setTab("courses")}
                  style={{
                    background: "none",
                    border: 0,
                    padding: 0,
                    color: "var(--fg)",
                    font: "inherit",
                    textDecoration: "underline",
                    cursor: "pointer",
                  }}
                >
                  Manage {courses.length} programmes →
                </button>
              </p>
            </div>
          </div>

          <div className="adm-split" style={{ gridTemplateColumns: "1fr 1fr" }}>
            <div className="adm-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "12px",
                }}
              >
                <h3 style={{ margin: 0 }}>Recent Visitors</h3>
                <button
                  type="button"
                  className="adm-btn ghost"
                  onClick={() => setTab("visitors")}
                >
                  View All
                </button>
              </div>
              {visitors.length === 0 ? (
                <p style={{ fontSize: "13px", color: "var(--mute)", margin: 0 }}>
                  No public visits recorded yet. Open any public page to test
                  live tracking.
                </p>
              ) : (
                <div style={{ display: "grid", gap: "10px" }}>
                  {visitors.slice(0, 5).map((v) => {
                    const totalSec = v.pages.reduce(
                      (sum, p) => sum + p.durationSeconds,
                      0
                    );
                    return (
                      <div
                        key={v.id}
                        style={{
                          padding: "10px 12px",
                          border: "1px solid var(--line)",
                          borderRadius: "12px",
                          fontSize: "13px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: "8px",
                          }}
                        >
                          <strong>
                            {v.country} · {v.ip}
                          </strong>
                          <div style={{ display: "flex", gap: "6px" }}>
                            {isVisitorActive(v) ? (
                              <span className="adm-pill green">Active now</span>
                            ) : null}
                            <span className="adm-pill">{v.deviceType}</span>
                          </div>
                        </div>
                        <div
                          style={{
                            color: "var(--mute)",
                            fontSize: "12px",
                            marginTop: "4px",
                          }}
                        >
                          {v.device} · {v.pages.length} page(s) ·{" "}
                          {formatDuration(totalSec)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="adm-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "12px",
                }}
              >
                <h3 style={{ margin: 0 }}>Latest Direct Messages</h3>
                <button
                  type="button"
                  className="adm-btn ghost"
                  onClick={() => setTab("messages")}
                >
                  Open Inbox
                </button>
              </div>
              {messages.length === 0 ? (
                <p style={{ fontSize: "13px", color: "var(--mute)", margin: 0 }}>
                  No direct messages yet. Visitors can message you from /contact.
                </p>
              ) : (
                <div style={{ display: "grid", gap: "10px" }}>
                  {messages.slice(0, 5).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSelectedMsgId(m.id);
                        setTab("messages");
                      }}
                      style={{
                        textAlign: "left",
                        padding: "10px 12px",
                        border: "1px solid var(--line)",
                        borderRadius: "12px",
                        background: "var(--bg)",
                        color: "var(--fg)",
                        cursor: "pointer",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "8px",
                          fontSize: "13px",
                        }}
                      >
                        <strong>{m.email}</strong>
                        <span
                          className={`adm-pill ${
                            m.status === "replied" ? "green" : "red"
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: "12px",
                          color: "var(--mute)",
                          marginTop: "4px",
                        }}
                      >
                        {m.subject}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* COURSES & MENTORSHIPS TAB */}
      {tab === "courses" ? (
        <AdminCoursesPanel courses={courses} onCoursesChange={setCourses} />
      ) : null}

      {/* VISITORS TAB */}
      {tab === "visitors" ? (
        <div style={{ display: "grid", gap: "16px" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              alignItems: "center",
            }}
          >
            <input
              type="search"
              className="adm-input"
              style={{ maxWidth: "320px" }}
              placeholder="Search IP, country, device, or page..."
              value={visitorQuery}
              onChange={(e) => setVisitorQuery(e.target.value)}
            />
            {(["All", "Mobile", "Tablet", "Desktop", "Bot"] as const).map(
              (dt) => (
                <button
                  key={dt}
                  type="button"
                  className={`adm-tab ${deviceFilter === dt ? "on" : ""}`}
                  onClick={() => setDeviceFilter(dt)}
                >
                  {dt}
                </button>
              )
            )}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "8px",
                marginLeft: "auto",
              }}
            >
              {storageInfo ? (
                <span
                  className={`adm-pill ${storageInfo.persistent ? "green" : "red"}`}
                  title={
                    lastSyncedAt
                      ? `Last synced ${formatDateTime(lastSyncedAt)}`
                      : undefined
                  }
                >
                  {storageInfo.label}
                </span>
              ) : null}
              <span className="adm-pill green">
                {activeVisitorsCount} Active Now
              </span>
              <button
                type="button"
                className="adm-btn danger"
                onClick={async () => {
                  await fetch("/api/admin/overview?target=visitors", {
                    method: "DELETE",
                  });
                  void loadAll();
                }}
              >
                Clear Logs
              </button>
            </div>
          </div>

          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Country &amp; IP</th>
                  <th>Device &amp; Type</th>
                  <th>Visited At</th>
                  <th>Pages Visited &amp; Time Stayed</th>
                  <th>Total Time</th>
                </tr>
              </thead>
              <tbody>
                {filteredVisitors.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ color: "var(--mute)" }}>
                      No matching visitor sessions found.
                    </td>
                  </tr>
                ) : (
                  filteredVisitors.map((v) => {
                    const totalSec = v.pages.reduce(
                      (s, p) => s + p.durationSeconds,
                      0
                    );
                    return (
                      <tr key={v.id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                            <strong>{v.country}</strong>
                            {v.city ? (
                              <span style={{ color: "var(--mute)" }}>
                                ({v.city})
                              </span>
                            ) : null}
                            {isVisitorActive(v) ? (
                              <span className="adm-pill green">Active now</span>
                            ) : null}
                          </div>
                          <div
                            style={{
                              fontFamily: "monospace",
                              fontSize: "12px",
                              color: "var(--mute)",
                              marginTop: "2px",
                            }}
                          >
                            {v.ip}
                          </div>
                        </td>
                        <td>
                          <span className="adm-pill">{v.deviceType}</span>
                          <div style={{ marginTop: "4px", fontSize: "12px" }}>
                            {v.device}
                          </div>
                        </td>
                        <td style={{ whiteSpace: "nowrap", fontSize: "12px" }}>
                          <div>Start: {formatDateTime(v.startedAt)}</div>
                          <div style={{ color: "var(--mute)" }}>
                            Last: {formatDateTime(v.lastSeenAt)}
                          </div>
                        </td>
                        <td>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "6px",
                            }}
                          >
                            {v.pages.map((p, idx) => (
                              <span
                                key={`${p.path}-${idx}`}
                                className="adm-pill"
                                title={`Entered ${formatDateTime(p.enteredAt)}`}
                              >
                                {p.path} · {formatDuration(p.durationSeconds)}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td style={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                          {formatDuration(totalSec)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* DIRECT MESSAGES & REPLY TAB */}
      {tab === "messages" ? (
        <div className="adm-split">
          <div className="adm-card" style={{ display: "grid", gap: "10px" }}>
            <h3 style={{ margin: 0 }}>Website Inbox ({messages.length})</h3>
            {messages.length === 0 ? (
              <p style={{ fontSize: "13px", color: "var(--mute)", margin: 0 }}>
                No messages yet. Visitors can contact you directly on /contact.
              </p>
            ) : (
              messages.map((m) => {
                const isSelected = selectedMessage?.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setSelectedMsgId(m.id);
                      setReplyBanner(null);
                    }}
                    style={{
                      textAlign: "left",
                      padding: "12px",
                      borderRadius: "12px",
                      border: `1px solid ${
                        isSelected ? "var(--fg)" : "var(--line)"
                      }`,
                      background: isSelected ? "var(--card)" : "var(--bg)",
                      color: "var(--fg)",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "8px",
                        fontSize: "13px",
                      }}
                    >
                      <strong>{m.name}</strong>
                      <span
                        className={`adm-pill ${
                          m.status === "replied" ? "green" : "red"
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "var(--mute)",
                        marginTop: "2px",
                      }}
                    >
                      {m.email}
                    </div>
                    <div style={{ fontSize: "12px", marginTop: "6px" }}>
                      {m.subject}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="adm-card">
            {!selectedMessage ? (
              <p style={{ fontSize: "14px", color: "var(--mute)", margin: 0 }}>
                Select a message on the left to inspect and reply directly to
                the sender&apos;s email.
              </p>
            ) : (
              <div style={{ display: "grid", gap: "16px" }}>
                <div
                  style={{
                    borderBottom: "1px solid var(--line)",
                    paddingBottom: "12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "8px",
                    }}
                  >
                    <h3 style={{ margin: 0 }}>{selectedMessage.subject}</h3>
                    <span className="adm-pill">
                      {formatDateTime(selectedMessage.createdAt)}
                    </span>
                  </div>
                  <p
                    style={{
                      margin: "6px 0 0",
                      fontSize: "13px",
                      color: "var(--mute)",
                    }}
                  >
                    From: <strong>{selectedMessage.name}</strong> (
                    {selectedMessage.email}) · Page:{" "}
                    {selectedMessage.sourcePage} ·{" "}
                    {selectedMessage.country || "Unknown"}
                  </p>
                </div>

                <div
                  style={{
                    padding: "16px",
                    borderRadius: "14px",
                    background: "var(--card)",
                    whiteSpace: "pre-wrap",
                    fontSize: "14px",
                    lineHeight: 1.6,
                  }}
                >
                  {selectedMessage.message}
                </div>

                {selectedMessage.replies.length > 0 ? (
                  <div style={{ display: "grid", gap: "10px" }}>
                    <div className="adm-kpi-label">Sent Replies</div>
                    {selectedMessage.replies.map((rep) => (
                      <div
                        key={rep.id}
                        style={{
                          padding: "12px 14px",
                          borderRadius: "12px",
                          border: "1px solid var(--line)",
                          fontSize: "13px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: "6px",
                          }}
                        >
                          <span
                            className={`adm-pill ${
                              rep.status === "sent" ? "green" : "red"
                            }`}
                          >
                            {rep.status}
                          </span>
                          <span style={{ color: "var(--mute)", fontSize: "12px" }}>
                            {formatDateTime(rep.sentAt)}
                          </span>
                        </div>
                        <div style={{ whiteSpace: "pre-wrap" }}>{rep.body}</div>
                        {rep.error ? (
                          <div
                            style={{
                              fontSize: "12px",
                              color: "#ef4444",
                              marginTop: "6px",
                            }}
                          >
                            {rep.error}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}

                <form
                  onSubmit={handleSendReply}
                  style={{ display: "grid", gap: "10px" }}
                >
                  <label style={{ fontSize: "13px", fontWeight: 500 }}>
                    Reply directly to {selectedMessage.email}
                  </label>
                  <textarea
                    required
                    className="adm-textarea"
                    placeholder={`Write your reply to ${selectedMessage.name}...`}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "10px",
                      alignItems: "center",
                    }}
                  >
                    <button
                      type="submit"
                      className="adm-btn"
                      disabled={replySending}
                    >
                      {replySending
                        ? "Sending..."
                        : `Send Reply to ${selectedMessage.email}`}
                    </button>
                    {replyBanner ? (
                      <span style={{ fontSize: "13px", color: "var(--mute)" }}>
                        {replyBanner}
                      </span>
                    ) : null}
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* RESEND EMAILS TAB */}
      {tab === "emails" ? (
        <div className="adm-split" style={{ gridTemplateColumns: "1fr 1.2fr" }}>
          <div className="adm-card">
            <h3>Compose &amp; Send Email</h3>
            {!resendConfigured ? (
              <p
                style={{
                  fontSize: "12px",
                  color: "#ef4444",
                  margin: "0 0 12px",
                }}
              >
                RESEND_API_KEY is not set in environment variables. Emails will
                be logged locally until you add RESEND_API_KEY.
              </p>
            ) : null}

            <form
              onSubmit={handleSendCompose}
              style={{ display: "grid", gap: "10px" }}
            >
              <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                From
                <input
                  type="text"
                  className="adm-input"
                  value={composeFrom}
                  onChange={(e) => setComposeFrom(e.target.value)}
                />
              </label>

              <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                To
                <div style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                  <input
                    type="text"
                    required
                    className="adm-input"
                    value={composeTo}
                    onChange={(e) => setComposeTo(e.target.value)}
                  />
                  <button
                    type="button"
                    className="adm-btn ghost"
                    onClick={() => setComposeTo(founderEmail)}
                  >
                    Founder
                  </button>
                </div>
              </label>

              <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                Subject
                <input
                  type="text"
                  required
                  className="adm-input"
                  placeholder="Email subject..."
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                />
              </label>

              <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                Message / HTML Body
                <textarea
                  required
                  className="adm-textarea"
                  placeholder="Write plain text or HTML..."
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                />
              </label>

              <button
                type="submit"
                className="adm-btn"
                disabled={composeSending}
              >
                {composeSending ? "Sending via Resend..." : "Send Email"}
              </button>

              {composeBanner ? (
                <p
                  style={{
                    margin: 0,
                    fontSize: "13px",
                    color: composeBanner.ok ? "var(--accent)" : "#ef4444",
                  }}
                >
                  {composeBanner.text}
                </p>
              ) : null}
            </form>
          </div>

          <div className="adm-card" style={{ display: "grid", gap: "14px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <h3 style={{ margin: 0 }}>Resend API Sent Emails</h3>
              <button
                type="button"
                className="adm-btn ghost"
                onClick={() => void loadAll()}
              >
                Sync Resend
              </button>
            </div>

            {remoteEmailError ? (
              <p style={{ margin: 0, fontSize: "12px", color: "var(--mute)" }}>
                Resend API notice: {remoteEmailError}
              </p>
            ) : null}

            {remoteEmails.length > 0 ? (
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>To</th>
                      <th>Subject</th>
                      <th>Event</th>
                      <th>Sent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {remoteEmails.map((em) => (
                      <tr key={em.id}>
                        <td style={{ fontSize: "12px" }}>
                          {Array.isArray(em.to) ? em.to.join(", ") : em.to}
                        </td>
                        <td>{em.subject}</td>
                        <td>
                          <span className="adm-pill green">
                            {em.last_event || "sent"}
                          </span>
                        </td>
                        <td style={{ fontSize: "12px", whiteSpace: "nowrap" }}>
                          {formatDateTime(em.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            <div>
              <div className="adm-kpi-label" style={{ marginBottom: "8px" }}>
                Local Audit Log ({localEmails.length})
              </div>
              {localEmails.length === 0 ? (
                <p style={{ fontSize: "13px", color: "var(--mute)", margin: 0 }}>
                  No outgoing emails recorded yet.
                </p>
              ) : (
                <div style={{ display: "grid", gap: "8px" }}>
                  {localEmails.slice(0, 20).map((le) => (
                    <div
                      key={le.id}
                      style={{
                        padding: "10px 12px",
                        border: "1px solid var(--line)",
                        borderRadius: "12px",
                        fontSize: "13px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "8px",
                        }}
                      >
                        <strong>
                          [{le.kind}] {le.subject}
                        </strong>
                        <span
                          className={`adm-pill ${
                            le.status === "sent" ? "green" : "red"
                          }`}
                        >
                          {le.status}
                        </span>
                      </div>
                      <div
                        style={{
                          fontSize: "12px",
                          color: "var(--mute)",
                          marginTop: "4px",
                        }}
                      >
                        To: {le.to.join(", ")} · {formatDateTime(le.createdAt)}
                      </div>
                      {le.error ? (
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#ef4444",
                            marginTop: "4px",
                          }}
                        >
                          {le.error}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* PAGE STUDIO TAB */}
      {tab === "studio" ? (
        <div style={{ display: "grid", gap: "16px" }}>
          {/* Page selector & metadata */}
          <div className="adm-card" style={{ display: "grid", gap: "14px" }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                alignItems: "center",
              }}
            >
              {EXISTING_ROUTES.map((r) => (
                <button
                  key={r.slug}
                  type="button"
                  className={`adm-tab ${studioSlug === r.slug ? "on" : ""}`}
                  onClick={() => loadPageIntoStudio(r.slug)}
                >
                  {r.label}
                </button>
              ))}
              {pages
                .filter((p) => !EXISTING_ROUTES.some((r) => r.slug === p.slug))
                .map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    className={`adm-tab ${studioSlug === p.slug ? "on" : ""}`}
                    onClick={() => loadPageIntoStudio(p.slug)}
                  >
                    {p.slug}
                  </button>
                ))}

              <div
                style={{
                  display: "flex",
                  gap: "6px",
                  marginLeft: "auto",
                  alignItems: "center",
                }}
              >
                <input
                  type="text"
                  className="adm-input"
                  style={{ width: "160px" }}
                  placeholder="/new-page"
                  value={newSlugInput}
                  onChange={(e) => setNewSlugInput(e.target.value)}
                />
                <button
                  type="button"
                  className="adm-btn ghost"
                  onClick={() => {
                    if (!newSlugInput.trim()) return;
                    const normalized = newSlugInput.trim().startsWith("/")
                      ? newSlugInput.trim().toLowerCase()
                      : `/${newSlugInput.trim().toLowerCase()}`;
                    loadPageIntoStudio(normalized);
                    setNewSlugInput("");
                  }}
                >
                  + Create Page
                </button>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "10px",
              }}
            >
              <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                Active Route
                <input
                  type="text"
                  className="adm-input"
                  value={studioSlug}
                  onChange={(e) => setStudioSlug(e.target.value)}
                />
              </label>
              <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                SEO Title
                <input
                  type="text"
                  className="adm-input"
                  value={studioTitle}
                  onChange={(e) => setStudioTitle(e.target.value)}
                />
              </label>
              <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                Behavior on Existing Routes
                <select
                  className="adm-select"
                  value={studioOverrideMode}
                  onChange={(e) =>
                    setStudioOverrideMode(
                      e.target.value === "replace" ? "replace" : "append"
                    )
                  }
                >
                  <option value="append">Append Below Existing Content</option>
                  <option value="replace">Replace Entire Page</option>
                </select>
              </label>
              <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                Editor Mode
                <select
                  className="adm-select"
                  value={studioMode}
                  onChange={(e) =>
                    setStudioMode(
                      e.target.value === "code" ? "code" : "builder"
                    )
                  }
                >
                  <option value="builder">Drag &amp; Drop Visual Builder</option>
                  <option value="code">HTML / CSS / JavaScript</option>
                </select>
              </label>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
                alignItems: "center",
              }}
            >
              <button
                type="button"
                className="adm-btn"
                disabled={savingPage}
                onClick={() => handleSavePage(true)}
              >
                {savingPage ? "Publishing..." : "Save & Publish Live"}
              </button>
              <button
                type="button"
                className="adm-btn ghost"
                disabled={savingPage}
                onClick={() => handleSavePage(false)}
              >
                Save as Draft
              </button>
              <a
                href={studioSlug}
                target="_blank"
                rel="noopener noreferrer"
                className="adm-btn ghost"
              >
                Open {studioSlug} ↗
              </a>
              {pages.some((p) => p.slug === studioSlug) ? (
                <button
                  type="button"
                  className="adm-btn danger"
                  onClick={() => handleDeletePage(studioSlug)}
                >
                  Delete Page / Reset
                </button>
              ) : null}
              {studioStatus ? (
                <span style={{ fontSize: "13px", color: "var(--accent)" }}>
                  {studioStatus}
                </span>
              ) : null}
            </div>
          </div>

          {/* DRAG & DROP BUILDER */}
          {studioMode === "builder" ? (
            <div className="adm-studio">
              {/* Left Block Palette */}
              <div className="adm-card" style={{ display: "grid", gap: "8px" }}>
                <h3>Drag / Add Blocks</h3>
                {BLOCK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.type}
                    type="button"
                    draggable
                    onDragStart={() => {
                      setDragIndex(null);
                      setDragPaletteType(tpl.type);
                    }}
                    onDragEnd={() => setDragPaletteType(null)}
                    onClick={() => handleAddBlock(tpl.type)}
                    className="adm-btn ghost"
                    style={{ justifyContent: "space-between", width: "100%" }}
                  >
                    <span>+ {tpl.label}</span>
                  </button>
                ))}
              </div>

              {/* Center Reorderable Canvas */}
              <div
                className="adm-card"
                style={{ display: "grid", gap: "10px" }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragPaletteType && studioBlocks.length === 0) {
                    handleDropBlock(0);
                  }
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <h3 style={{ margin: 0 }}>
                    Page Canvas ({studioBlocks.length} blocks)
                  </h3>
                  <span style={{ fontSize: "12px", color: "var(--mute)" }}>
                    Drag rows or use ↑ / ↓
                  </span>
                </div>

                {studioBlocks.length === 0 ? (
                  <div
                    style={{
                      padding: "36px 20px",
                      border: "1px dashed var(--line)",
                      borderRadius: "14px",
                      textAlign: "center",
                      color: "var(--mute)",
                      fontSize: "14px",
                    }}
                  >
                    Click any block on the left to build {studioSlug}.
                  </div>
                ) : (
                  studioBlocks.map((b, i) => (
                    <div
                      key={b.id}
                      draggable
                      onDragStart={() => {
                        setDragPaletteType(null);
                        setDragIndex(i);
                      }}
                      onDragEnd={() => setDragIndex(null)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.stopPropagation();
                        handleDropBlock(i);
                      }}
                      onClick={() => setSelectedBlockId(b.id)}
                      className={`adm-block-item ${
                        selectedBlockId === b.id ? "active" : ""
                      }`}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <div>
                          <span className="adm-pill">{b.type}</span>{" "}
                          <strong style={{ fontSize: "14px" }}>
                            {b.heading || "Interactive Block"}
                          </strong>
                        </div>
                        <div style={{ display: "flex", gap: "4px" }}>
                          <button
                            type="button"
                            className="adm-btn ghost"
                            style={{ padding: "4px 9px" }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveBlock(i, -1);
                            }}
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            className="adm-btn ghost"
                            style={{ padding: "4px 9px" }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMoveBlock(i, 1);
                            }}
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            className="adm-btn danger"
                            style={{ padding: "4px 9px" }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setStudioBlocks((prev) =>
                                prev.filter((x) => x.id !== b.id)
                              );
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                      {b.body ? (
                        <p
                          style={{
                            margin: "6px 0 0",
                            fontSize: "12px",
                            color: "var(--mute)",
                          }}
                        >
                          {b.body.slice(0, 120)}
                        </p>
                      ) : null}
                    </div>
                  ))
                )}
              </div>

              {/* Right Block Property Inspector */}
              <div className="adm-card" style={{ display: "grid", gap: "10px" }}>
                <h3>Block Inspector</h3>
                {!selectedBlock ? (
                  <p style={{ fontSize: "13px", color: "var(--mute)", margin: 0 }}>
                    Select a block in the canvas to edit its content.
                  </p>
                ) : (
                  <>
                    {selectedBlock.type !== "contact_form" &&
                    selectedBlock.type !== "html_embed" ? (
                      <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                        Heading
                        <input
                          type="text"
                          className="adm-input"
                          value={selectedBlock.heading || ""}
                          onChange={(e) =>
                            updateSelectedBlock({ heading: e.target.value })
                          }
                        />
                      </label>
                    ) : null}

                    {selectedBlock.type === "hero" ||
                    selectedBlock.type === "cta" ? (
                      <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                        Subheading / Eyebrow
                        <input
                          type="text"
                          className="adm-input"
                          value={selectedBlock.subheading || ""}
                          onChange={(e) =>
                            updateSelectedBlock({ subheading: e.target.value })
                          }
                        />
                      </label>
                    ) : null}

                    {selectedBlock.type === "hero" ||
                    selectedBlock.type === "text" ||
                    selectedBlock.type === "feature_grid" ? (
                      <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                        Body
                        <textarea
                          className="adm-textarea"
                          value={selectedBlock.body || ""}
                          onChange={(e) =>
                            updateSelectedBlock({ body: e.target.value })
                          }
                        />
                      </label>
                    ) : null}

                    {selectedBlock.type === "feature_grid" ? (
                      <>
                        <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                          Second Heading
                          <input
                            type="text"
                            className="adm-input"
                            value={selectedBlock.secondaryHeading || ""}
                            onChange={(e) =>
                              updateSelectedBlock({
                                secondaryHeading: e.target.value,
                              })
                            }
                          />
                        </label>
                        <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                          Second Body
                          <textarea
                            className="adm-textarea"
                            value={selectedBlock.secondaryBody || ""}
                            onChange={(e) =>
                              updateSelectedBlock({
                                secondaryBody: e.target.value,
                              })
                            }
                          />
                        </label>
                      </>
                    ) : null}

                    {selectedBlock.type === "image" ? (
                      <>
                        <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                          Image URL
                          <input
                            type="text"
                            className="adm-input"
                            value={selectedBlock.imageUrl || ""}
                            onChange={(e) =>
                              updateSelectedBlock({ imageUrl: e.target.value })
                            }
                          />
                        </label>
                        <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                          Alt Text
                          <input
                            type="text"
                            className="adm-input"
                            value={selectedBlock.imageAlt || ""}
                            onChange={(e) =>
                              updateSelectedBlock({ imageAlt: e.target.value })
                            }
                          />
                        </label>
                      </>
                    ) : null}

                    {selectedBlock.type === "hero" ||
                    selectedBlock.type === "cta" ? (
                      <>
                        <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                          Button Label
                          <input
                            type="text"
                            className="adm-input"
                            value={selectedBlock.buttonLabel || ""}
                            onChange={(e) =>
                              updateSelectedBlock({
                                buttonLabel: e.target.value,
                              })
                            }
                          />
                        </label>
                        <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                          Button URL
                          <input
                            type="text"
                            className="adm-input"
                            value={selectedBlock.buttonHref || ""}
                            onChange={(e) =>
                              updateSelectedBlock({
                                buttonHref: e.target.value,
                              })
                            }
                          />
                        </label>
                      </>
                    ) : null}

                    {selectedBlock.type === "html_embed" ? (
                      <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                        Raw HTML &amp; JS
                        <textarea
                          className="adm-textarea adm-code"
                          value={selectedBlock.code || ""}
                          onChange={(e) =>
                            updateSelectedBlock({ code: e.target.value })
                          }
                        />
                      </label>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          ) : (
            /* HTML / CSS / JS CODE EDITOR */
            <div className="adm-split" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div className="adm-card" style={{ display: "grid", gap: "12px" }}>
                <h3>HTML, CSS &amp; JavaScript Editor</h3>
                <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                  HTML
                  <textarea
                    className="adm-textarea adm-code"
                    value={studioHtml}
                    onChange={(e) => setStudioHtml(e.target.value)}
                  />
                </label>
                <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                  CSS
                  <textarea
                    className="adm-textarea adm-code"
                    value={studioCss}
                    onChange={(e) => setStudioCss(e.target.value)}
                  />
                </label>
                <label style={{ fontSize: "12px", color: "var(--mute)" }}>
                  JavaScript
                  <textarea
                    className="adm-textarea adm-code"
                    value={studioJs}
                    onChange={(e) => setStudioJs(e.target.value)}
                  />
                </label>
              </div>

              <div className="adm-card" style={{ display: "grid", gap: "10px" }}>
                <h3>Live Sandboxed Preview</h3>
                <iframe
                  title="Page Studio Live Preview"
                  sandbox="allow-scripts"
                  srcDoc={codePreviewSrcDoc}
                  style={{
                    width: "100%",
                    height: "540px",
                    border: "1px solid var(--line)",
                    borderRadius: "14px",
                    background: "#ffffff",
                  }}
                />
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
