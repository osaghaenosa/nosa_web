import type { Metadata } from "next";
import { CoursesCatalog } from "@/components/CoursesCatalog";

export const metadata: Metadata = {
  title: "Courses | Nosa Osaghae",
  description:
    "Live academy courses by Nosa Osaghae in full-stack SaaS engineering, short-form retention editing, and AI storytelling workflows.",
};

export default function CoursesPage() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-16 md:py-20">
      <div className="pb-6 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#061A5C]">
            ACADEMY // LIVE CATALOG
          </span>
          <h1 className="mt-2 text-3xl md:text-5xl font-bold tracking-[-0.03em] text-zinc-950">
            Courses
          </h1>
        </div>
        <p className="text-sm text-zinc-600 max-w-md">
          Practical, production-focused training tracks. Select any course to
          inspect outcomes and claim an instant registration ticket.
        </p>
      </div>

      <CoursesCatalog />
    </section>
  );
}
