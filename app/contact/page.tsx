import type { Metadata } from "next";
import { DirectContactForm } from "@/components/DirectContactForm";
import { PageSlot } from "@/components/PageSlot";
import { CONTACT_EMAIL, CONTACT_LINKS } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Nosa Osaghae directly via the contact form, email, LinkedIn, Instagram, TikTok, WhatsApp, or Facebook.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <PageSlot slug="/contact">
      <div className="wrap page">
        <h2>
          Contact<sup>07</sup>
        </h2>
        <p className="lead">
          Have a project in mind or a role to discuss? I’d love to hear from
          you.
        </p>
        <a className="big" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>

        <DirectContactForm sourcePage="/contact" />

        <ul className="rows">
          {CONTACT_LINKS.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
              >
                {item.label} <span>{item.arrow}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </PageSlot>
  );
}
