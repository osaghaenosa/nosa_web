import type { Metadata } from "next";
import Link from "next/link";
import { PageSlot } from "@/components/PageSlot";
import { PROJECTS } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Works",
  description:
    "Selected projects and builds by Nosa Osaghae, including Zacnos Technology, Zacnos Inventory, Sharp Aza, Video Editing, TikTok, YouTube, and LinkedIn.",
  alternates: {
    canonical: "/works",
  },
};

export default function WorksPage() {
  return (
    <PageSlot slug="/works">
      <div className="wrap page">
        <h2>
          Works<sup>03</sup>
        </h2>
        <div style={{ marginBottom: "36px" }}>
          <Link className="btn" href="/video-editing">
            <span className="roll">
              <span data-t="Open Video Editing Portfolio →">
                Open Video Editing Portfolio →
              </span>
            </span>
          </Link>
        </div>
        <div className="grid">
          {PROJECTS.map((proj) => {
            const isExternal = proj.href?.startsWith("http") ?? false;
            const inner = (
              <>
                <div className="ph">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={proj.image}
                    alt={proj.imageAlt}
                    width={800}
                    height={600}
                    style={{ objectPosition: proj.imagePosition || "center 22%" }}
                  />
                  <span className="ico">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={proj.icon}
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
                  {proj.href ? (
                    <span>{isExternal ? "Open ↗" : "View →"}</span>
                  ) : null}
                </div>
              </>
            );
            return (
              <article className="card" key={proj.title}>
                {proj.href ? (
                  isExternal ? (
                    <a
                      href={proj.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {inner}
                    </a>
                  ) : (
                    <Link href={proj.href}>{inner}</Link>
                  )
                ) : (
                  inner
                )}
              </article>
            );
          })}
        </div>
      </div>
    </PageSlot>
  );
}
