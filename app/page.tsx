import Link from "next/link";
import { BuildBlueprint } from "@/components/BuildBlueprint";

export default function HomePage() {
  return (
    <section className="max-w-6xl mx-auto px-6 py-20 md:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
        {/* Left 8 columns */}
        <div className="lg:col-span-8">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-zinc-200 bg-white">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D90429] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D90429]" />
            </span>
            <span className="font-mono text-xs tracking-[0.12em] uppercase text-zinc-800">
              STATUS // BUILDING IN PUBLIC
            </span>
          </div>

          <h1 className="mt-7 text-5xl md:text-7xl font-bold tracking-[-0.04em] text-zinc-950 leading-[1.02]">
            Nosa Osaghae.
            <br />
            Site{" "}
            <span className="text-[#061A5C]">under construction.</span>
          </h1>

          <p className="text-lg text-zinc-600 max-w-xl mt-6 leading-relaxed">
            The full digital flagship is currently being engineered. Stay tuned
            for launch, or browse live courses and direct contact channels
            below.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/courses"
              className="bg-[#061A5C] text-white px-6 py-3.5 rounded-lg font-medium hover:bg-[#04113D] transition-colors inline-flex items-center justify-center"
            >
              Browse Courses
            </Link>
            <Link
              href="/contact"
              className="border border-zinc-300 bg-white text-zinc-950 px-6 py-3.5 rounded-lg font-medium hover:border-zinc-950 transition-colors inline-flex items-center justify-center"
            >
              Contact Me
            </Link>
          </div>
        </div>

        {/* Right 4 columns */}
        <div className="lg:col-span-4 lg:pt-2">
          <BuildBlueprint />
        </div>
      </div>
    </section>
  );
}
