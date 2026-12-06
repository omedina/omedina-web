import type { Metadata } from "next";
import { Bodoni_Moda, Inter, JetBrains_Mono } from "next/font/google";
import { EveningSalonExperience } from "./EveningSalonExperience";

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-salon-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Evening Salon — Oscar Medina",
  description:
    "Warm candlelit salon portfolio and interactive 3D celestial orrery for Oscar Medina.",
};

export default function EveningSalonPage() {
  const fontClassName = `${bodoniModa.variable} ${inter.variable} ${jetbrainsMono.variable}`;
  return <EveningSalonExperience fontClassName={fontClassName} />;
}
