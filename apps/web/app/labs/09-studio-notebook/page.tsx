import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Newsreader } from "next/font/google";
import { StudioNotebookExperience } from "./StudioNotebookExperience";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-notebook-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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
    "Working notes from 10 years of shipping — a Dieter Rams × Muji digital fieldbook and living Record of Truth.",
};

export default function StudioNotebookPage() {
  return (
    <StudioNotebookExperience
      fontClassName={`${newsreader.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    />
  );
}
