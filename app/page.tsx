import type { Metadata } from "next";
import { HomeExperience } from "@/components/HomeExperience";

export const metadata: Metadata = {
  title: "Nosa Osaghae — Video Editor, Developer and Builder",
  description:
    "Nosa Osaghae is a video editor, developer and entrepreneur. Read his story, explore projects, courses, services, and partnerships.",
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return <HomeExperience />;
}
