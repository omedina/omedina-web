import type { Metadata } from "next";
import { Bodoni_Moda, Inter, JetBrains_Mono } from "next/font/google";
import { EveningSalonExperience } from "./EveningSalonExperience";

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-salon-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-salon-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-salon-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Evening Salon — Oscar Medina",
  description:
    "Option 07 · Evening Salon: Deep espresso-obsidian editorial salon with a borderless golden celestial orrery and Record of Truth AI.",
};

export default function EveningSalonPage() {
  const fontClassName = [
    bodoniModa.variable,
    inter.variable,
    jetBrainsMono.variable,
  ].join(" ");

  return <EveningSalonExperience fontClassName={fontClassName} />;
}
