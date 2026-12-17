import type { Metadata } from "next";
import { ServicesEnquiryClient } from "@/components/ServicesEnquiryClient";
import { PROCESS_STEPS, SERVICES_LIST } from "@/lib/portfolio-data";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Video editing, websites and web apps, custom business software, content strategy, design, and AI automation by Nosa Osaghae.",
  alternates: {
    canonical: "/services",
  },
};

export default function ServicesPage() {
  return (
    <div className="wrap page">
      <h2>
        Services<sup>05</sup>
      </h2>
      <p className="lead">
        Have a project? Whatever the size and whoever the client, I’ll take it
        from idea to delivery.
      </p>

      <div>
        {SERVICES_LIST.map((svc) => (
          <div className="svc" key={svc.num}>
            <b>{svc.num}</b>
            <h3>{svc.title}</h3>
            <p>{svc.description}</p>
          </div>
        ))}
      </div>

      <div className="steps">
        {PROCESS_STEPS.map((st) => (
          <div key={st.step}>
            <b>{st.step}</b>
            <h3>{st.title}</h3>
            <p>{st.description}</p>
          </div>
        ))}
      </div>

      <ServicesEnquiryClient />
    </div>
  );
}
