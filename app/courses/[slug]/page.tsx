import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DirectContactForm } from "@/components/DirectContactForm";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/portfolio-data";
import { getCourseBySlug, getCourses } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) {
    return {
      title: "Course Not Found",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: `${course.title} (${course.tag})`,
    description: course.summary,
    alternates: {
      canonical: `/courses/${course.slug}`,
    },
    openGraph: {
      title: `${course.title} | Nosa Osaghae`,
      description: course.summary,
      url: `${SITE_URL}/courses/${course.slug}`,
      images: course.image.startsWith("data:")
        ? undefined
        : [{ url: course.image, alt: course.title }],
    },
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [course, allCourses] = await Promise.all([
    getCourseBySlug(slug),
    getCourses({ publishedOnly: true }),
  ]);

  if (!course) {
    notFound();
  }

  const related = allCourses.filter((c) => c.slug !== course.slug).slice(0, 3);
  const externalCta =
    course.ctaHref && course.ctaHref.startsWith("http") ? course.ctaHref : null;
  const mailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `Enrolment: ${course.title}`
  )}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.fullDescription || course.summary,
    provider: {
      "@type": "Person",
      name: "Nosa Osaghae",
      url: SITE_URL,
    },
    url: `${SITE_URL}/courses/${course.slug}`,
  };

  return (
    <div className="wrap page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link className="course-back" href="/courses">
        ← Back to Courses &amp; Mentorship
      </Link>

      <div className="course-detail-head">
        <div className="course-badges">
          <span className="tag" style={{ marginBottom: 0 }}>
            {course.tag}
          </span>
          {course.price ? (
            <span className="price-pill lg">{course.price}</span>
          ) : null}
          <span className="course-meta-chip">{course.format}</span>
          {course.duration ? (
            <span className="course-meta-chip">{course.duration}</span>
          ) : null}
        </div>
        <h1>{course.title}</h1>
        <p className="lead">{course.summary}</p>
      </div>

      <div className="course-detail-grid">
        <div className="course-detail-main">
          <div className="ph course-hero-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={course.image}
              alt={course.title}
              width={1200}
              height={750}
              style={
                course.imagePosition
                  ? { objectPosition: course.imagePosition }
                  : undefined
              }
            />
          </div>

          {course.fullDescription ? (
            <section className="course-sec">
              <h3>About This {course.tag}</h3>
              <p className="course-copy">{course.fullDescription}</p>
            </section>
          ) : null}

          {course.benefits.length > 0 ? (
            <section className="course-sec">
              <h3>Everything You Will Benefit</h3>
              <div className="benefit-grid">
                {course.benefits.map((benefit, idx) => (
                  <div className="benefit-item" key={`${course.id}-ben-${idx}`}>
                    <span className="benefit-idx" aria-hidden="true">
                      ✓
                    </span>
                    <p>{benefit}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {course.bullets.length > 0 ? (
            <section className="course-sec">
              <h3>What Is Included</h3>
              <ul className="course-inc-list">
                {course.bullets.map((item, idx) => (
                  <li key={`${course.id}-inc-${idx}`}>
                    <span>0{idx + 1}</span>
                    <strong>{item}</strong>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="course-detail-side">
          <div className="course-sidebar-card">
            <p className="adm-kpi-label" style={{ marginBottom: "6px" }}>
              Programme Summary
            </p>
            <div className="course-price-box">
              <span className="course-price-label">Price</span>
              <strong className="course-price-val">
                {course.price ? course.price : "Optional / Available on request"}
              </strong>
            </div>

            <dl className="course-specs">
              <div>
                <dt>Type</dt>
                <dd>{course.tag}</dd>
              </div>
              <div>
                <dt>Format</dt>
                <dd>{course.format}</dd>
              </div>
              {course.duration ? (
                <div>
                  <dt>Schedule / Length</dt>
                  <dd>{course.duration}</dd>
                </div>
              ) : null}
              <div>
                <dt>Key Outcomes</dt>
                <dd>{course.benefits.length || course.bullets.length} takeaways</dd>
              </div>
            </dl>

            <div className="course-actions">
              {externalCta ? (
                <a
                  className="btn"
                  href={externalCta}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ width: "100%" }}
                >
                  {course.ctaLabel || "Enrol Now ↗"}
                </a>
              ) : (
                <a className="btn" href="#enrol" style={{ width: "100%" }}>
                  {course.ctaLabel || "Apply / Enrol Now ↓"}
                </a>
              )}

              <a
                className="adm-btn ghost"
                href={mailHref}
                style={{ width: "100%", textAlign: "center" }}
              >
                Email Nosa Directly ↗
              </a>

              <a
                className="adm-btn ghost"
                href="https://wa.me/2349030275188"
                target="_blank"
                rel="noopener noreferrer"
                style={{ width: "100%", textAlign: "center" }}
              >
                Message on WhatsApp ↗
              </a>
            </div>
          </div>
        </aside>
      </div>

      <div id="enrol">
        <DirectContactForm
          sourcePage={`/courses/${course.slug}`}
          defaultSubject={`Enquiry: ${course.title}`}
          heading={`Apply or ask about "${course.title}"`}
        />
      </div>

      {related.length > 0 ? (
        <section style={{ marginTop: "clamp(56px, 8vw, 96px)" }}>
          <h3 className="sub">Explore Other Courses &amp; Mentorships</h3>
          <div className="ogrid">
            {related.map((item) => (
              <article className="offer" key={item.id}>
                <Link href={`/courses/${item.slug}`} className="ph">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.title}
                    width={800}
                    height={500}
                  />
                </Link>
                <div className="ob">
                  <div className="course-top-meta">
                    <span className="tag" style={{ marginBottom: 0 }}>
                      {item.tag}
                    </span>
                    {item.price ? (
                      <span className="price-pill">{item.price}</span>
                    ) : null}
                  </div>
                  <h3>
                    <Link href={`/courses/${item.slug}`}>{item.title}</Link>
                  </h3>
                  <p>{item.summary}</p>
                  <div className="of">
                    <span>{item.format}</span>
                    <Link className="btn sm" href={`/courses/${item.slug}`}>
                      View Details →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
