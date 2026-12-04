"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { COURSES, type CourseItem } from "@/lib/data";

interface GlitchBlock {
  delay: string;
  color: string;
}

export function CoursesShowcase() {
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [selected, setSelected] = useState<CourseItem | null>(null);
  const [glitchBlocks, setGlitchBlocks] = useState<GlitchBlock[]>([]);
  const [glitchRunning, setGlitchRunning] = useState(false);

  const triggerGlitch = useCallback((accent: string, onMid: () => void) => {
    const blocks = Array.from({ length: 120 }, () => ({
      delay: `${(Math.random() * 0.38).toFixed(2)}s`,
      color: Math.random() < 0.16 ? "#ffffff" : accent,
    }));
    setGlitchBlocks(blocks);
    setGlitchRunning(false);
    requestAnimationFrame(() => {
      setGlitchRunning(true);
      setTimeout(onMid, 280);
      setTimeout(() => {
        setGlitchRunning(false);
        setGlitchBlocks([]);
      }, 850);
    });
  }, []);

  const openCourse = useCallback(
    (course: CourseItem) => {
      triggerGlitch("#3de3d0", () => setSelected(course));
    },
    [triggerGlitch]
  );

  const closeOverlay = useCallback(() => {
    triggerGlitch("#8a5bff", () => setSelected(null));
  }, [triggerGlitch]);

  // Scroll-driven 3D perspective tilt matching Nosa Osaghae.html
  useEffect(() => {
    let raf = 0;
    const updateTilt = () => {
      const vh = window.innerHeight || 800;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const c = (r.top + r.height / 2 - vh / 2) / vh;
        const s = i % 2 ? -1 : 1;
        const isDesktop = window.innerWidth >= 640;
        const tiltY = isDesktop ? s * (-16 + c * -10) : s * (-6 + c * -4);
        el.style.transform = `rotateY(${tiltY}deg) rotateX(${c * 12}deg) rotateZ(${s * c * 2.5}deg) translateZ(${-Math.abs(c) * 110}px)`;
        el.style.opacity = String(1 - Math.min(0.55, Math.abs(c) * 0.55));
      });
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateTilt);
    };

    updateTilt();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeOverlay();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [selected, closeOverlay]);

  const handleCardMove = (
    e: React.PointerEvent<HTMLDivElement>,
    idx: number
  ) => {
    const el = cardRefs.current[idx];
    if (!el) return;
    const r = el.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * 100;
    const my = ((e.clientY - r.top) / r.height) * 100;
    el.style.setProperty("--mx", `${mx}%`);
    el.style.setProperty("--my", `${my}%`);
  };

  return (
    <>
      <div className="stack">
        {COURSES.map((course, idx) => (
          <div
            key={course.id}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            role="button"
            tabIndex={0}
            onClick={() => openCourse(course)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openCourse(course);
              }
            }}
            onPointerMove={(e) => handleCardMove(e, idx)}
            className="card"
          >
            {/* Generated Course Cover Image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={course.imageSrc}
              alt={course.imageAlt}
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Editorial contrast gradient scrim */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#02070a]/95 via-[#02070a]/55 to-[#02070a]/25 z-[1]"
            />
            <div className="sh" aria-hidden="true" />

            <div className="relative z-[3] w-full flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.2em] text-[#3de3d0]">
                <span>{course.code}</span>
                <span className="text-[#7dff9a]">{course.price}</span>
              </div>
              <h3 className="text-lg sm:text-2xl md:text-3xl font-bold leading-tight text-white">
                {course.title}
              </h3>
              <p className="text-[10px] sm:text-[11px] leading-relaxed text-[#e9fffb]/80 line-clamp-2 normal-case">
                {course.summary}
              </p>
              <span className="mt-1 inline-flex items-center gap-1.5 text-[10px] tracking-[0.16em] text-[#7dff9a]">
                Inspect &amp; Get Ticket -&gt;
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Glitch Transition Grid */}
      {glitchBlocks.length > 0 ? (
        <div
          className={`gl ${glitchRunning ? "run" : ""}`}
          aria-hidden="true"
        >
          {glitchBlocks.map((b, i) => (
            <i
              key={i}
              style={
                {
                  "--d": b.delay,
                  "--c": b.color,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      ) : null}

      {/* Full-Screen Inspection Overlay (.ov from Nosa Osaghae.html) */}
      {selected ? (
        <div
          className="ov"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ov-course-title"
        >
          <div className="max-w-[720px] mx-auto mb-4 flex items-center justify-between gap-3 sticky top-0 py-2 bg-[#02070a]/95 z-10 border-b border-white/10">
            <span className="text-[10px] tracking-[0.16em] text-[#3de3d0] truncate">
              {selected.code} / {selected.category}
            </span>
            <button
              type="button"
              onClick={closeOverlay}
              className="px-3 py-1.5 rounded-full border border-white/25 text-[10px] tracking-[0.14em] text-[#e9fffb] hover:border-[#7dff9a] hover:text-[#7dff9a] transition-colors cursor-pointer shrink-0"
            >
              Close [ESC]
            </button>
          </div>

          <div className="fr">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selected.imageSrc}
              alt={selected.imageAlt}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="max-w-[720px] mx-auto mt-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-[0.14em]">
              <span className="text-[#3de3d0]">
                {selected.code} / {selected.category}
              </span>
              <span className="text-[#7dff9a] font-bold">{selected.price}</span>
            </div>

            <h2
              id="ov-course-title"
              className="text-2xl sm:text-4xl font-bold leading-tight text-white"
            >
              {selected.title}
            </h2>

            <p className="text-[11px] sm:text-xs leading-relaxed text-[#e9fffb]/85 normal-case">
              {selected.breakdown}
            </p>

            <div className="border-t border-[#a0fff0]/20 pt-4">
              <div className="text-[10px] tracking-[0.2em] text-[#3de3d0] mb-3">
                Curriculum Outcomes
              </div>
              <ol className="space-y-3">
                {selected.outcomes.map((outcome, i) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-3 text-[11px] leading-relaxed text-[#e9fffb]/90 normal-case border-b border-white/10 pb-3"
                  >
                    <span className="text-[#7dff9a] font-bold shrink-0">
                      0{i + 1}
                    </span>
                    <span>{outcome}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl border border-[#3de3d0]/30 bg-[#081a1f]/75 p-4 text-[11px] leading-relaxed text-[#e9fffb]/85 normal-case">
              <span className="block text-[10px] tracking-[0.16em] uppercase text-[#7dff9a] mb-1">
                Instant Registration Ticket
              </span>
              Payment through Gumroad or Selar immediately issues your verified
              registration ticket and sends course access to your email.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <a
                href={selected.gumroadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn w-full text-center"
              >
                Pay via Gumroad
              </a>
              <a
                href={selected.selarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-teal w-full text-center"
              >
                Pay via Selar
              </a>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={closeOverlay}
                className="text-[11px] tracking-[0.16em] text-[#e9fffb]/75 hover:text-[#7dff9a] underline cursor-pointer"
              >
                &lt;- Close [ESC]
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
