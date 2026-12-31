import type { Metadata } from "next";
import { CoursesFilterClient } from "@/components/CoursesFilterClient";
import { PageSlot } from "@/components/PageSlot";
import { COURSE_OFFERS, SITE_URL } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Courses and Mentorship",
  description:
    "Practical courses, mentorship, live classes and materials built from real experience in video editing, software, content and business.",
  alternates: {
    canonical: "/courses",
  },
};

const COURSES_JSONLD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Courses and Mentorship by Nosa Osaghae",
  url: `${SITE_URL}/courses`,
  itemListElement: COURSE_OFFERS.map((offer, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Course",
      name: offer.title,
      description: offer.summary,
      provider: {
        "@type": "Person",
        name: "Nosa Osaghae",
        url: SITE_URL,
      },
    },
  })),
};

export default function CoursesPage() {
  return (
    <PageSlot slug="/courses">
      <div className="wrap page">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(COURSES_JSONLD) }}
        />
        <h2>
          Courses and Mentorship<sup>04</sup>
        </h2>
        <p className="lead">
          Practical courses, mentorship, live classes and materials built from
          real experience in video editing, software, content and business.
        </p>
        <CoursesFilterClient />
      </div>
    </PageSlot>
  );
}
