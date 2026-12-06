"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  SiteChat,
  type ExternalChatPrompt,
  type ResolvedChatReply,
} from "../../../components/SiteChat";
import {
  getMockReply,
  type ChatAction,
} from "../../../components/site-chat-replies";
import { SystemHubDiagram } from "./SystemHubDiagram";
import { CAPABILITIES, PROJECTS, type CapabilityId } from "./projects-data";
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
  const [closingPrompt, setClosingPrompt] = useState("");
  const [embeddedMessages, setEmbeddedMessages] = useState<
    Array<{ id: number; role: "bot" | "user"; text: string }>
  >([
    {
      id: 1,
      role: "bot",
      text: "I’m Oscar’s Record of Truth—built on the wiki behind his work. Ask about any project, grab his resume, or paste a job description to check fit.",
    },
  ]);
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

  const askGuide = useCallback((prompt: string, contextLabel?: string) => {
    setExternalPrompt({
      id: Date.now() + Math.floor(Math.random() * 1000),
      prompt,
      ...(contextLabel ? { contextLabel } : {}),
    });
  }, []);

  const sendEmbeddedChat = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const custom = handleResolveReply(trimmed);
    const replyText = custom ? custom.text : getMockReply(trimmed);
    const now = Date.now();
    setEmbeddedMessages((prev) => [
      ...prev,
      { id: now, role: "user", text: trimmed },
      { id: now + 1, role: "bot", text: replyText },
    ]);
  };

  const handleClosingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!closingPrompt.trim()) return;
    sendEmbeddedChat(closingPrompt);
    setClosingPrompt("");
  };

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

      if (/\b(bio|about|who|background|experience|history)\b/.test(input)) {
        return {
          text: "Oscar is a hands-on product generalist who moves easily between strategy, prototyping, and practical AI systems.",
          action: {
            label: "Jump to About",
            sectionId: "about",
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
            <a href="#capabilities" className={styles.navLink}>
              What I do
            </a>
            <a href="#about" className={styles.navLink}>
              About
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
          {/* Editorial Hero */}
          <section className={styles.heroSplit}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                <span className={styles.statusDot} aria-hidden="true" />
                Open to full-time &amp; advisory
              </p>
              <h1 className={styles.heroTitle}>
                Good structure makes{" "}
                <span className={styles.heroItalic}>hard work look easy.</span>
              </h1>
              <p className={styles.heroLead}>
                I’m Oscar Medina. I pair product direction with structured AI
                systems to ship cleaner work, faster.
              </p>

              <div className={styles.heroActions}>
                <a href="#system" className={styles.primaryBtn}>
                  Explore the system &darr;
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

          {/* 01: Straight Into The Living System (No quote wall before it) */}
          <section id="system" className={styles.section}>
            <div className={styles.systemIntro}>
              <p className={styles.sectionKicker}>
                <span className={styles.monoIndex}>01</span> &middot; The System
              </p>
              <h2 className={styles.systemThesis}>
                One living record of truth.{" "}
                <span className={styles.heroItalic}>
                  Every project builds off it.
                </span>
              </h2>
              <p className={styles.systemSub}>
                Tap any project to expand it—or tap the center to talk directly
                to the AI guide I built on top of my knowledge base.
              </p>
            </div>

            <SystemHubDiagram
              highlightedCapability={selectedCapability}
              onClearCapability={() => setSelectedCapability(null)}
              onAskRecordOfTruth={askGuide}
            />
          </section>

          {/* Quote Separator 1: Lands right AFTER playing with the diagram */}
          <figure className={styles.quoteSeparator}>
            <blockquote className={styles.quoteSeparatorText}>
              “AI systems are like savants. They need stable structures and
              narrow worlds.”
            </blockquote>
            <figcaption className={styles.quoteSeparatorCite}>
              &mdash; David Epstein, <em>Range</em>
            </figcaption>
          </figure>

          {/* 02: What I Do — Abstraction Thesis + Clean 2x2 Hairline Editorial Ledger */}
          <section id="capabilities" className={styles.sectionNoBorder}>
            <div className={styles.systemIntro}>
              <p className={styles.sectionKicker}>
                <span className={styles.monoIndex}>02</span> &middot; What I Do
              </p>
              <h2 className={styles.systemThesis}>
                The history of computing has been one of abstraction.{" "}
                <span className={styles.heroItalic}>AI is the next level.</span>
              </h2>
              <p className={styles.systemSub}>
                It lets you zoom out and go wide. Tap any area below to
                highlight the projects that prove it.
              </p>
            </div>

            <div className={styles.ledgerGrid}>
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
                    className={`${styles.ledgerItem} ${isActive ? styles.ledgerItemActive : ""}`}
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
                        {matchCount} projects
                      </span>
                    </div>
                    <h3 className={styles.ledgerTitle}>{cap.title}</h3>
                    <p className={styles.ledgerSummary}>{cap.summary}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Quote Separator 2: Teddy Schoenfeld */}
          <figure className={styles.quoteSeparator}>
            <blockquote className={styles.quoteSeparatorText}>
              “In a future where AI handles going deep, the humans who are best
              equipped to go wide—the generalists—will win.”
            </blockquote>
            <figcaption className={styles.quoteSeparatorCite}>
              &mdash; Teddy Schoenfeld
            </figcaption>
          </figure>

          {/* 03: Bio & Career Snapshot */}
          <section id="about" className={styles.sectionNoBorder}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>03</span> &middot; About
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
                  I use AI heavily, and I never blame it when something misses.
                  <strong> Stand by your work</strong>&mdash;humans stay
                  responsible.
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

          {/* Quote Separator 3: Sam Altman */}
          <figure className={styles.quoteSeparator}>
            <blockquote className={styles.quoteSeparatorText}>
              “Become high agency, get good at generating ideas, be very
              resilient, be very adaptable to a rapidly changing world.”
            </blockquote>
            <figcaption className={styles.quoteSeparatorCite}>
              &mdash; Sam Altman
            </figcaption>
          </figure>

          {/* 04: What I'm Looking For */}
          <section id="looking-for" className={styles.sectionNoBorder}>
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

          {/* Succinct Embedded AI Chat + Direct Email */}
          <section id="contact" className={styles.section}>
            <div className={styles.embeddedChatBox}>
              <div className={styles.embeddedChatTop}>
                <h2 className={styles.embeddedChatTitle}>
                  Ask my AI&mdash;or reach me directly.
                </h2>
                <a
                  href="mailto:hello@example.com"
                  className={styles.aiClosingEmail}
                >
                  Email Oscar &rarr;
                </a>
              </div>

              <div
                className={styles.embeddedChatThread}
                aria-live="polite"
                aria-label="Record of Truth chat"
              >
                {embeddedMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={
                      msg.role === "user"
                        ? styles.embeddedBubbleUser
                        : styles.embeddedBubbleBot
                    }
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              <div className={styles.aiClosingChips}>
                <button
                  type="button"
                  className={styles.aiClosingChip}
                  onClick={() =>
                    sendEmbeddedChat(
                      "Can I paste a job description to see if Oscar is a good fit?",
                    )
                  }
                >
                  Check JD fit
                </button>
                <button
                  type="button"
                  className={styles.aiClosingChip}
                  onClick={() =>
                    sendEmbeddedChat("Can you share Oscar’s resume?")
                  }
                >
                  Get resume
                </button>
                <button
                  type="button"
                  className={styles.aiClosingChip}
                  onClick={() =>
                    sendEmbeddedChat(
                      "Tell me a deeper story behind Unified Queue.",
                    )
                  }
                >
                  Project deep dive
                </button>
              </div>

              <form
                className={styles.aiInlineForm}
                onSubmit={handleClosingSubmit}
              >
                <input
                  type="text"
                  className={styles.aiInlineInput}
                  value={closingPrompt}
                  onChange={(e) => setClosingPrompt(e.target.value)}
                  placeholder="Ask anything, request a resume, or paste a job description…"
                  aria-label="Ask Oscar's Record of Truth AI"
                />
                <button type="submit" className={styles.aiInlineSubmit}>
                  Send
                </button>
              </form>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <span>
            &copy; {new Date().getFullYear()} Oscar Medina &middot; Built with
            AI. Stood behind by a human.
          </span>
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

      {/* Record of Truth AI Guide */}
      <SiteChat
        title="Record of Truth"
        launcherLabel="Ask Oscar’s AI"
        eyebrow="Oscar’s Living Wiki · Mock"
        externalPrompt={externalPrompt}
        onResolveReply={handleResolveReply}
        onChatAction={handleChatAction}
      />
    </div>
  );
}
