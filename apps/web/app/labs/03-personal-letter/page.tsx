import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Lora } from "next/font/google";
import { PersonalLetterExperience } from "./PersonalLetterExperience";

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-letter-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-letter-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-letter-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Personal Letter — Oscar Medina",
  description:
    "Exploration 03 of 10: An intimate single-column personal letter on warm linen stationery with a luminous WebGL ink-on-water ripple canvas and embedded Record of Truth AI.",
};

export default function PersonalLetterPage() {
  const fontClassName = [
    lora.variable,
    inter.variable,
    jetbrainsMono.variable,
  ].join(" ");

  return <PersonalLetterExperience fontClassName={fontClassName} />;
}
