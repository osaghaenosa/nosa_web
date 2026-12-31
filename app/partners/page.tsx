import type { Metadata } from "next";
import { PageSlot } from "@/components/PageSlot";
import {
  CONTACT_EMAIL,
  HERO_CHIPS,
  PARTNERSHIPS,
  PLACEHOLDERS,
} from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Partnerships",
  description:
    "Brand collaborations, business and tech partnerships, creator collaborations, education programmes, and sponsorships with Nosa Osaghae.",
  alternates: {
    canonical: "/partners",
  },
};

export default function PartnersPage() {
  return (
    <PageSlot slug="/partners">
      <div className="wrap page">
        <h2>
          Partnerships<sup>06</sup>
        </h2>
        <p className="lead">
          I’m always open to working with people and brands who want to build
          something meaningful.
        </p>

        <div className="tiles">
          {PARTNERSHIPS.map((p) => (
            <div className="tile" key={p.title}>
              <span className="ico">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={PLACEHOLDERS.logo} alt={p.alt} width={100} height={100} />
              </span>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
            </div>
          ))}
        </div>

        <h3 className="sub" style={{ marginTop: "clamp(48px,7vw,88px)" }}>
          Partners and collaborators
        </h3>
        <div className="logos">
          {HERO_CHIPS.map((chip, idx) => (
            <span className="ico" key={`${chip.cls}-${idx}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={chip.src}
                alt={chip.alt}
                width={100}
                height={100}
              />
            </span>
          ))}
        </div>

        <a
          className="btn"
          href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
            "Partnership proposal"
          )}`}
        >
          Propose a partnership
        </a>
      </div>
    </PageSlot>
  );
}
