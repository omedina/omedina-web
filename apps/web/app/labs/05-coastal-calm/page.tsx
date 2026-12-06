import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { CoastalCalmExperience } from "./CoastalCalmExperience";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-coastal-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-coastal-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-coastal-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Coastal Calm — Oscar Medina",
  description:
    "Option 05 · Coastal Calm: Sunlit sea-glass alabaster aesthetic, full-bleed coastal horizon portrait, frosted sea-glass project cards, and Record of Truth AI guide.",
};

export default function CoastalCalmPage() {
  const fontClassName = [
    fraunces.variable,
    plusJakartaSans.variable,
    ibmPlexMono.variable,
  ].join(" ");

  return <CoastalCalmExperience fontClassName={fontClassName} />;
}
