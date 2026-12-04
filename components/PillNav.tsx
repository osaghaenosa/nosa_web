"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function PillNav() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const scrollOrHref = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    if (!isHome) return;
    const el = document.getElementById(sectionId);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav className="pill" aria-label="Primary">
      <Link
        href={isHome ? "#overview" : "/"}
        onClick={(e) => scrollOrHref(e, "overview")}
        className={isHome ? "active" : ""}
      >
        Overview
      </Link>
      <i aria-hidden="true" />
      <Link
        href={isHome ? "#courses" : "/courses"}
        onClick={(e) => scrollOrHref(e, "courses")}
        className={pathname === "/courses" ? "active" : ""}
      >
        Courses
      </Link>
      <i aria-hidden="true" />
      <Link
        href={isHome ? "#contact" : "/contact"}
        onClick={(e) => scrollOrHref(e, "contact")}
        className={pathname === "/contact" ? "active" : ""}
      >
        Contact
      </Link>
    </nav>
  );
}
