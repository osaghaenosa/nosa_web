"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const NAV_ITEMS = [
  { label: "Overview", href: "/" },
  { label: "Courses", href: "/courses" },
  { label: "Contact Me", href: "/contact" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [imgFailed, setImgFailed] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
    ready: boolean;
  }>({ left: 0, width: 0, ready: false });

  useEffect(() => {
    const updateIndicator = () => {
      const activeEl = itemRefs.current[pathname];
      const navEl = navRef.current;
      if (!activeEl || !navEl) {
        setIndicator((prev) => ({ ...prev, ready: false }));
        return;
      }
      setIndicator({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        ready: true,
      });
    };

    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [pathname]);

  return (
    <header className="w-full border-b border-zinc-200/80">
      <div className="max-w-6xl mx-auto h-20 px-6 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-3 group focus:outline-none"
        >
          {imgFailed ? (
            <span
              aria-hidden="true"
              className="w-9 h-9 rounded-lg bg-[#061A5C] text-white font-mono text-xs font-semibold flex items-center justify-center tracking-tight border border-[#061A5C] shrink-0"
            >
              NO
            </span>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="https://thetechweapon.netlify.app/me1.png"
              alt="Nosa Osaghae"
              width={36}
              height={36}
              onError={() => setImgFailed(true)}
              className="w-9 h-9 rounded-lg object-cover border border-zinc-200 shrink-0 bg-zinc-100"
            />
          )}
          <span className="font-semibold tracking-tight text-zinc-950 text-base">
            Nosa Osaghae
          </span>
        </Link>

        <nav
          ref={navRef}
          aria-label="Primary"
          className="relative flex items-center gap-6 sm:gap-8 h-20"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                ref={(el) => {
                  itemRefs.current[item.href] = el;
                }}
                className={`relative h-full inline-flex items-center text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "text-[#061A5C]"
                    : "text-zinc-600 hover:text-zinc-950"
                }`}
              >
                <span>{item.label}</span>
                {!indicator.ready && isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#061A5C]"
                  />
                ) : null}
              </Link>
            );
          })}

          <span
            aria-hidden="true"
            style={{
              transform: `translateX(${indicator.left}px)`,
              width: `${indicator.width}px`,
            }}
            className={`pointer-events-none absolute bottom-0 left-0 h-[2px] bg-[#061A5C] transition-all duration-300 ease-out ${
              indicator.ready ? "opacity-100" : "opacity-0"
            }`}
          />
        </nav>
      </div>
    </header>
  );
}
