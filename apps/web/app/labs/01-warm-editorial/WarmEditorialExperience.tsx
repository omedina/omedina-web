"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  SiteChat,
  type ExternalChatPrompt,
  type ResolvedChatReply,
} from "../../../components/SiteChat";
import type { ChatAction } from "../../../components/site-chat-replies";
import { ProjectMockup } from "./ProjectMockup";
import {
  CAPABILITIES,
  PROJECTS,
  type CapabilityId,
  type ProjectItem,
} from "./projects-data";
import styles from "./warm-editorial.module.css";

interface WarmEditorialExperienceProps {
  fontClassName: string;
}

export function WarmEditorialExperience({
  fontClassName,
}: WarmEditorialExperienceProps) {
  const [selectedCapability, setSelectedCapability] =
    useState<CapabilityId | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isBriefOpen, setIsBriefOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [externalPrompt, setExternalPrompt] =
    useState<ExternalChatPrompt | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / scrollable)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!activeProjectId && !isBriefOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveProjectId(null);
        setIsBriefOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProjectId, isBriefOpen]);

  const filteredProjects = useMemo(() => {
    if (!selectedCapability) return PROJECTS;
    return PROJECTS.filter((p) => p.capabilities.includes(selectedCapability));
  }, [selectedCapability]);

  const flagshipProjects = useMemo(
    () => filteredProjects.filter((p) => p.tier === "flagship"),
    [filteredProjects],
  );

  const archiveProjects = useMemo(
    () => filteredProjects.filter((p) => p.tier === "archive"),
    [filteredProjects],
  );

  const activeProject: ProjectItem | null = useMemo(
    () => PROJECTS.find((p) => p.id === activeProjectId) ?? null,
    [activeProjectId],
  );

  const activeProjectIndex = useMemo(
    () => PROJECTS.findIndex((p) => p.id === activeProjectId),
    [activeProjectId],
  );

  const activeCapabilityObj = useMemo(
    () => CAPABILITIES.find((c) => c.id === selectedCapability) ?? null,
    [selectedCapability],
  );

  const askGuide = useCallback((prompt: string, contextLabel?: string) => {
    setExternalPrompt({
      id: Date.now() + Math.floor(Math.random() * 1000),
      prompt,
      ...(contextLabel ? { contextLabel } : {}),
    });
  }, []);

  const handleResolveReply = useCallback(
    (rawInput: string): ResolvedChatReply | null => {
      const input = rawInput.toLowerCase();

      for (const project of PROJECTS) {
        const titleWords = project.title
          .toLowerCase()
          .split(/\s+/)
          .filter((w) => w.length > 4);
        const matchedTitle = titleWords.some((w) => input.includes(w));
        if (
          input.includes(project.id) ||
          input.includes(project.guidePrompt.toLowerCase().slice(0, 24)) ||
          matchedTitle
        ) {
          return {
            text: project.guideReply,
            action: {
              label: `Open Case ${project.index}`,
              projectId: project.id,
            },
          };
        }
      }

      if (/\b(brief|summary|recruiter|60|quick|overview)\b/.test(input)) {
        return {
          text: "Oscar helps teams figure out what to build, prototype it fast, and ship it cleanly. Open to full-time senior roles and short advisory sprints.",
          action: {
            label: "Jump to Flagship Work",
            sectionId: "work",
          },
        };
      }

      if (/\b(skill|skills|capabilit|strength|good at)\b/.test(input)) {
        return {
          text: "Four core areas: Product direction, Prototyping, AI workflows, and 0 to 1 shipping. Tap any card on the page to filter matching projects.",
          action: {
            label: "See What I Do",
            sectionId: "capabilities",
          },
        };
      }

      if (/\b(consult|advis|client|sprint|rate|scope)\b/.test(input)) {
        return {
          text: "Oscar takes on short sprints or ongoing advisory around product direction, workflow cleanup, and practical AI tooling.",
          action: {
            label: "See Work With Me",
            sectionId: "working-together",
          },
        };
      }

      return null;
    },
    [],
  );

  const handleChatAction = useCallback((action: ChatAction) => {
    if (action.projectId) {
      setActiveProjectId(action.projectId);
      return;
    }
    if (action.sectionId) {
      const el = document.getElementById(action.sectionId);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const stepProject = (delta: number) => {
    if (activeProjectIndex < 0) return;
    const nextIdx =
      (activeProjectIndex + delta + PROJECTS.length) % PROJECTS.length;
    setActiveProjectId(PROJECTS[nextIdx]?.id ?? null);
  };

  return (
    <div className={`${styles.canvas} ${fontClassName}`}>
      {/* Hairline scroll progress */}
      <div className={styles.progressTrack} aria-hidden="true">
        <div
          className={styles.progressFill}
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Subtle lab switcher */}
      <div className={styles.labBar}>
        <div className={styles.labBarInner}>
          <Link href="/labs" className={styles.labBack}>
            &larr; All Labs
          </Link>
          <span>01 / 10 &middot; Warm Editorial</span>
        </div>
      </div>

      {/* Compact editorial header */}
      <header className={styles.headerWrap}>
        <div className={styles.nav}>
          <a href="#top" className={styles.wordmark}>
            Oscar Medina
          </a>

          <nav className={styles.navDesktopLinks} aria-label="Primary">
            <a href="#work" className={styles.navLink}>
              Work
            </a>
            <a href="#capabilities" className={styles.navLink}>
              What I do
            </a>
            <a href="#working-together" className={styles.navLink}>
              Availability
            </a>
          </nav>

          <div className={styles.navRight}>
            <button
              type="button"
              className={styles.navBriefBtn}
              onClick={() => setIsBriefOpen(true)}
            >
              60-Sec Brief
            </button>
            <a href="#contact" className={styles.navLinkAccent}>
              Get in touch
            </a>
          </div>
        </div>
      </header>

      <div className={styles.container}>
        <main id="top">
          {/* Editorial Hero (Centered on mobile, Magazine Split on desktop) */}
          <section className={styles.heroSplit}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                <span className={styles.statusDot} aria-hidden="true" />
                Open to senior roles &amp; advisory
              </p>
              <h1 className={styles.heroTitle}>
                Complex products,{" "}
                <span className={styles.heroItalic}>made simple.</span>
              </h1>
              <p className={styles.heroLead}>
                I’m Oscar Medina. I help teams decide what to build, prototype
                it fast, and ship it cleanly.
              </p>

              <div className={styles.heroActions}>
                <a href="#work" className={styles.primaryBtn}>
                  Explore {PROJECTS.length} projects
                </a>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setIsBriefOpen(true)}
                >
                  60-second brief
                </button>
              </div>
            </div>

            <figure className={styles.portraitFigure}>
              <div className={styles.portraitMat}>
                <div className={styles.portraitImageWrap}>
                  <Image
                    src="/images/placeholder-portrait.jpg"
                    alt="Placeholder editorial portrait for Oscar Medina"
                    fill
                    priority
                    sizes="(max-width: 900px) 100vw, 440px"
                    className={styles.portraitImage}
                  />
                </div>
              </div>
              <figcaption className={styles.portraitCaption}>
                PLATE 01 &middot; Placeholder portrait (replace with Oscar’s
                photo)
              </figcaption>
            </figure>
          </section>

          {/* Tier 1: Flagship Case Studies (Put work right up front!) */}
          <section id="work" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>01</span> &middot; Flagship
                  Case Studies
                </p>
                <h2 className={styles.sectionTitle}>Selected work</h2>
              </div>

              {activeCapabilityObj ? (
                <div className={styles.filterBanner}>
                  <span>
                    Showing <strong>{activeCapabilityObj.title}</strong>
                  </span>
                  <button
                    type="button"
                    className={styles.filterClearBtn}
                    onClick={() => setSelectedCapability(null)}
                  >
                    Show all {PROJECTS.length}
                  </button>
                </div>
              ) : (
                <span className={styles.sectionNote}>
                  {PROJECTS.length} mockups ready to fill in
                </span>
              )}
            </div>

            {flagshipProjects.length > 0 ? (
              <div className={styles.spreadList}>
                {flagshipProjects.map((project, idx) => (
                  <article
                    key={project.id}
                    className={`${styles.spreadCard} ${idx % 2 === 1 ? styles.spreadCardReverse : ""}`}
                  >
                    <div className={styles.spreadMedia}>
                      <ProjectMockup
                        kind={project.mockupKind}
                        projectTitle={project.title}
                      />
                    </div>

                    <div className={styles.spreadContent}>
                      <div className={styles.spreadMetaRow}>
                        <span className={styles.monoIndex}>
                          CASE {project.index}
                        </span>
                        <span className={styles.spreadCategory}>
                          {project.category}
                        </span>
                        <span className={styles.monoYear}>{project.year}</span>
                      </div>

                      <h3 className={styles.spreadTitle}>{project.title}</h3>
                      <p className={styles.spreadSummary}>{project.summary}</p>
                      <p className={styles.spreadOutcome}>
                        {project.outcomeHeadline}
                      </p>

                      <div className={styles.spreadActions}>
                        <button
                          type="button"
                          className={styles.primaryBtn}
                          onClick={() => setActiveProjectId(project.id)}
                        >
                          Read case &rarr;
                        </button>
                        <button
                          type="button"
                          className={styles.inlineGuideBtn}
                          onClick={() =>
                            askGuide(project.guidePrompt, project.title)
                          }
                        >
                          Ask guide
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className={styles.emptyFilter}>
                No flagship projects match that filter.{" "}
                <button
                  type="button"
                  className={styles.inlineLinkBtn}
                  onClick={() => setSelectedCapability(null)}
                >
                  Show all projects
                </button>
              </p>
            )}

            {/* Tier 2: Scalable Archive Ledger */}
            <div className={styles.archiveBlock}>
              <div className={styles.archiveHeader}>
                <div>
                  <p className={styles.sectionKicker}>
                    <span className={styles.monoIndex}>02</span> &middot; More
                    Work
                  </p>
                  <h3 className={styles.archiveTitle}>Project archive</h3>
                </div>
                <p className={styles.archiveSub}>
                  Tap any row to open the full notes. Built to hold as many
                  projects as you want to add.
                </p>
              </div>

              {archiveProjects.length > 0 ? (
                <div className={styles.archiveList} role="list">
                  {archiveProjects.map((project) => (
                    <button
                      key={project.id}
                      type="button"
                      role="listitem"
                      className={styles.archiveRow}
                      onClick={() => setActiveProjectId(project.id)}
                    >
                      <span className={styles.monoIndex}>{project.index}</span>
                      <div className={styles.archiveMain}>
                        <span className={styles.archiveRowTitle}>
                          {project.title}
                        </span>
                        <span className={styles.archiveRowSummary}>
                          {project.summary}
                        </span>
                      </div>
                      <span className={styles.archiveCategory}>
                        {project.category}
                      </span>
                      <span className={styles.monoYear}>{project.year}</span>
                      <span className={styles.archiveArrow}>Open &rarr;</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className={styles.emptyFilter}>
                  No archive projects match that filter.{" "}
                  <button
                    type="button"
                    className={styles.inlineLinkBtn}
                    onClick={() => setSelectedCapability(null)}
                  >
                    Reset
                  </button>
                </p>
              )}
            </div>
          </section>

          {/* Capabilities (Filter Projects) */}
          <section id="capabilities" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>03</span> &middot; What I
                  Do
                </p>
                <h2 className={styles.sectionTitle}>Where I help most</h2>
              </div>
              <p className={styles.sectionSubnote}>
                Tap a card to filter the projects above.
              </p>
            </div>

            <div className={styles.capGrid}>
              {CAPABILITIES.map((cap) => {
                const isActive = selectedCapability === cap.id;
                const matchCount = PROJECTS.filter((p) =>
                  p.capabilities.includes(cap.id),
                ).length;

                return (
                  <button
                    key={cap.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`${styles.capCard} ${isActive ? styles.capCardActive : ""}`}
                    onClick={() => {
                      const next = isActive ? null : cap.id;
                      setSelectedCapability(next);
                      if (next) {
                        document
                          .getElementById("work")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                  >
                    <div className={styles.capTop}>
                      <span className={styles.monoIndex}>{cap.index}</span>
                      <span className={styles.capCount}>
                        {matchCount} {matchCount === 1 ? "project" : "projects"}
                      </span>
                    </div>
                    <h3 className={styles.capTitle}>{cap.title}</h3>
                    <p className={styles.capSummary}>{cap.summary}</p>
                    <span className={styles.capEvidence}>
                      {cap.evidenceNote}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* How I Work */}
          <section id="about" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>04</span> &middot; How I
                  Work
                </p>
                <h2 className={styles.sectionTitle}>Keep it simple</h2>
              </div>
            </div>

            <div className={styles.aboutGrid}>
              <p className={styles.pullQuote}>
                “If it feels easy to use, someone worked hard to remove the
                friction.”
              </p>

              <div>
                <p className={styles.bodyCopy}>
                  Most projects slow down because too much gets added at once. I
                  prefer starting small, cutting what doesn’t matter, and
                  putting working software in front of real people early.
                </p>
                <p className={styles.bodyCopy}>
                  Full-time or advisory, the goal is the same: clear decisions,
                  clean work, no drama.
                </p>

                <div className={styles.principles}>
                  <div>
                    <h3 className={styles.principleTitle}>Cut the noise</h3>
                    <p className={styles.principleDesc}>
                      Plain words and fewer moving parts win.
                    </p>
                  </div>
                  <div>
                    <h3 className={styles.principleTitle}>Build early</h3>
                    <p className={styles.principleDesc}>
                      A working prototype beats ten meetings.
                    </p>
                  </div>
                  <div>
                    <h3 className={styles.principleTitle}>Finish cleanly</h3>
                    <p className={styles.principleDesc}>
                      Ideas only count once they’re shipped.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Work With Me */}
          <section id="working-together" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>05</span> &middot;
                  Availability
                </p>
                <h2 className={styles.sectionTitle}>Work with me</h2>
              </div>
            </div>

            <div className={styles.lanesGrid}>
              <div className={styles.laneCard}>
                <p className={styles.laneTag}>Full-time</p>
                <h3 className={styles.laneTitle}>Senior &amp; Lead Roles</h3>
                <p className={styles.laneText}>
                  Looking for my next full-time team that cares about good work
                  and skips the politics.
                </p>
                <ul className={styles.laneList}>
                  <li>Hands-on product direction &amp; prototyping</li>
                  <li>Calm execution across product, design, and engineering</li>
                  <li>Resume and full walkthroughs on request</li>
                </ul>
              </div>

              <div className={styles.laneCard}>
                <p className={styles.laneTag}>Advisory</p>
                <h3 className={styles.laneTitle}>Sprints &amp; Consulting</h3>
                <p className={styles.laneText}>
                  Short sprints or ongoing advice when you need a second pair of
                  eyes on product, design, or AI.
                </p>
                <ul className={styles.laneList}>
                  <li>0 to 1 product scoping and prototypes</li>
                  <li>Workflow cleanup and roadmap resets</li>
                  <li>Flexible scope, no long retainers required</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section id="contact" className={styles.section}>
            <div className={styles.contactBox}>
              <div>
                <h2 className={styles.contactTitle}>Say hello.</h2>
                <p className={styles.contactSub}>
                  Hiring, need a hand on a project, or just want to compare
                  notes? Send a quick email.
                </p>
              </div>
              <a href="mailto:hello@example.com" className={styles.contactBtn}>
                Email Oscar &rarr;
              </a>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <span>&copy; {new Date().getFullYear()} Oscar Medina</span>
          <div className={styles.footerLinks}>
            <a href="#contact" className={styles.footerLink}>
              Email
            </a>
            <a href="#contact" className={styles.footerLink}>
              LinkedIn
            </a>
            <button
              type="button"
              className={styles.footerLinkBtn}
              onClick={() => setIsBriefOpen(true)}
            >
              60-Sec Brief
            </button>
          </div>
        </footer>
      </div>

      {/* Slide-Over Case Study Reader Drawer */}
      {activeProject && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setActiveProjectId(null)}
        >
          <aside
            className={styles.drawerPanel}
            role="dialog"
            aria-modal="true"
            aria-label={activeProject.title}
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.drawerHeader}>
              <div className={styles.drawerHeaderLeft}>
                <span className={styles.monoIndex}>
                  CASE {activeProject.index} / 0{PROJECTS.length}
                </span>
                <span className={styles.drawerCat}>
                  {activeProject.category} &middot; {activeProject.year}
                </span>
              </div>
              <div className={styles.drawerHeaderActions}>
                <button
                  type="button"
                  className={styles.drawerNavBtn}
                  onClick={() => stepProject(-1)}
                  aria-label="Previous project"
                >
                  &larr; Prev
                </button>
                <button
                  type="button"
                  className={styles.drawerNavBtn}
                  onClick={() => stepProject(1)}
                  aria-label="Next project"
                >
                  Next &rarr;
                </button>
                <button
                  type="button"
                  className={styles.drawerCloseBtn}
                  onClick={() => setActiveProjectId(null)}
                >
                  Close
                </button>
              </div>
            </header>

            <div className={styles.drawerBody}>
              <p className={styles.drawerPlaceholderNotice}>
                {activeProject.placeholderNote}
              </p>
              <h2 className={styles.drawerTitle}>{activeProject.title}</h2>
              <p className={styles.drawerRole}>{activeProject.role}</p>

              <div className={styles.drawerMockupWrap}>
                <ProjectMockup
                  kind={activeProject.mockupKind}
                  projectTitle={activeProject.title}
                />
              </div>

              <div className={styles.drawerSection}>
                <h3 className={styles.drawerHeading}>Context</h3>
                <p className={styles.drawerText}>
                  {activeProject.caseStudy.context}
                </p>
              </div>

              <div className={styles.drawerSection}>
                <h3 className={styles.drawerHeading}>What I owned</h3>
                <ul className={styles.drawerList}>
                  {activeProject.caseStudy.owned.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.drawerSection}>
                <h3 className={styles.drawerHeading}>Key calls</h3>
                <ul className={styles.drawerList}>
                  {activeProject.caseStudy.decisions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.drawerOutcomeBox}>
                <h3 className={styles.drawerHeading}>Result</h3>
                <p className={styles.drawerText}>
                  {activeProject.caseStudy.outcome}
                </p>
              </div>

              <div className={styles.drawerFooterCta}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => {
                    const projectToAsk = activeProject;
                    setActiveProjectId(null);
                    askGuide(projectToAsk.guidePrompt, projectToAsk.title);
                  }}
                >
                  Ask the guide about this &rarr;
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* 60-Second Brief Modal */}
      {isBriefOpen && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setIsBriefOpen(false)}
        >
          <section
            className={styles.briefModal}
            role="dialog"
            aria-modal="true"
            aria-label="60-Second Brief"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.briefHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>BRIEF</span> &middot; Quick
                  Read
                </p>
                <h2 className={styles.briefTitle}>Oscar in 60 seconds</h2>
              </div>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => setIsBriefOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.briefGrid}>
              <div className={styles.briefCell}>
                <h3 className={styles.briefCellTitle}>Full-time fit</h3>
                <p className={styles.briefCellText}>
                  Senior or lead product roles where hands-on building and clear
                  thinking matter.
                </p>
              </div>
              <div className={styles.briefCell}>
                <h3 className={styles.briefCellTitle}>Advisory</h3>
                <p className={styles.briefCellText}>
                  Short sprints on product direction, workflow cleanup, and
                  practical AI tooling.
                </p>
              </div>
              <div className={styles.briefCell}>
                <h3 className={styles.briefCellTitle}>Strengths</h3>
                <p className={styles.briefCellText}>
                  Cutting scope noise, prototyping early, and shipping work that
                  feels simple.
                </p>
              </div>
              <div className={styles.briefCell}>
                <h3 className={styles.briefCellTitle}>Next step</h3>
                <p className={styles.briefCellText}>
                  Check the mockups on the page or send a short email for the
                  full resume.
                </p>
              </div>
            </div>

            <footer className={styles.briefFooter}>
              <a
                href="#contact"
                className={styles.primaryBtn}
                onClick={() => setIsBriefOpen(false)}
              >
                Email Oscar &rarr;
              </a>
              <button
                type="button"
                className={styles.inlineGuideBtn}
                onClick={() => {
                  setIsBriefOpen(false);
                  askGuide(
                    "What kind of full-time role is Oscar looking for?",
                    "60-Second Brief",
                  );
                }}
              >
                Ask the guide
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* Page-Aware Hideable SiteChat */}
      <SiteChat
        externalPrompt={externalPrompt}
        onResolveReply={handleResolveReply}
        onChatAction={handleChatAction}
      />
    </div>
  );
}
