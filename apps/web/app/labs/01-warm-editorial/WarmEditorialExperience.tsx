"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  SiteChat,
  type ExternalChatPrompt,
  type ResolvedChatReply,
} from "../../../components/SiteChat";
import type { ChatAction } from "../../../components/site-chat-replies";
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

const CAREER_TIMELINE = [
  {
    period: "Now",
    role: "Product Lead & Independent Advisor",
    detail:
      "Helping teams simplify messy products, prototype fast, and build practical AI workflows.",
  },
  {
    period: "Previously",
    role: "Principal Product & Experience Lead (Sample)",
    detail:
      "Led 0-to-1 launches and unified multi-tool internal platforms across product and engineering.",
  },
  {
    period: "Earlier",
    role: "Senior Product Builder (Sample)",
    detail:
      "Wore multiple hats across strategy, UX, and hands-on shipping on small, high-output teams.",
  },
];

export function WarmEditorialExperience({
  fontClassName,
}: WarmEditorialExperienceProps) {
  const router = useRouter();
  const [selectedCapability, setSelectedCapability] =
    useState<CapabilityId | null>(null);
  const [isBriefOpen, setIsBriefOpen] = useState(false);
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [externalPrompt] = useState<ExternalChatPrompt | null>(null);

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
    if (!isBriefOpen && !isProjectsOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsBriefOpen(false);
        setIsProjectsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isBriefOpen, isProjectsOpen]);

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

      if (/\b(bio|about|who|background|experience|history)\b/.test(input)) {
        return {
          text: "Oscar is a hands-on product generalist who moves easily between strategy, prototyping, and practical AI systems. See his short bio and career snapshot on the page.",
          action: {
            label: "Jump to About",
            sectionId: "about",
          },
        };
      }

      if (/\b(looking|role|roles|hire|hiring|advisory|sprint)\b/.test(input)) {
        return {
          text: "Oscar is open to Senior/Lead full-time roles on high-trust teams, plus short advisory sprints for 0-to-1 builds, redesigns, or AI workflows.",
          action: {
            label: "See What I’m Looking For",
            sectionId: "looking-for",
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
            <a href="#about" className={styles.navLink}>
              About
            </a>
            <a href="#capabilities" className={styles.navLink}>
              What I do
            </a>
            <a href="#looking-for" className={styles.navLink}>
              Looking for
            </a>
          </nav>

          <div className={styles.navRight}>
            <a href="#contact" className={styles.navLinkAccent}>
              Contact
            </a>
            <button
              type="button"
              className={styles.menuBtn}
              onClick={() => setIsProjectsOpen(true)}
              aria-label="Open projects list"
              aria-expanded={isProjectsOpen}
            >
              <span>Projects</span>
              <span className={styles.monoIndex}>{PROJECTS.length}</span>
            </button>
          </div>
        </div>
      </header>

      <div className={styles.container}>
        <main id="top">
          {/* Beat 1: Editorial Hero */}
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
                <a href="#system" className={styles.primaryBtn}>
                  See the system &darr;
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

          {/* Beat 2: The System (Centerpiece — Abstraction Thesis + 3-Ring Diagram + Epstein Quote + 4 AI Rules) */}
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
                It lets you zoom out and think in systems. Every project below
                connects to one living record of truth—so AI handles the
                monotony and every build starts ahead.
              </p>
            </div>

            <SystemHubDiagram
              highlightedCapability={selectedCapability}
              onClearCapability={() => setSelectedCapability(null)}
            />

            <div className={styles.methodBlock}>
              <div className={styles.methodHeader}>
                <p className={styles.sectionKicker}>Methodology</p>
                <h3 className={styles.methodTitle}>How I work with AI</h3>
              </div>

              <blockquote className={styles.sectionQuote}>
                “AI systems are like savants. They need stable structures and
                narrow worlds.”
                <cite className={styles.sectionQuoteCite}>
                  — David Epstein, Range
                </cite>
              </blockquote>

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

          {/* Beat 3: Bio & Career Snapshot */}
          <section id="about" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>02</span> &middot; About
                </p>
                <h2 className={styles.sectionTitle}>A bit about me</h2>
              </div>
              <span className={styles.sectionNote}>
                Sample bio — swap with your real story
              </span>
            </div>

            <div className={styles.bioGrid}>
              <div className={styles.bioCopy}>
                <p className={styles.bioLead}>
                  I’m Oscar Medina. I’ve spent the last decade helping teams
                  turn messy, open-ended problems into simple software people
                  actually like using.
                </p>
                <p className={styles.bioBody}>
                  I like working close to the product—talking to users,
                  prototyping early, and building clean systems that make hard
                  work feel easy. Most of my best work happens in the space
                  between product direction, design, and engineering.
                </p>
                <p className={styles.bioBody}>
                  Outside of work, you’ll usually find me tinkering with new
                  tools, spending time with family, or over-optimizing a good
                  cup of coffee.
                </p>
              </div>

              <div className={styles.timelineList} aria-label="Career snapshot">
                {CAREER_TIMELINE.map((item) => (
                  <div key={item.period} className={styles.timelineRow}>
                    <span className={styles.timelinePeriod}>{item.period}</span>
                    <div>
                      <h3 className={styles.timelineRole}>{item.role}</h3>
                      <p className={styles.timelineDetail}>{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Beat 4: What I Do (Generalist Quote + 4 Capabilities wired to the Diagram) */}
          <section id="capabilities" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>03</span> &middot; Skills
                </p>
                <h2 className={styles.sectionTitle}>What I do</h2>
              </div>
              <span className={styles.sectionNote}>
                Tap to highlight spokes on the diagram
              </span>
            </div>

            <blockquote className={styles.sectionQuote}>
              “In a future where AI handles going deep, the humans who are best
              equipped to go wide—the generalists—will win.”
              <cite className={styles.sectionQuoteCite}>
                — Teddy Schoenfeld
              </cite>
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
                          .getElementById("system")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                  >
                    <div className={styles.capTop}>
                      <span className={styles.monoIndex}>{cap.index}</span>
                      <span className={styles.capCount}>
                        {matchCount} spokes
                      </span>
                    </div>
                    <h3 className={styles.capTitle}>{cap.title}</h3>
                    <p className={styles.capSummary}>{cap.summary}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Beat 5: What I'm Looking For & Contact */}
          <section id="looking-for" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>04</span> &middot; Next
                  Chapter
                </p>
                <h2 className={styles.sectionTitle}>What I’m looking for</h2>
              </div>
            </div>

            <div className={styles.lanesGrid}>
              <div className={styles.laneCard}>
                <p className={styles.laneTag}>Full-time</p>
                <h3 className={styles.laneTitle}>Senior / Lead Roles</h3>
                <p className={styles.laneText}>
                  Small, high-trust teams where I can set product direction,
                  prototype hands-on, and ship without layers of politics.
                </p>
              </div>

              <div className={styles.laneCard}>
                <p className={styles.laneTag}>Advisory</p>
                <h3 className={styles.laneTitle}>Focused Sprints</h3>
                <p className={styles.laneText}>
                  Short engagements for 0-to-1 builds, workflow redesigns, or
                  setting up practical AI systems for your team.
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
                  Hiring or need a hand on a project? Send a quick email.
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

      {/* Slide-Out Projects Drawer */}
      {isProjectsOpen && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setIsProjectsOpen(false)}
        >
          <nav
            className={styles.menuDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="Projects"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.drawerHeader}>
              <span className={styles.monoIndex}>
                PROJECTS &middot; {PROJECTS.length} PAGES
              </span>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => setIsProjectsOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.menuDrawerBody}>
              <div className={styles.menuGroup}>
                <span className={styles.menuGroupLabel}>All Projects</span>
                {PROJECTS.map((project) => (
                  <Link
                    key={project.id}
                    href={`/labs/01-warm-editorial/projects/${project.id}`}
                    className={styles.menuProjectLink}
                    onClick={() => setIsProjectsOpen(false)}
                  >
                    <span className={styles.monoIndex}>{project.index}</span>
                    <span className={styles.menuProjectTitle}>
                      {project.title}
                    </span>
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
