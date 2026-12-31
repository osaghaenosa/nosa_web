import type { Metadata } from "next";
import { PageSlot } from "@/components/PageSlot";
import { PortfolioEmbedClient } from "@/components/PortfolioEmbedClient";
import { SITE_URL } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Video Editing Portfolio",
  description:
    "Watch Nosa Osaghae's video editing portfolio: ads that convert, personal brands that build trust, and high-retention short-form edits.",
  alternates: {
    canonical: "/video-editing",
  },
};

const EDITING_HIGHLIGHTS = [
  {
    title: "Short-form content",
    detail: "Cuts, pacing, and captions built to hold attention.",
  },
  {
    title: "Product & brand ads",
    detail: "Conversion-focused ad creatives for brands.",
  },
  {
    title: "Personal brand videos",
    detail: "Clear, human storytelling that builds trust.",
  },
  {
    title: "Education & motion",
    detail: "Smooth pacing, colour grading, sound design, and FX.",
  },
] as const;

const PORTFOLIO_JSONLD = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Nosa Osaghae — Video Editing Portfolio",
  url: `${SITE_URL}/video-editing`,
  mainEntityOfPage: "https://nosaosaghae.netlify.app",
  author: {
    "@type": "Person",
    name: "Nosa Osaghae",
    url: SITE_URL,
  },
};

export default function VideoEditingPage() {
  return (
    <PageSlot slug="/video-editing">
      <div className="wrap page">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PORTFOLIO_JSONLD) }}
        />

        <h2>
          Video Editing Portfolio<sup>08</sup>
        </h2>
        <p className="lead">
          Videos people actually watch. Ads that convert, personal brands that
          build trust, and short-form people actually finish.
        </p>

        <PortfolioEmbedClient />

        <div className="steps" style={{ marginBottom: 0 }}>
          {EDITING_HIGHLIGHTS.map((item, idx) => (
            <div key={item.title}>
              <b>0{idx + 1}</b>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </PageSlot>
  );
}
