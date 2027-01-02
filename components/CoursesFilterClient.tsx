"use client";

import Link from "next/link";
import { useState } from "react";
import type { OfferCategory } from "@/lib/portfolio-data";
import type { CourseRecord } from "@/lib/storage";

type FilterValue = "all" | OfferCategory;

const TABS: { id: FilterValue; label: string }[] = [
  { id: "all", label: "All" },
  { id: "courses", label: "Courses" },
  { id: "mentorship", label: "Mentorship" },
  { id: "classes", label: "Classes" },
  { id: "materials", label: "Materials" },
];

export function CoursesFilterClient({ courses }: { courses: CourseRecord[] }) {
  const [filter, setFilter] = useState<FilterValue>("all");

  return (
    <>
      <div className="tabs" role="group" aria-label="Filter offers">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={filter === tab.id ? "on" : undefined}
            onClick={() => setFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="ogrid">
        {courses.map((offer) => {
          const isHidden = filter !== "all" && offer.category !== filter;
          const detailHref = `/courses/${offer.slug}`;
          return (
            <article className="offer" key={offer.id} hidden={isHidden}>
              <Link href={detailHref} className="ph" aria-label={offer.title}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={offer.image}
                  alt={offer.title}
                  width={800}
                  height={500}
                  style={
                    offer.imagePosition
                      ? { objectPosition: offer.imagePosition }
                      : undefined
                  }
                />
              </Link>
              <div className="ob">
                <div className="course-top-meta">
                  <span className="tag" style={{ marginBottom: 0 }}>
                    {offer.tag}
                  </span>
                  {offer.price ? (
                    <span className="price-pill">{offer.price}</span>
                  ) : null}
                </div>
                <h3>
                  <Link href={detailHref}>{offer.title}</Link>
                </h3>
                <p>{offer.summary}</p>
                <ul>
                  {offer.bullets.slice(0, 3).map((b, idx) => (
                    <li key={`${offer.id}-b-${idx}`}>{b}</li>
                  ))}
                </ul>
                <div className="of">
                  <span>{offer.duration || offer.format}</span>
                  <Link className="btn sm" href={detailHref}>
                    View Details →
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <p className="note">
        Select any course or mentorship to inspect the full benefits,
        curriculum, and optional pricing or direct enrolment details.
      </p>
    </>
  );
}
