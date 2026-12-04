import { ConstructionYard } from "@/components/ConstructionYard";
import { CoursesShowcase } from "@/components/CoursesShowcase";
import { BLUEPRINT_LAYERS, CONTACT_CHANNELS } from "@/lib/data";

export default function HomePage() {
  return (
    <>
      {/* 1. Hero Section (Matches Nosa Osaghae.html) */}
      <section className="nosa-section hero" id="overview">
        <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full border border-[#f59e0b]/45 bg-[#02070a]/75 backdrop-blur-md mb-5">
          <span
            className="w-2 h-2 rounded-full bg-[#f59e0b] animate-pulse shrink-0"
            aria-hidden="true"
          />
          <span className="text-[10px] tracking-[0.14em] text-[#f59e0b]">
            STATUS // SITE IN CONSTRUCTION
          </span>
        </div>

        <h1>
          <span className="l">
            <span>Site</span>
          </span>
          <span className="l">
            <span>In</span>
          </span>
          <span className="l">
            <span className="text-[#3de3d0]">Construction</span>
          </span>
        </h1>

        <p className="k">Nosa Osaghae / Video Editor / Developer / Founder</p>
        <p>
          The full digital flagship is currently being engineered in real time.
          Heavy construction machinery is actively deployed across the 3D frame.
        </p>

        <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 self-stretch sm:self-start">
          <a href="#courses" className="btn btn-teal text-center">
            Explore Courses -&gt;
          </a>
          <a href="#contact" className="btn text-center">
            Contact Me
          </a>
        </div>
      </section>

      {/* 2. Active Construction Yard & Real-Time Machinery */}
      <section className="nosa-section blk" id="construction">
        <h2>
          {"// Site"}
          <br />
          Machinery -&gt;
        </h2>
        <div className="sub">
          Jovoo scissor lift, hydraulic excavator, heavy bulldozer, and wheel
          loader operating live on site. Tap any unit to inspect kinematics.
        </div>

        <ConstructionYard />

        <div className="mt-10">
          {BLUEPRINT_LAYERS.map((layer) => (
            <div key={layer.id} className="row">
              <b>
                {layer.code} / {layer.label} [{layer.status}]
              </b>
              <span className="normal-case">{layer.summary}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Courses Showcase (3D Tilted Cards + Generated Artwork + Overlay) */}
      <section className="nosa-section work" id="courses">
        <div className="blk" style={{ padding: 0, marginBottom: "4vh" }}>
          <h2>Courses</h2>
          <div className="sub">
            Live academy training tracks. Tap any card to inspect curriculum
            outcomes and claim an instant registration ticket.
          </div>
        </div>

        <CoursesShowcase />
      </section>

      {/* 4. Contact Directory */}
      <section className="nosa-section blk end" id="contact">
        <h2>
          Have an idea?
          <br />
          Let&apos;s build
          <br />
          something.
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
    </>
  );
}
