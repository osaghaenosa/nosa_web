import type { Metadata } from "next";
import { CoursesShowcase } from "@/components/CoursesShowcase";

export const metadata: Metadata = {
  title: "Courses | Nosa Osaghae",
  description:
    "Live academy courses by Nosa Osaghae in full-stack SaaS engineering, short-form retention editing, and AI storytelling workflows.",
};

export default function CoursesPage() {
  return (
    <section className="nosa-section work" style={{ paddingTop: "110px" }}>
      <div className="blk" style={{ padding: 0, marginBottom: "4vh" }}>
        <h2>Courses</h2>
        <div className="sub">
          Live academy training tracks. Tap any card to inspect curriculum
          outcomes and claim an instant registration ticket.
        </div>
      </div>
      <CoursesShowcase />
    </section>
  );
}
