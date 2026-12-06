import type { Metadata } from "next";
import {
  IBM_Plex_Mono,
  Libre_Baskerville,
  Public_Sans,
} from "next/font/google";
import { CivicModernExperience } from "./CivicModernExperience";

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-civic-serif",
  display: "swap",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-civic-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-civic-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Civic Modern — Oscar Medina",
  description:
    "Exploration 08 of 10: Civic Modern. Confident editorial grid with monumental chapter dividers, warm stone panels, a 3D WebGL architectural meridian dome, and an embedded Record of Truth AI.",
};

export default function CivicModernLabPage() {
  const fontClassName = [
    libreBaskerville.variable,
    publicSans.variable,
    ibmPlexMono.variable,
  ].join(" ");

  return <CivicModernExperience fontClassName={fontClassName} />;
}
