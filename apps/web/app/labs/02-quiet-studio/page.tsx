import type { Metadata } from "next";
import {
  IBM_Plex_Mono,
  Newsreader,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { QuietStudioExperience } from "./QuietStudioExperience";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-qs-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-qs-serif",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-qs-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Quiet Studio — Oscar Medina",
  description:
    "Exploration 02 of 10: Gallery minimalism with Swiss warmth — architectural grid, interactive WebGL Record of Truth constellation, and self-contained AI guide.",
};

export default function QuietStudioPage() {
  const fontClassName = [
    plusJakartaSans.variable,
    newsreader.variable,
    ibmPlexMono.variable,
  ].join(" ");

  return <QuietStudioExperience fontClassName={fontClassName} />;
}
