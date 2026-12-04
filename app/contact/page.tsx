import type { Metadata } from "next";
import { CONTACT_CHANNELS } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact Me | Nosa Osaghae",
  description:
    "Direct contact directory for Nosa Osaghae across WhatsApp, email, and social channels.",
};

export default function ContactPage() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-16 md:py-20">
      <div className="pb-6 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#061A5C]">
            DIRECTORY // DIRECT CHANNELS
          </span>
          <h1 className="mt-2 text-3xl md:text-5xl font-bold tracking-[-0.03em] text-zinc-950">
            Contact Me
          </h1>
        </div>
        <p className="text-sm text-zinc-600 max-w-md">
          Reach out directly for engineering work, course inquiries, or creative
          collaborations through the verified channels below.
        </p>
      </div>

      <div className="mt-10 divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
        {CONTACT_CHANNELS.map((channel) => (
          <a
            key={channel.platform}
            href={channel.href}
            target={channel.external ? "_blank" : undefined}
            rel={channel.external ? "noopener noreferrer" : undefined}
            className="group grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4 px-4 sm:px-6 py-5 hover:bg-zinc-50 transition-colors duration-150"
          >
            <div className="sm:col-span-4 flex items-center gap-4">
              <span className="font-mono text-xs text-zinc-400 group-hover:text-[#061A5C] transition-colors">
                {channel.index}
              </span>
              <span className="text-base font-medium text-zinc-950">
                {channel.platform}
              </span>
            </div>

            <div className="sm:col-span-6 pl-8 sm:pl-0">
              <span className="font-mono text-sm text-zinc-600 group-hover:text-zinc-950 transition-colors break-all">
                {channel.handle}
              </span>
            </div>

            <div className="sm:col-span-2 hidden sm:flex items-center justify-end">
              <span
                aria-hidden="true"
                className="font-mono text-base text-[#061A5C] opacity-0 -translate-x-2 translate-y-0.5 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-200"
              >
                ↗
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
