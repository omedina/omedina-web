import type { Metadata } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { notFound } from "next/navigation";
import { PROJECTS, getProjectById } from "../../projects-data";
import { ProjectDetailView } from "./ProjectDetailView";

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

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ slug: project.id }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectById(slug);
  if (!project) {
    return { title: "Project Not Found — Oscar Medina" };
  }
  return {
    title: `${project.index} · ${project.title} — Oscar Medina`,
    description: project.summary,
  };
}

export default async function WarmEditorialProjectPage({
  params,
}: ProjectPageProps) {
  const { slug } = await params;
  const currentIdx = PROJECTS.findIndex((p) => p.id === slug);
  if (currentIdx < 0) {
    notFound();
  }

  const project = PROJECTS[currentIdx]!;
  const prevProject =
    PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length]!;
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length]!;

  const fontClassName = [
    instrumentSerif.variable,
    plusJakartaSans.variable,
    jetbrainsMono.variable,
  ].join(" ");

  return (
    <ProjectDetailView
      project={project}
      prevProject={prevProject}
      nextProject={nextProject}
      totalCount={PROJECTS.length}
      fontClassName={fontClassName}
    />
  );
}
