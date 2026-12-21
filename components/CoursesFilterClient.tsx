"use client";

import { useState } from "react";
import {
  CONTACT_EMAIL,
  COURSE_OFFERS,
  type OfferCategory,
} from "@/lib/portfolio-data";

type FilterValue = "all" | OfferCategory;

const TABS: { id: FilterValue; label: string }[] = [
  { id: "all", label: "All" },
  { id: "courses", label: "Courses" },
  { id: "mentorship", label: "Mentorship" },
  { id: "classes", label: "Classes" },
  { id: "materials", label: "Materials" },
];

export function CoursesFilterClient() {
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
        {COURSE_OFFERS.map((offer) => {
          const isHidden = filter !== "all" && offer.category !== filter;
          const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
            `Enquiry: ${offer.title}`
          )}`;
          return (
            <article className="offer" key={offer.title} hidden={isHidden}>
              <div className="ph">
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
              </div>
              <div className="ob">
                <span className="tag">{offer.tag}</span>
                <h3>{offer.title}</h3>
                <p>{offer.summary}</p>
                <ul>
                  {offer.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div className="of">
                  <span>{offer.format}</span>
                  <a className="btn sm" href={mailHref}>
                    Enquire
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <p className="note">
        Pricing and start dates are available on request. Tap Enquire on any
        offer to get in touch.
      </p>
    </>
  );
}
