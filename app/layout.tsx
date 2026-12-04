import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nosa Osaghae",
  description:
    "Nosa Osaghae. Digital flagship in development, live academy courses, and direct contact channels.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-zinc-950 selection:bg-[#061A5C] selection:text-white">
        {/* Static full-bleed ambient dot-matrix & edge mesh background */}
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none -z-10 bg-white"
        >
          <div className="absolute inset-0 bg-dot-matrix" />
          <div className="absolute inset-0 bg-editorial-mesh" />
        </div>

        <SiteHeader />
        <main className="flex-1 w-full">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
