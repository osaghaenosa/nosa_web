import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default function PortfolioRedirectPage() {
  redirect("https://nosaosaghae.netlify.app");
}
