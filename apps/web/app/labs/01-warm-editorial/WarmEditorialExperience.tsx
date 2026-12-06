"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  SiteChat,
  type ExternalChatPrompt,
  type ResolvedChatReply,
} from "../../../components/SiteChat";
import type { ChatAction } from "../../../components/site-chat-replies";
import { ProjectMockup } from "./ProjectMockup";
import { SystemHubDiagram } from "./SystemHubDiagram";
import {
  AI_METHODOLOGY,
  CAPABILITIES,
  PROJECTS,
  type CapabilityId,
} from "./projects-data";
import styles from "./warm-editorial.module.css";

interface WarmEditorialExperienceProps {
  fontClassName: string;
}

const RECRUITER_PITCH_TEXT = `Hi there,

I'm Oscar Medina — a Senior Product & Experience Lead with 10+ years taking complex products from 0 to 1. I'm open to Principal or Lead roles where I can set direction and still build hands-on.

Two quick examples:
• Consolidated a 6-tool operations workflow into one daily app, cutting team review time in half across 120+ staff.
• Took an AI-assisted customer platform from rough sketch to live launch in 8 weeks with 14 early design partners.

Logistics: US-based (Remote or Hybrid) · Open to full-time or short advisory sprints · Resume ready on request.
Work: https://omedina-web.vercel.app

Have a role or project that fits? Open to a 15-minute intro call this week.
— Oscar`;

