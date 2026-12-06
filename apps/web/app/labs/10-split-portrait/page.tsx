import type { Metadata } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { SplitPortraitExperience } from "./SplitPortraitExperience";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-split-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-split-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-split-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Split Portrait — Oscar Medina",
  description:
    "Asymmetric split-screen editorial portfolio pairing a sticky personal column with a 3D sculpted bronze ribbon helix and Oscar Medina's Record of Truth AI.",
};

export default function SplitPortraitLabPage() {
  const fontClassName = [
    instrumentSerif.variable,
    plusJakartaSans.variable,
    jetbrainsMono.variable,
  ].join(" ");

  return <SplitPortraitExperience fontClassName={fontClassName} />;
}
