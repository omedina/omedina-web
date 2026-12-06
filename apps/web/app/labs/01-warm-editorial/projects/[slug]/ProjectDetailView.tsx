"use client";

import Link from "next/link";
import { useCallback } from "react";
import { SiteChat, type ResolvedChatReply } from "../../../../../components/SiteChat";
import { ProjectMockup } from "../../ProjectMockup";
import type { ProjectItem } from "../../projects-data";
import styles from "../../warm-editorial.module.css";

interface ProjectDetailViewProps {
  project: ProjectItem;
  prevProject: ProjectItem;
  nextProject: ProjectItem;
  totalCount: number;
  fontClassName: string;
}

export function ProjectDetailView({
  project,
  prevProject,
  nextProject,
  totalCount,
  fontClassName,
}: ProjectDetailViewProps) {
  const handleResolveReply = useCallback(
    (rawInput: string): ResolvedChatReply | null => {
      const input = rawInput.toLowerCase();
      if (/\b(this|project|role|did|own|result|outcome|hub|context|wiki|how)\b/.test(input)) {
        return {
          text: `${project.guideReply} Context flow: ${project.hubLoop.contextIn}`,
        };
      }
      return null;
    },
    [project],
  );

  return (
    <div className={`${styles.canvas} ${fontClassName}`}>
      {/* Subtle lab ribbon */}
      <div className={styles.labBar}>
        <div className={styles.labBarInner}>
          <Link href="/labs/01-warm-editorial" className={styles.labBack}>
            &larr; Back to Oscar Medina
          </Link>
          <span>
            Case {project.index} of 0{totalCount} &middot; {project.category}
          </span>
        </div>
      </div>

      {/* Compact editorial header */}
      <header className={styles.headerWrap}>
        <div className={styles.nav}>
          <Link href="/labs/01-warm-editorial" className={styles.wordmark}>
            Oscar Medina
          </Link>
          <div className={styles.navRight}>
            <Link
              href="/labs/01-warm-editorial#work"
              className={styles.navLink}
            >
              All projects
            </Link>
            <Link
              href="/labs/01-warm-editorial#contact"
              className={styles.navLinkAccent}
            >
              Contact
            </Link>
          </div>
        </div>
      </header>

      <div className={styles.detailContainer}>
        <main>
          {/* Project Header */}
          <section className={styles.detailHero}>
            <div className={styles.spreadMetaRow}>
              <span className={styles.monoIndex}>CASE {project.index}</span>
              <span className={styles.spreadCategory}>{project.category}</span>
              <span className={styles.monoYear}>{project.year}</span>
            </div>

            <h1 className={styles.detailTitle}>{project.title}</h1>
            <p className={styles.detailSummary}>{project.summary}</p>

            <div className={styles.detailMetaStrip}>
              <div>
                <span className={styles.detailMetaLabel}>Role</span>
                <p className={styles.detailMetaValue}>{project.role}</p>
              </div>
              <div>
                <span className={styles.detailMetaLabel}>Status</span>
                <p className={styles.detailMetaValue}>{project.placeholderNote}</p>
              </div>
            </div>
          </section>

          {/* Interactive Mockup / Media Plate */}
          <section className={styles.detailMediaSection}>
            <ProjectMockup kind={project.mockupKind} projectTitle={project.title} />
          </section>

          {/* Before -> After Contrast */}
          <section className={styles.detailSection}>
            <p className={styles.sectionKicker}>
              <span className={styles.monoIndex}>01</span> &middot; Contrast
            </p>
            <h2 className={styles.detailSectionTitle}>Before &amp; after</h2>
            <div className={styles.contrastGrid}>
              <div className={styles.contrastCard}>
                <span className={styles.contrastTag}>Before</span>
                <p className={styles.contrastText}>{project.caseStudy.before}</p>
              </div>
              <div className={`${styles.contrastCard} ${styles.contrastCardAfter}`}>
                <span className={styles.contrastTagAccent}>After</span>
                <p className={styles.contrastText}>{project.caseStudy.after}</p>
              </div>
            </div>
          </section>

          {/* Connection to the Living Record of Truth */}
          <section className={styles.detailSection}>
            <p className={styles.sectionKicker}>
              <span className={styles.monoIndex}>02</span> &middot; Connected to
              the Center
            </p>
            <h2 className={styles.detailSectionTitle}>
              How this tied to the record of truth
            </h2>
            <div className={styles.hubLoopList}>
              <div className={styles.hubLoopRow}>
                <span className={styles.hubLoopLabel}>
                  Context from center &rarr;
                </span>
                <p className={styles.hubLoopText}>{project.hubLoop.contextIn}</p>
              </div>
              <div className={styles.hubLoopRow}>
                <span className={styles.hubLoopLabel}>
                  &larr; Learnings back
                </span>
                <p className={styles.hubLoopText}>
                  {project.hubLoop.learningsBack}
                </p>
              </div>
            </div>
          </section>

          {/* What I Owned + Result */}
          <section className={styles.detailSection}>
            <div className={styles.detailSplit}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>03</span> &middot; Scope
                </p>
                <h2 className={styles.detailSectionTitle}>What I did</h2>
                <ul className={styles.drawerList}>
                  {project.caseStudy.owned.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.drawerOutcomeBox}>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>04</span> &middot; Result
                </p>
                <h2 className={styles.detailSectionTitle}>Outcome</h2>
                <p className={styles.drawerText}>{project.caseStudy.outcome}</p>
              </div>
            </div>
          </section>

          {/* Prev / Next Project Navigation */}
          <nav className={styles.detailPager} aria-label="Project navigation">
            <Link
              href={`/labs/01-warm-editorial/projects/${prevProject.id}`}
              className={styles.pagerLink}
            >
              <span className={styles.pagerDir}>&larr; Previous</span>
              <span className={styles.pagerTitle}>
                {prevProject.index} · {prevProject.title}
              </span>
            </Link>
            <Link
              href={`/labs/01-warm-editorial/projects/${nextProject.id}`}
              className={`${styles.pagerLink} ${styles.pagerLinkRight}`}
            >
              <span className={styles.pagerDir}>Next &rarr;</span>
              <span className={styles.pagerTitle}>
                {nextProject.index} · {nextProject.title}
              </span>
            </Link>
          </nav>
        </main>
      </div>

      {/* Page-aware SiteChat pre-tuned to this project */}
      <SiteChat
        title={`Ask about ${project.shortLabel}`}
        launcherLabel={`Ask about ${project.shortLabel}`}
        greeting={`Hi. You’re looking at "${project.title}". Ask me what Oscar owned, how it connected to his living record of truth, or what shipped.`}
        prompts={[
          {
            label: "What Oscar owned",
            question: `What did Oscar own on ${project.title}?`,
          },
          {
            label: "How AI helped",
            question: `How did the central record of truth help on ${project.title}?`,
          },
          {
            label: "Full-time fit",
            question: "What kind of full-time role is Oscar looking for?",
          },
        ]}
        onResolveReply={handleResolveReply}
      />
    </div>
  );
}
