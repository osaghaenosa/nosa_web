import type { Metadata, Viewport } from "next";
import { Space_Mono } from "next/font/google";
import { BustConstructionScene } from "@/components/BustConstructionScene";
import { CyberChrome } from "@/components/CyberChrome";
import { PillNav } from "@/components/PillNav";
import "./globals.css";

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nosa Osaghae | Site In Construction",
  description:
    "Nosa Osaghae. Digital flagship currently under construction with live 3D metallic silver bust, animated construction machinery, academy courses, and direct contact.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#02070a] text-[#e9fffb]">
        <CyberChrome />
        <BustConstructionScene />
        <PillNav />
        <main className="relative z-[5] w-full">{children}</main>
      </body>
    </html>
  );
}
