"use client";

import { useState } from "react";
import type { OfferCategory } from "@/lib/portfolio-data";
import type { CourseRecord } from "@/lib/storage";

const CURATED_IMAGES = [
  { label: "Short-Form", url: "/images/courses/short-form-editing.jpg" },
  { label: "Full-Stack", url: "/images/courses/fullstack-saas.jpg" },
  { label: "AI Studio", url: "/images/courses/ai-storytelling.jpg" },
  { label: "Video Timeline", url: "/images/works/video-editing.jpg" },
  { label: "Client Meeting", url: "/images/story/ch04-client-meeting.jpg" },
  { label: "Team Office", url: "/images/story/ch03-team-office.jpg" },
  { label: "Studio Mic", url: "/images/works/youtube.jpg" },
] as const;

function toSlug(raw: string): string {
  return (
    raw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || ""
  );
}

function emptyDraft(): CourseRecord {
  return {
    id: "",
    slug: "",
    category: "courses",
    tag: "Course",
    title: "",
    summary: "",
    fullDescription: "",
    bullets: [
      "Step-by-step practical workflow",
      "Real-world examples and breakdown",
    ],
    benefits: [
      "Gain practical, immediately usable skills",
      "Build confidence with structured feedback",
    ],
    format: "Video lessons",
    duration: "",
    price: "",
    ctaLabel: "",
    ctaHref: "",
    image: "/images/courses/short-form-editing.jpg",
    imagePosition: "center 24%",
    published: true,
    updatedAt: new Date().toISOString(),
  };
}

