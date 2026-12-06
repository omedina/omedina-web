import type { Metadata } from "next";
import { IBM_Plex_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { QuietStudioExperience } from "./QuietStudioExperience";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-studio-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-studio-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Quiet Studio — Oscar Medina",
  description:
    "Option 02 · Quiet Studio: Gallery minimalism with Swiss warmth, floating dark-emerald Record of Truth dock, and effortless recruiter scan.",
};

export default function QuietStudioPage() {
  const fontClassName = [plusJakartaSans.variable, ibmPlexMono.variable].join(
    " ",
  );

  return <QuietStudioExperience fontClassName={fontClassName} />;
}
