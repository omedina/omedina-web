import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, Space_Mono } from "next/font/google";
import { ArchivalIndexExperience } from "./ArchivalIndexExperience";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-archival-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-archival-sans",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-archival-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Archival Index — Oscar Medina",
  description:
    "Exploration 04 of 10: Museum-catalogue clarity with a bespoke 3D brass armillary sphere WebGL centerpiece, archival typography, and an integrated Record of Truth guide.",
};

export default function ArchivalIndexLabPage() {
  const fontClassName = [
    cormorantGaramond.variable,
    dmSans.variable,
    spaceMono.variable,
  ].join(" ");

  return <ArchivalIndexExperience fontClassName={fontClassName} />;
}
