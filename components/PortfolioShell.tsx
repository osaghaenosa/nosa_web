"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { VisitorTracker } from "@/components/VisitorTracker";
import { CONTACT_EMAIL, CONTACT_LINKS, NAV_ITEMS } from "@/lib/portfolio-data";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function pad(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

function formatClock(d: Date) {
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}, ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function subscribeTheme(callback: () => void) {
  window.addEventListener("nosa-theme-change", callback);
  const mql = window.matchMedia?.("(prefers-color-scheme: dark)");
  mql?.addEventListener?.("change", callback);
  return () => {
    window.removeEventListener("nosa-theme-change", callback);
    mql?.removeEventListener?.("change", callback);
  };
}

function getThemeSnapshot(): "light" | "dark" {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getServerThemeSnapshot(): "light" | "dark" {
  return "light";
}

export function PortfolioShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loadText, setLoadText] = useState("loading 0%");
  const [loaderOut, setLoaderOut] = useState(false);
  const [clockText, setClockText] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const year = new Date().getFullYear();

  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("nosa-theme", next);
    } catch {
      // Ignore storage failures
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", next === "dark" ? "#0e0e0e" : "#ffffff");
    }
    window.dispatchEvent(new Event("nosa-theme-change"));
  };

  // Loader (1500ms eased percentage counter matching original HTML)
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("loading")) {
      return;
    }

    let done = false;
    let raf = 0;
    const t0 = performance.now();
    const dur = 1500;

    const finish = () => {
      if (done) return;
      done = true;
      setLoadText("loading 100%");
      setLoaderOut(true);
      window.setTimeout(() => {
        root.classList.remove("loading");
      }, 600);
    };

    const step = (now: number) => {
      if (done) return;
      const k = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - k, 2.2);
      setLoadText(`loading ${Math.round(e * 100)}%`);
      if (k < 1) {
        raf = requestAnimationFrame(step);
      } else {
        window.setTimeout(finish, 150);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Support legacy #hash links (e.g. /#about, /#works) by routing cleanly
  useEffect(() => {
    const hashRouteMap: Record<string, string> = {
      "#home": "/",
      "#about": "/about",
      "#works": "/works",
      "#courses": "/courses",
      "#services": "/services",
      "#partners": "/partners",
      "#contact": "/contact",
      "#video-editing": "/video-editing",
      "#portfolio": "/video-editing",
    };

    const handleHash = () => {
      const target = hashRouteMap[window.location.hash];
      if (target && target !== pathname) {
        router.replace(target);
      }
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [pathname, router]);

  // Live Clock
  useEffect(() => {
    const tick = () => setClockText(formatClock(new Date()));
    const raf = requestAnimationFrame(tick);
    const id = window.setInterval(tick, 20000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, []);

  // Lock body scroll & handle Escape/resize when mobile drawer is open
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 1100) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  return (
    <>
      <VisitorTracker />
      {!pathname.startsWith("/admin") ? (
        <div
          className={`loader ${loaderOut ? "out" : ""}`}
          id="loader"
          aria-hidden="true"
        >
          <div className="ld-mark">n.o</div>
          <div className="ld-count" id="ld">
            {loadText}
          </div>
        </div>
      ) : null}

      <header>
        <div className="wrap bar">
          <Link className="brand" href="/" aria-label="Nosa Osaghae, home">
            n.o
          </Link>

          <nav aria-label="Main">
            <ul>
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={active ? "on" : undefined}
                      aria-current={active ? "page" : undefined}
                    >
                      <i>{item.num}</i>
                      <span className="roll">
                        <span data-t={item.label}>{item.label}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="status">
            <span className="clock" aria-hidden="true">
              {clockText}
            </span>
            <span className="open">
              <span className="dot" aria-hidden="true" />
              Open to new roles
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              className="theme-btn"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            >
              {theme === "dark" ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
              <span>{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
            <Link className="btn" href="/contact" onClick={() => setMenuOpen(false)}>
              <span className="roll">
                <span data-t="Contact Me">Contact Me</span>
              </span>
            </Link>
            <button
              type="button"
              className={`burger ${menuOpen ? "open" : ""}`}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div
          id="mobile-nav-drawer"
          className="mobile-drawer"
          role="navigation"
          aria-label="Mobile navigation"
        >
          <div className="wrap mobile-drawer-inner">
            <ul className="mobile-nav-list">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={active ? "on" : undefined}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                    >
                      <span className="m-left">
                        <i>0{item.num}</i>
                        <span>{item.label}</span>
                      </span>
                      <span className="m-arrow" aria-hidden="true">
                        {active ? "●" : "→"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mobile-drawer-foot">
              <span className="open">
                <span className="dot" aria-hidden="true" />
                Open to new roles
              </span>
              {clockText ? (
                <span className="clock" style={{ display: "inline" }}>
                  {clockText}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <main>
        <section key={pathname} className="view show">
          {children}
        </section>
      </main>

      <footer>
        <div className="wrap foot">
          <span>Copyright © {year} by Nosa Osaghae.</span>
          <ul>
            {CONTACT_LINKS.slice(0, 3).map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`}>Email</a>
            </li>
            <li>
              <Link href="/video-editing">Video Portfolio</Link>
            </li>
            <li>
              <Link href="/admin">Admin</Link>
            </li>
          </ul>
        </div>
      </footer>
    </>
  );
}
