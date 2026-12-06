import type { Metadata } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { WarmEditorialExperience } from "./WarmEditorialExperience";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-editorial-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-editorial-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-editorial-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "01 · Warm Editorial — Oscar Medina Labs",
  description:
    "Exploration 01 of 10: A 10x warm editorial monograph with portrait hero, interactive project mockups, filterable capabilities, and a page-aware conversational guide.",
};

export default function WarmEditorialLabPage() {
  const fontClassName = [
    instrumentSerif.variable,
    plusJakartaSans.variable,
    jetbrainsMono.variable,
  ].join(" ");

  return <WarmEditorialExperience fontClassName={fontClassName} />;
}