export function WarmEditorialExperience({
  fontClassName,
}: WarmEditorialExperienceProps) {
  const router = useRouter();
  const [selectedCapability, setSelectedCapability] =
    useState<CapabilityId | null>(null);
  const [isBriefOpen, setIsBriefOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);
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
    if (!isBriefOpen && !isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsBriefOpen(false);
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isBriefOpen, isMenuOpen]);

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

  const handleCopyPitch = async () => {
    try {
      await navigator.clipboard.writeText(RECRUITER_PITCH_TEXT);
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2000);
    } catch {
      setCopiedPitch(false);
    }
  };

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

      if (/\b(system|wiki|context|truth|ai|method|abstraction)\b/.test(input)) {
        return {
          text: "Oscar keeps one living record of truth at the center of his work. AI maintains the docs and handles the monotony, so every project starts with clean context and compounds.",
          action: {
            label: "Jump to The System",
            sectionId: "system",
          },
        };
      }

      if (/\b(brief|pitch|summary|recruiter|60|quick|overview)\b/.test(input)) {
        return {
          text: "Oscar builds products from 0 to 1: product direction, working prototypes, and practical AI systems. Open to full-time roles and short sprints.",
          action: {
            label: "Jump to Work",
            sectionId: "work",
          },
        };
      }

      if (/\b(skill|skills|capabilit|strength|good at|do)\b/.test(input)) {
        return {
          text: "Four things: Product direction, Prototyping, AI workflows, and 0 to 1 shipping. Tap any card to filter projects.",
          action: {
            label: "See What I Do",
            sectionId: "capabilities",
          },
        };
      }

      return null;
    },
    [],
  );

  const handleChatAction = useCallback(
    (action: ChatAction) => {
      if (action.projectId) {
        router.push(`/labs/01-warm-editorial/projects/${action.projectId}`);
        return;
      }
      if (action.sectionId) {
        const el = document.getElementById(action.sectionId);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [router],
  );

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
            <a href="#system" className={styles.navLink}>
              The system
            </a>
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
            <a href="#contact" className={styles.navLinkAccent}>
              Contact
            </a>
            <button
              type="button"
              className={styles.menuBtn}
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open projects and sections menu"
              aria-expanded={isMenuOpen}
            >
              <span className={styles.menuIcon} aria-hidden="true">
                <span />
                <span />
              </span>
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      <div className={styles.container}>
        <main id="top">
          {/* Editorial Hero */}
          <section className={styles.heroSplit}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                <span className={styles.statusDot} aria-hidden="true" />
                Open to full-time &amp; advisory
              </p>
              <h1 className={styles.heroTitle}>
                Here’s what{" "}
                <span className={styles.heroItalic}>I can do.</span>
              </h1>
              <p className={styles.heroLead}>
                Product direction, working prototypes, and practical AI systems.
              </p>

              <div className={styles.heroActions}>
                <a href="#work" className={styles.primaryBtn}>
                  See projects ({PROJECTS.length})
                </a>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setIsBriefOpen(true)}
                >
                  60-sec pitch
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
                PLATE 01 &middot; Placeholder photo (replace with Oscar’s)
              </figcaption>
            </figure>
          </section>

          {/* 01: The System (Abstraction Thesis + Hub & Spoke + AI Methodology) */}
          <section id="system" className={styles.section}>
            <div className={styles.systemIntro}>
              <p className={styles.sectionKicker}>
                <span className={styles.monoIndex}>01</span> &middot; The System
              </p>
              <h2 className={styles.systemThesis}>
                The history of computing has been one of abstraction.{" "}
                <span className={styles.heroItalic}>AI is the next level.</span>
              </h2>
              <p className={styles.systemSub}>
                It lets you zoom out and think in systems. Everything I build
                connects to one living record of truth, so AI handles the
                monotony and every project starts ahead.
              </p>
            </div>

            <SystemHubDiagram />

            <div className={styles.methodBlock}>
              <div className={styles.methodHeader}>
                <p className={styles.sectionKicker}>Methodology</p>
                <h3 className={styles.methodTitle}>How I work with AI</h3>
              </div>
              <div className={styles.methodGrid}>
                {AI_METHODOLOGY.map((rule) => (
                  <div key={rule.index} className={styles.methodCard}>
                    <span className={styles.monoIndex}>{rule.index}</span>
                    <h4 className={styles.methodCardTitle}>{rule.title}</h4>
                    <p className={styles.methodCardBody}>{rule.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 02: Flagship Projects */}
          <section id="work" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>02</span> &middot; Projects
                </p>
                <h2 className={styles.sectionTitle}>Selected work</h2>
              </div>

              {activeCapabilityObj ? (
                <div className={styles.filterBanner}>
                  <span>
                    Filtered: <strong>{activeCapabilityObj.title}</strong>
                  </span>
                  <button
                    type="button"
                    className={styles.filterClearBtn}
                    onClick={() => setSelectedCapability(null)}
                  >
                    All {PROJECTS.length}
                  </button>
                </div>
              ) : (
                <span className={styles.sectionNote}>
                  Each project has its own page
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
                          {project.index}
                        </span>
                        <span className={styles.spreadCategory}>
                          {project.category}
                        </span>
                        <span className={styles.monoYear}>{project.year}</span>
                      </div>

                      <h3 className={styles.spreadTitle}>{project.title}</h3>
                      <p className={styles.spreadSummary}>{project.summary}</p>

                      <div className={styles.spreadActions}>
                        <Link
                          href={`/labs/01-warm-editorial/projects/${project.id}`}
                          className={styles.primaryBtn}
                        >
                          Open project &rarr;
                        </Link>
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
                No flagship matches.{" "}
                <button
                  type="button"
                  className={styles.inlineLinkBtn}
                  onClick={() => setSelectedCapability(null)}
                >
                  Show all
                </button>
              </p>
            )}

            {/* 03: Archive Ledger */}
            <div className={styles.archiveBlock}>
              <div className={styles.archiveHeader}>
                <div>
                  <p className={styles.sectionKicker}>
                    <span className={styles.monoIndex}>03</span> &middot; More
                  </p>
                  <h3 className={styles.archiveTitle}>Archive</h3>
                </div>
              </div>

              {archiveProjects.length > 0 ? (
                <div className={styles.archiveList} role="list">
                  {archiveProjects.map((project) => (
                    <Link
                      key={project.id}
                      href={`/labs/01-warm-editorial/projects/${project.id}`}
                      role="listitem"
                      className={styles.archiveRow}
                    >
                      <span className={styles.monoIndex}>{project.index}</span>
                      <span className={styles.archiveRowTitle}>
                        {project.title}
                      </span>
                      <span className={styles.archiveCategory}>
                        {project.category}
                      </span>
                      <span className={styles.monoYear}>{project.year}</span>
                      <span className={styles.archiveArrow}>&rarr;</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className={styles.emptyFilter}>
                  No archive matches.{" "}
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

          {/* 04: What I Can Do */}
          <section id="capabilities" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>04</span> &middot; Skills
                </p>
                <h2 className={styles.sectionTitle}>What I do</h2>
              </div>
              <span className={styles.sectionNote}>
                Tap to filter projects
              </span>
            </div>

            <blockquote className={styles.sectionQuote}>
              “In a future where AI handles going deep, the humans who are best
              equipped to go wide—the generalists—will win.”
              <cite className={styles.sectionQuoteCite}>— Teddy Schoenfeld</cite>
            </blockquote>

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
                      <span className={styles.capCount}>{matchCount}</span>
                    </div>
                    <h3 className={styles.capTitle}>{cap.title}</h3>
                    <p className={styles.capSummary}>{cap.summary}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 05: Availability */}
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
                <h3 className={styles.laneTitle}>Senior / Lead Roles</h3>
                <p className={styles.laneText}>
                  Hands-on product direction, prototyping, and shipping.
                </p>
              </div>

              <div className={styles.laneCard}>
                <p className={styles.laneTag}>Advisory</p>
                <h3 className={styles.laneTitle}>Sprints &amp; Consulting</h3>
                <p className={styles.laneText}>
                  Short sprints for 0-to-1 builds, redesigns, or AI workflows.
                </p>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section id="contact" className={styles.section}>
            <div className={styles.contactBox}>
              <div>
                <h2 className={styles.contactTitle}>Let’s talk.</h2>
                <p className={styles.contactSub}>
                  Hiring or need help on a project? Send a quick email.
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
          </div>
        </footer>
      </div>

      {/* 60-Second Recruiter Sales Pitch Modal */}
      {isBriefOpen && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setIsBriefOpen(false)}
        >
          <section
            className={styles.briefModal}
            role="dialog"
            aria-modal="true"
            aria-label="60-Second Recruiter Pitch"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.briefHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>60-SEC PITCH</span>{" "}
                  &middot; Sample Copy
                </p>
                <h2 className={styles.briefTitle}>Why talk to Oscar</h2>
              </div>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => setIsBriefOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.pitchStack}>
              <div className={styles.pitchBlock}>
                <span className={styles.pitchLabel}>01 · Who</span>
                <p className={styles.pitchBody}>
                  <strong>Oscar Medina</strong> — Senior Product &amp;
                  Experience Lead with 10+ years taking complex products from 0
                  to 1. Looking for Principal or Lead roles where I can set
                  direction and still build hands-on.
                </p>
              </div>

              <div className={styles.pitchBlock}>
                <span className={styles.pitchLabel}>02 · Proof</span>
                <ul className={styles.pitchList}>
                  <li>
                    Consolidated a 6-tool operations workflow into one daily
                    app, cutting team review time in half across 120+ staff.
                  </li>
                  <li>
                    Took an AI-assisted customer platform from rough sketch to
                    live launch in 8 weeks with 14 early design partners.
                  </li>
                </ul>
              </div>

              <div className={styles.pitchBlock}>
                <span className={styles.pitchLabel}>03 · Logistics</span>
                <p className={styles.pitchBody}>
                  US-based (Remote or Hybrid) &middot; Open to Full-Time &amp;
                  short advisory sprints &middot; Resume ready on request.
                </p>
              </div>

              <div className={styles.pitchAskBox}>
                <span className={styles.pitchLabel}>04 · Next Step</span>
                <p className={styles.pitchBody}>
                  Have a role or project that fits? Let’s do a quick 15-minute
                  intro call this week.
                </p>
              </div>
            </div>

            <footer className={styles.briefFooter}>
              <a
                href="mailto:hello@example.com?subject=15-min%20intro%20call%20%E2%80%94%20Oscar%20Medina"
                className={styles.primaryBtn}
              >
                Book 15-min intro &rarr;
              </a>
              <button
                type="button"
                className={styles.inlineGuideBtn}
                onClick={handleCopyPitch}
              >
                {copiedPitch ? "Copied pitch ✓" : "Copy pitch to forward"}
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* Slide-Out Projects & Sections Menu Drawer */}
      {isMenuOpen && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setIsMenuOpen(false)}
        >
          <nav
            className={styles.menuDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="Projects and navigation"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.drawerHeader}>
              <span className={styles.monoIndex}>INDEX · {PROJECTS.length} PROJECTS</span>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => setIsMenuOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.menuDrawerBody}>
              <div className={styles.menuGroup}>
                <span className={styles.menuGroupLabel}>Sections</span>
                <a
                  href="#system"
                  className={styles.menuLink}
                  onClick={() => setIsMenuOpen(false)}
                >
                  01 · The System (Record of Truth)
                </a>
                <a
                  href="#work"
                  className={styles.menuLink}
                  onClick={() => setIsMenuOpen(false)}
                >
                  02 · Selected Work
                </a>
                <a
                  href="#capabilities"
                  className={styles.menuLink}
                  onClick={() => setIsMenuOpen(false)}
                >
                  04 · What I Do
                </a>
                <a
                  href="#working-together"
                  className={styles.menuLink}
                  onClick={() => setIsMenuOpen(false)}
                >
                  05 · Work With Me
                </a>
              </div>

              <div className={styles.menuGroup}>
                <span className={styles.menuGroupLabel}>All Project Pages</span>
                {PROJECTS.map((project) => (
                  <Link
                    key={project.id}
                    href={`/labs/01-warm-editorial/projects/${project.id}`}
                    className={styles.menuProjectLink}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span className={styles.monoIndex}>{project.index}</span>
                    <span className={styles.menuProjectTitle}>{project.title}</span>
                    <span className={styles.monoYear}>{project.year}</span>
                  </Link>
                ))}
              </div>
            </div>
          </nav>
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
