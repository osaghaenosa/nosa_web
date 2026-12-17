import type { Metadata, Viewport } from "next";
import { PortfolioShell } from "@/components/PortfolioShell";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/portfolio-data";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Nosa Osaghae — Video Editor, Developer and Builder",
    template: "%s | Nosa Osaghae",
  },
  description:
    "Nosa Osaghae is a video editor, developer and entrepreneur. Read his story, explore shipped projects, courses, mentorship, and services.",
  keywords: [
    "Nosa Osaghae",
    "Video Editor",
    "Developer",
    "Builder",
    "Entrepreneur",
    "Zacnos Technology",
    "Zacnos Inventory",
    "Sharp Aza",
    "Video Editing Courses",
    "Full-Stack Web Development",
  ],
  authors: [{ name: "Nosa Osaghae", url: SITE_URL }],
  creator: "Nosa Osaghae",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Nosa Osaghae",
    title: "Nosa Osaghae — Video Editor, Developer and Builder",
    description:
      "Nosa Osaghae is a video editor, developer and entrepreneur. Read his story.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nosa Osaghae — Video Editor, Developer and Builder",
    description:
      "Nosa Osaghae is a video editor, developer and entrepreneur. Read his story.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0e0e" },
  ],
};

const BOOT_SCRIPT = `(function(){
  var r=document.documentElement;
  r.classList.add('js');
  try{
    var saved=localStorage.getItem('nosa-theme');
    if(saved==='light'||saved==='dark'){r.setAttribute('data-theme',saved);}
  }catch(e){}
  if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)){
    r.classList.add('loading');
    setTimeout(function(){r.classList.remove('loading')},6000);
  }
})();`;

const PERSON_JSONLD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Nosa Osaghae",
      url: SITE_URL,
      email: `mailto:${CONTACT_EMAIL}`,
      jobTitle: "Video Editor, Developer and Builder",
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Ambrose Alli University, Ekpoma",
      },
      sameAs: [
        "https://www.linkedin.com/in/nosa-osaghae-7a4472405",
        "https://www.instagram.com/nosa87014",
        "https://www.tiktok.com/@thetechweapon",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Nosa Osaghae",
      description:
        "Interactive personal portfolio for Nosa Osaghae, a video editor, developer and entrepreneur.",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSONLD) }}
        />
      </head>
      <body>
        <PortfolioShell>{children}</PortfolioShell>
      </body>
    </html>
  );
}
