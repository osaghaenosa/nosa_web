import type { Metadata } from "next";
import { PageSlot } from "@/components/PageSlot";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Nosa Osaghae — Video Editor, Developer, and Co-founder of Zacnos Technology. Mathematics graduate from Ambrose Alli University.",
  alternates: {
    canonical: "/about",
  },
};

export default function AboutPage() {
  return (
    <PageSlot slug="/about">
      <div className="wrap page about">
        <h2>
          About<sup>02</sup>
        </h2>
        <div className="about-grid">
          <div className="ph">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/story/epilogue-vision.jpg"
              alt="Nosa Osaghae editorial portrait"
              width={800}
              height={1000}
              style={{ objectPosition: "center 18%" }}
            />
          </div>
          <div>
            <p>
              I’m a video editor, developer and builder who believes great work is
              clear, intentional and built to move people. I partner with creators,
              founders and businesses to turn raw ideas into stories and digital
              products people use.
            </p>
            <p className="m">
              I studied Mathematics at Ambrose Alli University, graduating in 2024,
              while spending over eight years exploring software development,
              video editing, sound design, cinematography and entrepreneurship.
            </p>
            <div className="cols">
              <div>
                <h3>Expertise</h3>
                <ul>
                  <li>Video Editing &amp; Sound Design</li>
                  <li>Web &amp; Software Development</li>
                  <li>AI &amp; Creative Workflows</li>
                  <li>Digital Product Strategy</li>
                </ul>
              </div>
              <div>
                <h3>Experience</h3>
                <ul>
                  <li>
                    Zacnos Technology <span>Co-founder</span>
                  </li>
                  <li>
                    Zacnos Inventory <span>Product Builder</span>
                  </li>
                  <li>
                    Video Editing Studio <span>2026 — Now</span>
                  </li>
                  <li>
                    Ambrose Alli University <span>B.Sc. Math · 2024</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageSlot>
  );
}