async function compressImageFile(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });

  if (file.type === "image/svg+xml" || dataUrl.length < 180_000) {
    return dataUrl;
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 1200;
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL("image/jpeg", 0.84));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export function AdminCoursesPanel({
  courses,
  onCoursesChange,
}: {
  courses: CourseRecord[];
  onCoursesChange: (next: CourseRecord[]) => void;
}) {
  const [draft, setDraft] = useState<CourseRecord>(
    () => courses[0] || emptyDraft()
  );
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    Boolean(courses[0]?.id)
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const selectCourse = (c: CourseRecord) => {
    setDraft({
      ...c,
      bullets: c.bullets.length ? [...c.bullets] : [""],
      benefits: c.benefits.length ? [...c.benefits] : [""],
    });
    setSlugManuallyEdited(true);
    setStatus(null);
  };

  const startNew = () => {
    setDraft(emptyDraft());
    setSlugManuallyEdited(false);
    setStatus(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const encoded = await compressImageFile(file);
      setDraft((prev) => ({ ...prev, image: encoded }));
      setStatus({
        ok: true,
        text: `Loaded image "${file.name}". Click Save Course to apply.`,
      });
    } catch {
      setStatus({ ok: false, text: "Failed to read selected image file." });
    } finally {
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.summary.trim()) {
      setStatus({ ok: false, text: "Title and summary are required." });
      return;
    }

    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          slug: draft.slug.trim() || toSlug(draft.title),
          bullets: draft.bullets.map((b) => b.trim()).filter(Boolean),
          benefits: draft.benefits.map((b) => b.trim()).filter(Boolean),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        course?: CourseRecord;
        courses?: CourseRecord[];
      };

      if (!res.ok || !data.ok || !data.course) {
        setStatus({ ok: false, text: data.error || "Failed to save course." });
        return;
      }

      if (Array.isArray(data.courses)) {
        onCoursesChange(data.courses);
      }
      setDraft({
        ...data.course,
        bullets: data.course.bullets.length ? data.course.bullets : [""],
        benefits: data.course.benefits.length ? data.course.benefits : [""],
      });
      setSlugManuallyEdited(true);
      setStatus({
        ok: true,
        text: `Saved "${data.course.title}" -> live at /courses/${data.course.slug}`,
      });
    } catch {
      setStatus({ ok: false, text: "Network error while saving course." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!draft.id) {
      startNew();
      return;
    }
    setDeleting(true);
    setStatus(null);
    try {
      const res = await fetch(
        `/api/admin/courses?id=${encodeURIComponent(draft.id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        courses?: CourseRecord[];
        error?: string;
      };
      if (res.ok && data.ok && Array.isArray(data.courses)) {
        onCoursesChange(data.courses);
        const next = data.courses[0] || emptyDraft();
        setDraft(next);
        setSlugManuallyEdited(Boolean(next.id));
        setStatus({ ok: true, text: "Course removed." });
      } else {
        setStatus({ ok: false, text: data.error || "Could not delete course." });
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="adm-course-grid">
      {/* LEFT: LIST OF COURSES & MENTORSHIPS */}
      <div className="adm-card" style={{ display: "grid", gap: "12px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <div>
            <h3 style={{ margin: 0 }}>Programmes ({courses.length})</h3>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "var(--mute)" }}>
              Courses, mentorships, classes &amp; kits
            </p>
          </div>
          <button type="button" className="adm-btn" onClick={startNew}>
            + New
          </button>
        </div>

        <div style={{ display: "grid", gap: "8px", maxHeight: "680px", overflowY: "auto" }}>
          {courses.map((c) => {
            const active = draft.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCourse(c)}
                className={`adm-course-item ${active ? "active" : ""}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.image} alt={c.title} className="adm-course-thumb" />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <span className="adm-pill">{c.tag}</span>
                    {!c.published ? (
                      <span className="adm-pill red">Draft</span>
                    ) : c.price ? (
                      <span className="adm-pill green">{c.price}</span>
                    ) : null}
                  </div>
                  <div
                    style={{
                      marginTop: "6px",
                      fontWeight: 600,
                      fontSize: "13px",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {c.title}
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--mute)" }}>
                    /courses/{c.slug}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT: EDITOR */}
      <form
        onSubmit={handleSave}
        className="adm-card"
        style={{ display: "grid", gap: "18px" }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            paddingBottom: "14px",
            borderBottom: "1px solid var(--line)",
          }}
        >
          <div>
            <p className="adm-kpi-label" style={{ marginBottom: "2px" }}>
              {draft.id ? "Edit Programme" : "Create New Programme"}
            </p>
            <h3 style={{ margin: 0, fontSize: "20px" }}>
              {draft.title || "Untitled Course / Mentorship"}
            </h3>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {draft.id && draft.slug ? (
              <a
                href={`/courses/${draft.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="adm-btn ghost"
              >
                Open Course Page ↗
              </a>
            ) : null}
            {draft.id ? (
              <button
                type="button"
                className="adm-btn danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            ) : null}
            <button type="submit" className="adm-btn" disabled={saving}>
              {saving ? "Saving..." : draft.id ? "Save Changes" : "Create Course"}
            </button>
          </div>
        </div>

        {status ? (
          <div
            style={{
              padding: "11px 14px",
              borderRadius: "12px",
              fontSize: "13px",
              border: `1px solid ${
                status.ok ? "var(--accent)" : "rgba(239, 68, 68, 0.45)"
              }`,
              background: status.ok
                ? "color-mix(in srgb, var(--accent) 12%, transparent)"
                : "rgba(239, 68, 68, 0.08)",
            }}
          >
            {status.text}
          </div>
        ) : null}

        {/* COVER IMAGE SECTION */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "240px 1fr",
            gap: "16px",
            alignItems: "center",
            padding: "14px",
            borderRadius: "16px",
            border: "1px solid var(--line)",
            background: "var(--card)",
          }}
        >
          <div
            style={{
              aspectRatio: "16 / 10",
              borderRadius: "12px",
              overflow: "hidden",
              border: "1px solid var(--line)",
              background: "var(--bg)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={draft.image || "/images/courses/short-form-editing.jpg"}
              alt="Course cover preview"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: draft.imagePosition || "center 24%",
              }}
            />
          </div>

          <div style={{ display: "grid", gap: "10px" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
              <label className="adm-btn ghost" style={{ cursor: "pointer" }}>
                Upload New Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: "none" }}
                />
              </label>
              <span style={{ fontSize: "12px", color: "var(--mute)" }}>
                or paste any image URL / choose preset below:
              </span>
            </div>

            <input
              type="text"
              className="adm-input"
              placeholder="Image URL or /images/..."
              value={draft.image}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, image: e.target.value }))
              }
            />

            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {CURATED_IMAGES.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  className="adm-pill"
                  style={{ cursor: "pointer", border: "1px solid var(--line)" }}
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, image: preset.url }))
                  }
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* BASIC DETAILS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "12px",
          }}
        >
          <label style={{ fontSize: "12px", color: "var(--mute)", display: "grid", gap: "5px" }}>
            Title *
            <input
              type="text"
              required
              className="adm-input"
              placeholder="e.g. Phone-First Video Editing"
              value={draft.title}
              onChange={(e) => {
                const title = e.target.value;
                setDraft((prev) => ({
                  ...prev,
                  title,
                  slug: slugManuallyEdited ? prev.slug : toSlug(title),
                }));
              }}
            />
          </label>

          <label style={{ fontSize: "12px", color: "var(--mute)", display: "grid", gap: "5px" }}>
            Page Slug (/courses/...)
            <input
              type="text"
              className="adm-input"
              placeholder="phone-first-video-editing"
              value={draft.slug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setDraft((prev) => ({ ...prev, slug: e.target.value }));
              }}
            />
          </label>

          <label style={{ fontSize: "12px", color: "var(--mute)", display: "grid", gap: "5px" }}>
            Category
            <select
              className="adm-select"
              value={draft.category}
              onChange={(e) => {
                const cat = e.target.value as OfferCategory;
                const autoTag =
                  cat === "mentorship"
                    ? "Mentorship"
                    : cat === "classes"
                      ? "Class"
                      : cat === "materials"
                        ? "Material"
                        : "Course";
                setDraft((prev) => ({ ...prev, category: cat, tag: autoTag }));
              }}
            >
              <option value="courses">Course</option>
              <option value="mentorship">Mentorship</option>
              <option value="classes">Class</option>
              <option value="materials">Material / Toolkit</option>
            </select>
          </label>

          <label style={{ fontSize: "12px", color: "var(--mute)", display: "grid", gap: "5px" }}>
            Badge Tag
            <input
              type="text"
              className="adm-input"
              placeholder="Course / Mentorship"
              value={draft.tag}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, tag: e.target.value }))
              }
            />
          </label>

          <label style={{ fontSize: "12px", color: "var(--mute)", display: "grid", gap: "5px" }}>
            Price (Optional)
            <input
              type="text"
              className="adm-input"
              placeholder="e.g. $49 / ₦45,000 (leave blank if optional)"
              value={draft.price || ""}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, price: e.target.value }))
              }
            />
          </label>

          <label style={{ fontSize: "12px", color: "var(--mute)", display: "grid", gap: "5px" }}>
            Format
            <input
              type="text"
              className="adm-input"
              placeholder="Video lessons / Private calls"
              value={draft.format}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, format: e.target.value }))
              }
            />
          </label>

          <label style={{ fontSize: "12px", color: "var(--mute)", display: "grid", gap: "5px" }}>
            Duration / Schedule (Optional)
            <input
              type="text"
              className="adm-input"
              placeholder="e.g. Self-paced · 6 modules"
              value={draft.duration || ""}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, duration: e.target.value }))
              }
            />
          </label>

          <label style={{ fontSize: "12px", color: "var(--mute)", display: "grid", gap: "5px" }}>
            Status
            <select
              className="adm-select"
              value={draft.published ? "published" : "draft"}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  published: e.target.value === "published",
                }))
              }
            >
              <option value="published">Published (Live on /courses)</option>
              <option value="draft">Draft (Hidden)</option>
            </select>
          </label>
        </div>

        <label style={{ fontSize: "12px", color: "var(--mute)", display: "grid", gap: "5px" }}>
          Short Summary *
          <textarea
            required
            className="adm-textarea"
            style={{ minHeight: "68px" }}
            placeholder="Concise 1-2 line card summary shown on /courses"
            value={draft.summary}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, summary: e.target.value }))
            }
          />
        </label>

        <label style={{ fontSize: "12px", color: "var(--mute)", display: "grid", gap: "5px" }}>
          Full Course / Mentorship Overview (Shown on dedicated course page)
          <textarea
            className="adm-textarea"
            style={{ minHeight: "105px" }}
            placeholder="Explain who this is for, what problem it solves, and what students gain..."
            value={draft.fullDescription}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, fullDescription: e.target.value }))
            }
          />
        </label>

        {/* BENEFITS BUILDER */}
        <div style={{ display: "grid", gap: "8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong style={{ fontSize: "13px" }}>
              Everything You Will Benefit ({draft.benefits.length})
            </strong>
            <button
              type="button"
              className="adm-btn ghost"
              onClick={() =>
                setDraft((prev) => ({ ...prev, benefits: [...prev.benefits, ""] }))
              }
            >
              + Add Benefit
            </button>
          </div>
          {draft.benefits.map((b, idx) => (
            <div key={`ben-${idx}`} style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                className="adm-input"
                placeholder={`Benefit #${idx + 1}`}
                value={b}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    benefits: prev.benefits.map((item, i) =>
                      i === idx ? e.target.value : item
                    ),
                  }))
                }
              />
              <button
                type="button"
                className="adm-btn danger"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    benefits: prev.benefits.filter((_, i) => i !== idx),
                  }))
                }
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {/* CURRICULUM BULLETS BUILDER */}
        <div style={{ display: "grid", gap: "8px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong style={{ fontSize: "13px" }}>
              What Is Included / Curriculum ({draft.bullets.length})
            </strong>
            <button
              type="button"
              className="adm-btn ghost"
              onClick={() =>
                setDraft((prev) => ({ ...prev, bullets: [...prev.bullets, ""] }))
              }
            >
              + Add Item
            </button>
          </div>
          {draft.bullets.map((b, idx) => (
            <div key={`bul-${idx}`} style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                className="adm-input"
                placeholder={`Curriculum item #${idx + 1}`}
                value={b}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    bullets: prev.bullets.map((item, i) =>
                      i === idx ? e.target.value : item
                    ),
                  }))
                }
              />
              <button
                type="button"
                className="adm-btn danger"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    bullets: prev.bullets.filter((_, i) => i !== idx),
                  }))
                }
              >
                ×
              </button>
            </div>
          ))}
        </div>

        {/* OPTIONAL CTA LINK */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px",
          }}
        >
          <label style={{ fontSize: "12px", color: "var(--mute)", display: "grid", gap: "5px" }}>
            Enrol Button Label (Optional)
            <input
              type="text"
              className="adm-input"
              placeholder="e.g. Apply / Enrol Now"
              value={draft.ctaLabel || ""}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, ctaLabel: e.target.value }))
              }
            />
          </label>
          <label style={{ fontSize: "12px", color: "var(--mute)", display: "grid", gap: "5px" }}>
            Checkout / External Link (Optional — defaults to direct form)
            <input
              type="text"
              className="adm-input"
              placeholder="https://selar.co/... or leave blank"
              value={draft.ctaHref || ""}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, ctaHref: e.target.value }))
              }
            />
          </label>
        </div>
      </form>
    </div>
  );
}
