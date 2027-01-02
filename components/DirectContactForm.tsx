"use client";

import { useState } from "react";

export function DirectContactForm({
  sourcePage = "/contact",
  defaultSubject = "",
  heading = "Send a direct message",
}: {
  sourcePage?: string;
  defaultSubject?: string;
  heading?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setSending(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message, sourcePage }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setStatus({
          type: "error",
          text: data.error || "Could not send message. Please try again.",
        });
      } else {
        setStatus({
          type: "success",
          text: "Message sent! Nosa will reply directly to your email.",
        });
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setStatus({
        type: "error",
        text: "Network error. Please try again.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div id="direct-contact" style={{ marginTop: "clamp(48px,7vw,84px)" }}>
      <h3 className="sub">{heading}</h3>
      <p className="lead" style={{ marginBottom: "24px" }}>
        Leave your email and message below. Any reply goes straight back to your
        inbox.
      </p>

      <form className="enq" onSubmit={handleSubmit}>
        <label>
          Your name
          <input
            type="text"
            autoComplete="name"
            placeholder="Nosa or your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <label>
          Your email *
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <label className="full">
          Subject
          <input
            type="text"
            placeholder="Project, collaboration, or course inquiry"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </label>

        <label className="full">
          Message *
          <textarea
            required
            placeholder="Write your message here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>

        <div className="full" style={{ display: "flex", flexDirection: "column", gap: "12px", alignItems: "flex-start" }}>
          <button
            className="btn"
            type="submit"
            disabled={sending}
            style={{ border: 0, cursor: sending ? "wait" : "pointer" }}
          >
            {sending ? "Sending..." : "Send message"}
          </button>

          {status ? (
            <p
              role="status"
              style={{
                margin: 0,
                fontSize: "14px",
                color: status.type === "success" ? "var(--accent)" : "#ef4444",
                fontWeight: 500,
              }}
            >
              {status.text}
            </p>
          ) : null}
        </div>
      </form>
    </div>
  );
}
