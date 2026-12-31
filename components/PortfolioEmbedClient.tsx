"use client";

import Link from "next/link";
import { useState } from "react";

const PORTFOLIO_URL = "https://nosaosaghae.netlify.app";

export function PortfolioEmbedClient() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          alignItems: "center",
        }}
      >
        <a
          className="btn"
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="roll">
            <span data-t="Open Full Portfolio ↗">Open Full Portfolio ↗</span>
          </span>
        </a>

        <button
          type="button"
          className="theme-btn"
          style={{ height: "44px", padding: "0 18px", fontSize: "13px" }}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Compact Frame" : "Expand Frame"}
        </button>

        <Link
          className="theme-btn"
          style={{ height: "44px", padding: "0 18px", fontSize: "13px" }}
          href="/contact#direct-contact"
        >
          Hire me for editing
        </Link>
      </div>

      <div
        style={{
          border: "1px solid var(--line)",
          borderRadius: "22px",
          overflow: "hidden",
          background: "#040b06",
          boxShadow: "var(--shadow)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            padding: "12px 18px",
            borderBottom: "1px solid var(--line)",
            background: "var(--card)",
            fontSize: "13px",
            color: "var(--mute)",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <span className="dot" aria-hidden="true" />
            <strong style={{ color: "var(--fg)", fontWeight: 600 }}>
              nosaosaghae.netlify.app
            </strong>
          </span>
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--fg)", fontWeight: 500 }}
          >
            Launch in new tab ↗
          </a>
        </div>

        <iframe
          src={PORTFOLIO_URL}
          title="Nosa Osaghae Video Editing Portfolio"
          loading="lazy"
          style={{
            width: "100%",
            height: expanded ? "88svh" : "clamp(540px, 74svh, 820px)",
            border: 0,
            display: "block",
            background: "#040b06",
          }}
        />
      </div>
    </div>
  );
}
