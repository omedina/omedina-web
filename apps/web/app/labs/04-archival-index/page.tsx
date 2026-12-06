import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, IBM_Plex_Mono } from "next/font/google";
import { ArchivalIndexExperience } from "./ArchivalIndexExperience";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-archival-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-archival-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-archival-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Archival Index — Oscar Medina",
  description:
    "Catalogue 04 of 10: Museum-grade archival monograph featuring an interactive 3D obsidian-and-bronze exhibition vitrine, numbered work plates, and Record of Truth archive query.",
};

export default function ArchivalIndexLabPage() {
  const fontClassName = [
    cormorantGaramond.variable,
    dmSans.variable,
    ibmPlexMono.variable,
  ].join(" ");

  return <ArchivalIndexExperience fontClassName={fontClassName} />;
}
