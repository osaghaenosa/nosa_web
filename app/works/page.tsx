import type { Metadata } from "next";
import { PLACEHOLDERS, PROJECTS } from "@/lib/portfolio-data";

export const metadata: Metadata = {
  title: "Works",
  description:
    "Selected projects and builds by Nosa Osaghae, including Zacnos Technology, Zacnos Inventory, Sharp Aza, Video Editing, TikTok, and YouTube.",
  alternates: {
    canonical: "/works",
  },
};

export default function WorksPage() {
  return (
    <div className="wrap page">
      <h2>
        Works<sup>03</sup>
      </h2>
      <div className="grid">
        {PROJECTS.map((proj) => (
          <article className="card" key={proj.title}>
            <div className="ph">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PLACEHOLDERS.img}
                alt={proj.imageAlt}
                width={800}
                height={600}
              />
              <span className="ico">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={PLACEHOLDERS.logo}
                  alt={proj.iconAlt}
                  width={100}
                  height={100}
                />
              </span>
            </div>
            <div className="meta">
              <div>
                <h3>{proj.title}</h3>
                <p>{proj.role}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
