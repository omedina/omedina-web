import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Playfair_Display,
  Source_Sans_3,
} from "next/font/google";
import { BotanicalCraftExperience } from "./BotanicalCraftExperience";

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-botanical-serif",
  display: "swap",
});

const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-botanical-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-botanical-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Botanical Craft — Oscar Medina",
  description:
    "Exploration 06 of 10: Organic botanical craft with a bespoke 3D WebGL phyllotaxis & tendril canopy, herbarium editorial interludes, and a standalone Record of Truth AI guide.",
};

export default function BotanicalCraftLabPage() {
  const fontClassName = [
    playfairDisplay.variable,
    sourceSans3.variable,
    jetbrainsMono.variable,
  ].join(" ");

  return <BotanicalCraftExperience fontClassName={fontClassName} />;
}
