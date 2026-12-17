"use client";

import { useMemo, useState } from "react";
import { CONTACT_EMAIL } from "@/lib/portfolio-data";

const PROJECT_TYPES = [
  "Video editing",
  "Website or web app",
  "Software or business tool",
  "Content creation and strategy",
  "Design and branding",
  "AI and automation",
  "Something else",
];

export function ServicesEnquiryClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState(PROJECT_TYPES[0]);
  const [budget, setBudget] = useState("");
  const [details, setDetails] = useState("");

  const mailtoHref = useMemo(() => {
    const cleanName = name.trim();
    const lines = [
      `Name: ${cleanName}`,
      `Email: ${email.trim()}`,
      `Project type: ${projectType}`,
      `Budget: ${budget.trim()}`,
      "",
      "About the project:",
      details.trim(),
    ];
    const subject = `Project enquiry${cleanName ? ` from ${cleanName}` : ""}`;
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${lines.map(encodeURIComponent).join("%0A")}`;
  }, [name, email, projectType, budget, details]);

  return (
    <>
      <h3 className="sub">Start a project</h3>
      <div className="enq">
        <label>
          Your name
          <input
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Project type
          <select
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
          >
            {PROJECT_TYPES.map((pt) => (
              <option key={pt} value={pt}>
                {pt}
              </option>
            ))}
          </select>
        </label>
        <label>
          Budget (optional)
          <input
            type="text"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
        </label>
        <label className="full">
          About your project
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        </label>
        <div className="full">
          <a className="btn" href={mailtoHref}>
            Send enquiry
          </a>
        </div>
      </div>
    </>
  );
}
