"use client";

import { useEffect, useState } from "react";
import { CourseBanner } from "@/components/CourseBanner";
import { COURSES, type CourseItem } from "@/lib/data";

export function CoursesCatalog() {
  const [activeCourse, setActiveCourse] = useState<CourseItem | null>(null);

  useEffect(() => {
    if (!activeCourse) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveCourse(null);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeCourse]);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
        {COURSES.map((course) => (
          <article
            key={course.id}
            className="border border-zinc-200 rounded-xl overflow-hidden bg-white transition-colors duration-200 hover:border-[#061A5C] flex flex-col"
          >
            <CourseBanner variant={course.bannerVariant} code={course.code} />

            <div className="p-6 flex-1 flex flex-col">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#061A5C] font-medium">
                {course.category}
              </span>

              <h2 className="mt-2.5 text-xl font-semibold tracking-tight text-zinc-950 leading-snug">
                {course.title}
              </h2>

              <p className="mt-2.5 text-sm text-zinc-600 leading-relaxed line-clamp-2">
                {course.summary}
              </p>

              <div className="mt-6 pt-5 border-t border-zinc-200 flex items-center justify-between gap-3">
                <span className="font-mono text-sm font-medium text-zinc-950">
                  {course.price}
                </span>

                <button
                  type="button"
                  onClick={() => setActiveCourse(course)}
                  className="text-sm font-medium text-[#061A5C] hover:text-zinc-950 transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Inspect &amp; Get Ticket</span>
                  <span aria-hidden="true">-&gt;</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Right Slide-Over Detail Drawer */}
      {activeCourse ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-course-title"
        >
          {/* Backdrop Scrim (no backdrop-blur per anti-AI rules) */}
          <div
            className="fixed inset-0 bg-zinc-950/30 transition-opacity"
            onClick={() => setActiveCourse(null)}
            aria-hidden="true"
          />

          {/* Slide-Over Panel */}
          <div className="relative z-10 w-full max-w-lg h-full bg-white border-l border-zinc-200 flex flex-col overflow-y-auto">
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-zinc-200 flex items-center justify-between gap-4 sticky top-0 bg-white">
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#D90429]" />
                <span className="font-mono text-xs uppercase tracking-[0.12em] text-zinc-600">
                  {activeCourse.code} / {activeCourse.category}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveCourse(null)}
                className="font-mono text-xs uppercase tracking-wider px-2.5 py-1.5 rounded border border-zinc-200 text-zinc-700 hover:border-zinc-950 hover:text-zinc-950 transition-colors cursor-pointer"
              >
                Close [ESC]
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-6 md:p-8 flex-1 space-y-8">
              <div>
                <div className="font-mono text-sm font-semibold text-[#061A5C]">
                  {activeCourse.price}
                </div>
                <h2
                  id="drawer-course-title"
                  className="mt-2 text-2xl md:text-3xl font-bold tracking-tight text-zinc-950 leading-tight"
                >
                  {activeCourse.title}
                </h2>
                <p className="mt-4 text-sm md:text-base text-zinc-600 leading-relaxed">
                  {activeCourse.breakdown}
                </p>
              </div>

              {/* 3 Curriculum Outcomes */}
              <div>
                <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-zinc-500 pb-3 border-b border-zinc-200">
                  Curriculum Outcomes
                </h3>
                <ol className="divide-y divide-zinc-200 border-b border-zinc-200">
                  {activeCourse.outcomes.map((outcome, index) => (
                    <li
                      key={outcome}
                      className="py-4 flex items-start gap-4 text-sm text-zinc-800 leading-relaxed"
                    >
                      <span className="font-mono text-xs font-semibold text-[#061A5C] pt-0.5 shrink-0">
                        0{index + 1}
                      </span>
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Registration Ticket Explanation */}
              <div className="border border-zinc-200 rounded-lg p-4 bg-zinc-50/70">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#061A5C]" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] font-semibold text-zinc-950">
                    Instant Registration Ticket
                  </span>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Completing checkout through Gumroad or Selar immediately
                  issues your verified registration ticket and delivers course
                  access credentials directly to your email.
                </p>
              </div>
            </div>

            {/* Drawer Checkout Footer */}
            <div className="p-6 border-t border-zinc-200 bg-white sticky bottom-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={activeCourse.gumroadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-zinc-950 text-white px-5 py-3.5 rounded-lg text-sm font-medium hover:bg-zinc-800 transition-colors text-center"
              >
                Pay via Gumroad
              </a>
              <a
                href={activeCourse.selarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#061A5C] text-white px-5 py-3.5 rounded-lg text-sm font-medium hover:bg-[#04113D] transition-colors text-center"
              >
                Pay via Selar
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
