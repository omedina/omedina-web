import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Newsreader } from "next/font/google";
import { StudioNotebookExperience } from "./StudioNotebookExperience";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-notebook-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-notebook-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-notebook-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Studio Notebook — Oscar Medina",
  description:
    "Option 09 of 10: A tactile editorial studio notebook with margin annotations, a 3D graphite & pine-ink WebGL constellation, and a Record of Truth AI guide.",
};

export default function StudioNotebookPage() {
  const fontClassName = [
    newsreader.variable,
    dmSans.variable,
    jetbrainsMono.variable,
  ].join(" ");

  return <StudioNotebookExperience fontClassName={fontClassName} />;
}
