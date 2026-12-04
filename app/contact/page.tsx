import type { Metadata } from "next";
import { CONTACT_CHANNELS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact | Nosa Osaghae",
  description:
    "Direct contact directory for Nosa Osaghae across WhatsApp, Facebook, Instagram, LinkedIn, TikTok, and Email.",
};

export default function ContactPage() {
  return (
    <section
      className="nosa-section blk end"
      style={{ paddingTop: "110px", minHeight: "100svh" }}
    >
      <h2>
        Contact
        <br />
        Directory
      </h2>
      <div className="sub">
        Direct channels for engineering, video editing, course tickets, and
        collaborations.
      </div>

      <div className="lk">
        {CONTACT_CHANNELS.map((ch) => (
          <a
            key={ch.platform}
            href={ch.href}
            target={ch.external ? "_blank" : undefined}
            rel={ch.external ? "noopener noreferrer" : undefined}
          >
            <span className="flex flex-col min-w-0">
              <span className="text-[10px] tracking-[0.18em] text-[#3de3d0]">
                {ch.index} {"//"} {ch.platform}
              </span>
              <span className="truncate">{ch.handle}</span>
            </span>
            <span aria-hidden="true" className="text-[#7dff9a] shrink-0">
              ↗
            </span>
          </a>
        ))}
      </div>

      <div className="foot">© 2026 Nosa Osaghae. All rights reserved.</div>
    </section>
  );
}
