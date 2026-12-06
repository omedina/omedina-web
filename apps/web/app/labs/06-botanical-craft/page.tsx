import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Playfair_Display,
  Source_Sans_3,
} from "next/font/google";
import { BotanicalCraftExperience } from "./BotanicalCraftExperience";

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-botanical-serif",
  display: "swap",
});

const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-botanical-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-botanical-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Botanical Craft — Oscar Medina",
  description:
    "Option 06 · Botanical Craft: Warm lime-plaster editorial canvas, Kinfolk arched studio portrait, and a unified dark-olive Record of Truth architectural drawer.",
};

export default function BotanicalCraftPage() {
  const fontClassName = [
    playfairDisplay.variable,
    sourceSans3.variable,
    jetBrainsMono.variable,
  ].join(" ");

  return <BotanicalCraftExperience fontClassName={fontClassName} />;
}
