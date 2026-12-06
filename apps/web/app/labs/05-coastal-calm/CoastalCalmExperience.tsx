"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  COASTAL_CAPABILITIES,
  COASTAL_PROJECTS,
  CoastalCalmWebGL,
  type CoastalCapabilityId,
} from "./CoastalCalmWebGL";
import styles from "./coastal-calm.module.css";

interface CoastalCalmExperienceProps {
  fontClassName: string;
}

interface ChatAction {
  label: string;
  projectId?: string;
  sectionId?: string;
}

interface ChatMessage {
  id: number;
  role: "bot" | "user";
  text: string;
  action?: ChatAction;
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

function resolveRecordOfTruthReply(rawInput: string): {
  text: string;
  action?: ChatAction;
} {
  const input = rawInput.toLowerCase();

  for (const project of COASTAL_PROJECTS) {
    const titleWords = project.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4);
    const shortWords = project.shortLabel.toLowerCase();
    const matchedTitle =
      titleWords.some((w) => input.includes(w)) || input.includes(shortWords);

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

  if (/\b(jd|job description|fit|role|hiring|recruiter|match)\b/.test(input)) {
    return {
      text: "Paste any job description here and I’ll map it against Oscar’s Record of Truth. He’s strongest in Senior/Principal Product & Experience roles—0-to-1 launches, untangling complex workflows, hands-on prototyping, and practical AI systems.",
      action: {
        label: "See what Oscar is looking for",
        sectionId: "looking-for",
      },
    };
  }

  if (/\b(resume|cv|pdf|background doc)\b/.test(input)) {
    return {
      text: "Oscar’s latest resume is ready on request. You can email him directly at hello@example.com or open the 60-second pitch for a quick forwardable summary.",
      action: {
        label: "Jump to Contact",
        sectionId: "contact",
      },
    };
  }

  if (/\b(record of truth|system|wiki|hub|how.*work|methodology)\b/.test(input)) {
    return {
      text: "Oscar keeps one living Record of Truth—always-current project docs, decisions, and UX patterns—at the center of his work. Every project pulls structured context from it and feeds new learnings back in so each build starts ahead.",
      action: {
        label: "Explore the Tide Field",
        sectionId: "system",
      },
    };
  }

  if (/\b(bio|about|who|background|experience|history)\b/.test(input)) {
    return {
      text: "Oscar is a hands-on product generalist who moves easily between strategy, prototyping, and practical AI systems—and stands behind every line shipped.",
      action: {
        label: "Jump to About",
        sectionId: "about",
      },
    };
  }

  if (/\b(ai|abstraction|workflow|agent|llm)\b/.test(input)) {
    return {
      text: "Oscar treats AI as the next layer of abstraction: clean structure beats clever prompts, AI handles repetitive prep and synthesis, and humans keep taste, framing, and final responsibility.",
      action: {
        label: "See What I Do",
        sectionId: "capabilities",
      },
    };
  }

  if (/\b(contact|email|call|intro|meet|available|advisory|full-time)\b/.test(input)) {
    return {
      text: "Oscar is US-based (Remote or Hybrid) and open to full-time Principal/Lead roles or focused advisory sprints. Email hello@example.com for a 15-minute intro call.",
      action: {
        label: "Go to Contact",
        sectionId: "contact",
      },
    };
  }

  return {
    text: "I’m Oscar’s Record of Truth guide. Ask about any of the 8 projects (like Unified Queue, AI Guide, or v1 Launch), request his resume, or paste a job description to check fit.",
  };
}

export function CoastalCalmExperience({
  fontClassName,
}: CoastalCalmExperienceProps) {
  const router = useRouter();
  const [selectedCapability, setSelectedCapability] =
    useState<CoastalCapabilityId | null>(null);
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);
  const [isPitchOpen, setIsPitchOpen] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Embedded #contact chat state
  const [embeddedInput, setEmbeddedInput] = useState("");
  const [embeddedMessages, setEmbeddedMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "bot",
      text: "I’m Oscar’s Record of Truth—grounded in the living wiki behind his work. Ask about any project, grab his resume, or paste a job description to check fit.",
    },
  ]);

  // Self-contained hideable floating Record of Truth drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerContext, setDrawerContext] = useState<string>(
    "Oscar’s Living Wiki",
  );
  const [drawerInput, setDrawerInput] = useState("");
  const [drawerMessages, setDrawerMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "bot",
      text: "Welcome to Oscar’s Record of Truth. Tap any buoy on the tide field or ask me about his projects, AI systems, or role fit.",
    },
  ]);
  const drawerThreadRef = useRef<HTMLDivElement | null>(null);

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
    if (!isProjectsOpen && !isPitchOpen && !isDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProjectsOpen(false);
        setIsPitchOpen(false);
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isProjectsOpen, isPitchOpen, isDrawerOpen]);

  useEffect(() => {
    if (isDrawerOpen && drawerThreadRef.current) {
      drawerThreadRef.current.scrollTop = drawerThreadRef.current.scrollHeight;
    }
  }, [drawerMessages, isDrawerOpen]);

  const sendDrawerMessage = useCallback(
    (rawText: string, contextLabel?: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;
      if (contextLabel) {
        setDrawerContext(contextLabel);
      }
      const resolved = resolveRecordOfTruthReply(trimmed);
      const now = Date.now();
      setDrawerMessages((prev) => [
        ...prev,
        { id: now, role: "user", text: trimmed },
        {
          id: now + 1,
          role: "bot",
          text: resolved.text,
          ...(resolved.action ? { action: resolved.action } : {}),
        },
      ]);
      setIsDrawerOpen(true);
    },
    [],
  );

  const handleAskFromWebGL = useCallback(
    (prompt: string, contextLabel?: string) => {
      sendDrawerMessage(prompt, contextLabel ?? "Record of Truth");
    },
    [sendDrawerMessage],
  );

  const sendEmbeddedMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const resolved = resolveRecordOfTruthReply(trimmed);
    const now = Date.now();
    setEmbeddedMessages((prev) => [
      ...prev,
      { id: now, role: "user", text: trimmed },
      {
        id: now + 1,
        role: "bot",
        text: resolved.text,
        ...(resolved.action ? { action: resolved.action } : {}),
      },
    ]);
  };

  const handleEmbeddedSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!embeddedInput.trim()) return;
    sendEmbeddedMessage(embeddedInput);
    setEmbeddedInput("");
  };

  const handleDrawerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!drawerInput.trim()) return;
    sendDrawerMessage(drawerInput);
    setDrawerInput("");
  };

  const handleChatAction = useCallback(
    (action: ChatAction) => {
      if (action.projectId) {
        setIsDrawerOpen(false);
        router.push(`/labs/01-warm-editorial/projects/${action.projectId}`);
        return;
      }
      if (action.sectionId) {
        setIsDrawerOpen(false);
        const el = document.getElementById(action.sectionId);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [router],
  );

  const handleCopyPitch = async () => {
    try {
      await navigator.clipboard.writeText(RECRUITER_PITCH_TEXT);
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2000);
    } catch {
      setCopiedPitch(false);
    }
  };

  return (
    <div className={`${styles.canvas} ${fontClassName}`}>
      {/* Hairline Ocean Scroll Progress */}
      <div className={styles.progressTrack} aria-hidden="true">
        <div
          className={styles.progressFill}
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Airy Lab Switcher Bar */}
      <div className={styles.labBar}>
        <div className={styles.labBarInner}>
          <Link href="/labs" className={styles.labBack}>
            &larr; All Labs
          </Link>
          <span className={styles.labMeta}>05 / 10 &middot; Coastal Calm</span>
        </div>
      </div>

      {/* Airy Sticky Header */}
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
              className={styles.projectsBtn}
              onClick={() => setIsProjectsOpen(true)}
              aria-label="Open projects drawer"
              aria-expanded={isProjectsOpen}
            >
              <span>Projects</span>
              <span className={styles.projectsCount}>
                {COASTAL_PROJECTS.length}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className={styles.container}>
        <main id="top">
          {/* Generous Sunlit Hero */}
          <section className={styles.heroSplit}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                <span className={styles.statusDot} aria-hidden="true" />
                Open to full-time &amp; advisory
              </p>
              <h1 className={styles.heroTitle}>
                Calm structure makes{" "}
                <span className={styles.heroItalic}>hard work look easy.</span>
              </h1>
              <p className={styles.heroLead}>
                I’m Oscar Medina. I pair clear product direction with structured
                AI systems so small teams ship cleaner work, faster.
              </p>

              <div className={styles.heroActions}>
                <a href="#system" className={styles.primaryBtn}>
                  Explore the system &darr;
                </a>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setIsPitchOpen(true)}
                >
                  60-sec pitch
                </button>
              </div>
            </div>

            <figure className={styles.portraitFigure}>
              <div className={styles.portraitMat}>
                <div className={styles.portraitImageWrap}>
                  <Image
                    src="/images/coastal-portrait.jpg"
                    alt="Sunlit coastal portrait of Oscar Medina"
                    fill
                    priority
                    sizes="(max-width: 900px) 100vw, 440px"
                    className={styles.portraitImage}
                  />
                </div>
              </div>
              <figcaption className={styles.portraitCaption}>
                05 &middot; COASTAL CALM &middot; SUNLIT HORIZON STUDY
              </figcaption>
            </figure>
          </section>

          {/* 01 · The System — Straight into WebGL 3D Sunlit Ocean Tide */}
          <section id="system" className={styles.section}>
            <div className={styles.sectionIntro}>
              <p className={styles.sectionKicker}>
                <span className={styles.monoIndex}>01</span> &middot; The System
              </p>
              <h2 className={styles.sectionThesis}>
                One living record of truth.{" "}
                <span className={styles.heroItalic}>
                  Every project builds off it.
                </span>
              </h2>
              <p className={styles.sectionSub}>
                Select any horizon buoy to inspect the work—or tap the central
                beacon to send a tide pulse and talk directly with my AI guide.
              </p>
            </div>

            <CoastalCalmWebGL
              highlightedCapability={selectedCapability}
              onClearCapability={() => setSelectedCapability(null)}
              onAskRecordOfTruth={handleAskFromWebGL}
            />
          </section>

          {/* Open-Water Horizon Pause 1 — David Epstein, Range */}
          <figure className={styles.horizonQuote}>
            <div className={styles.horizonRule} aria-hidden="true" />
            <blockquote className={styles.horizonQuoteText}>
              “AI systems are like savants. They need stable structures and
              narrow worlds.”
            </blockquote>
            <figcaption className={styles.horizonQuoteCite}>
              &mdash; David Epstein, <em>Range</em>
            </figcaption>
          </figure>

          {/* 02 · What I Do — Abstraction Thesis + 2x2 Sea-Glass Capability Grid */}
          <section id="capabilities" className={styles.sectionPlain}>
            <div className={styles.sectionIntro}>
              <p className={styles.sectionKicker}>
                <span className={styles.monoIndex}>02</span> &middot; What I Do
              </p>
              <h2 className={styles.sectionThesis}>
                The history of computing has been one of abstraction.{" "}
                <span className={styles.heroItalic}>AI is the next level.</span>
              </h2>
              <p className={styles.sectionSub}>
                It lets you zoom out and go wide. Select any capability below to
                filter the buoys in the tide field above.
              </p>
            </div>

            <div className={styles.capabilityGrid}>
              {COASTAL_CAPABILITIES.map((cap) => {
                const isActive = selectedCapability === cap.id;
                const matchCount = COASTAL_PROJECTS.filter((p) =>
                  p.capabilities.includes(cap.id),
                ).length;

                return (
                  <button
                    key={cap.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`${styles.capabilityCard} ${
                      isActive ? styles.capabilityCardActive : ""
                    }`}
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
                    <div className={styles.capabilityTop}>
                      <span className={styles.monoIndex}>{cap.index}</span>
                      <span className={styles.capabilityCount}>
                        {matchCount} projects
                      </span>
                    </div>
                    <h3 className={styles.capabilityTitle}>{cap.title}</h3>
                    <p className={styles.capabilitySummary}>{cap.summary}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Open-Water Horizon Pause 2 — Teddy Schoenfeld */}
          <figure className={styles.horizonQuote}>
            <div className={styles.horizonRule} aria-hidden="true" />
            <blockquote className={styles.horizonQuoteText}>
              “In a future where AI handles going deep, the humans who are best
              equipped to go wide—the generalists—will win.”
            </blockquote>
            <figcaption className={styles.horizonQuoteCite}>
              &mdash; Teddy Schoenfeld
            </figcaption>
          </figure>

          {/* 03 · About — Bio + Career Timeline */}
          <section id="about" className={styles.sectionPlain}>
            <div className={styles.sectionHeaderRow}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>03</span> &middot; About
                </p>
                <h2 className={styles.sectionTitle}>A bit about me</h2>
              </div>
              <span className={styles.sectionNote}>
                Hands-on generalist &middot; US-based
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
                  I use AI heavily, and I never blame it when something misses.{" "}
                  <strong>Stand by your work</strong>&mdash;humans stay
                  responsible.
                </p>
              </div>

              <div className={styles.timelineList} aria-label="Career timeline">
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

          {/* Open-Water Horizon Pause 3 — Sam Altman */}
          <figure className={styles.horizonQuote}>
            <div className={styles.horizonRule} aria-hidden="true" />
            <blockquote className={styles.horizonQuoteText}>
              “Become high agency, get good at generating ideas, be very
              resilient, be very adaptable to a rapidly changing world.”
            </blockquote>
            <figcaption className={styles.horizonQuoteCite}>
              &mdash; Sam Altman
            </figcaption>
          </figure>

          {/* 04 · Looking For — Full-time & Advisory */}
          <section id="looking-for" className={styles.sectionPlain}>
            <div className={styles.sectionHeaderRow}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>04</span> &middot; Looking
                  For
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

          {/* Succinct #contact Embedded Record of Truth AI Chat */}
          <section id="contact" className={styles.section}>
            <div className={styles.embeddedChatBox}>
              <div className={styles.embeddedChatTop}>
                <h2 className={styles.embeddedChatTitle}>
                  Ask my AI&mdash;or drop me a note.
                </h2>
                <a
                  href="mailto:hello@example.com"
                  className={styles.contactEmailLink}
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
                        ? styles.bubbleUser
                        : styles.bubbleBot
                    }
                  >
                    <p className={styles.bubbleText}>{msg.text}</p>
                    {msg.action && (
                      <button
                        type="button"
                        className={styles.bubbleActionBtn}
                        onClick={() => handleChatAction(msg.action!)}
                      >
                        {msg.action.label} &rarr;
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className={styles.chipRow}>
                <button
                  type="button"
                  className={styles.promptChip}
                  onClick={() =>
                    sendEmbeddedMessage(
                      "Can I paste a job description to see if Oscar is a good fit?",
                    )
                  }
                >
                  Check JD fit
                </button>
                <button
                  type="button"
                  className={styles.promptChip}
                  onClick={() =>
                    sendEmbeddedMessage("Can you share Oscar’s resume?")
                  }
                >
                  Get resume
                </button>
                <button
                  type="button"
                  className={styles.promptChip}
                  onClick={() =>
                    sendEmbeddedMessage(
                      "Tell me a deeper story behind Unified Queue.",
                    )
                  }
                >
                  Project deep dive
                </button>
              </div>

              <form
                className={styles.inlineChatForm}
                onSubmit={handleEmbeddedSubmit}
              >
                <input
                  type="text"
                  className={styles.inlineChatInput}
                  value={embeddedInput}
                  onChange={(e) => setEmbeddedInput(e.target.value)}
                  placeholder="Ask anything, request a resume, or paste a job description…"
                  aria-label="Ask Oscar's Record of Truth AI"
                />
                <button type="submit" className={styles.inlineChatSubmit}>
                  Send
                </button>
              </form>
            </div>
          </section>
        </main>

        {/* Footer Colophon */}
        <footer className={styles.footer}>
          <span>
            &copy; 2026 Oscar Medina &middot; Built with AI. Stood behind by a
            human.
          </span>
          <div className={styles.footerLinks}>
            <a href="mailto:hello@example.com" className={styles.footerLink}>
              Email
            </a>
            <a href="#contact" className={styles.footerLink}>
              LinkedIn
            </a>
          </div>
        </footer>
      </div>

      {/* 60-Second Pitch Modal */}
      {isPitchOpen && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setIsPitchOpen(false)}
        >
          <section
            className={styles.pitchModal}
            role="dialog"
            aria-modal="true"
            aria-label="60-Second Pitch"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>60-SEC PITCH</span>{" "}
                  &middot; Forwardable Brief
                </p>
                <h2 className={styles.modalTitle}>Why talk to Oscar</h2>
              </div>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => setIsPitchOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.pitchStack}>
              <div className={styles.pitchBlock}>
                <span className={styles.modalCardLabel}>01 · Who</span>
                <p className={styles.modalCardText}>
                  <strong>Oscar Medina</strong> — Senior Product &amp;
                  Experience Lead with 10+ years taking complex products from 0
                  to 1. Open to Principal or Lead roles where I can set
                  direction and still build hands-on.
                </p>
              </div>
              <div className={styles.pitchBlock}>
                <span className={styles.modalCardLabel}>02 · Proof</span>
                <ul className={styles.modalList}>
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
                <span className={styles.modalCardLabel}>03 · Logistics</span>
                <p className={styles.modalCardText}>
                  US-based (Remote or Hybrid) &middot; Open to Full-Time &amp;
                  focused advisory sprints &middot; Resume ready on request.
                </p>
              </div>
            </div>

            <footer className={styles.modalFooter}>
              <a
                href="mailto:hello@example.com?subject=15-min%20intro%20call%20%E2%80%94%20Oscar%20Medina"
                className={styles.primaryBtn}
              >
                Book 15-min intro &rarr;
              </a>
              <button
                type="button"
                className={styles.secondaryBtn}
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
            className={styles.projectsDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="Projects"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.drawerHeader}>
              <span className={styles.monoIndex}>
                PROJECTS &middot; {COASTAL_PROJECTS.length} PAGES
              </span>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => setIsProjectsOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.projectsDrawerBody}>
              {COASTAL_PROJECTS.map((project) => (
                <Link
                  key={project.id}
                  href={`/labs/01-warm-editorial/projects/${project.id}`}
                  className={styles.drawerProjectLink}
                  onClick={() => setIsProjectsOpen(false)}
                >
                  <span className={styles.monoIndex}>{project.index}</span>
                  <div className={styles.drawerProjectCopy}>
                    <span className={styles.drawerProjectTitle}>
                      {project.title}
                    </span>
                    <span className={styles.drawerProjectSub}>
                      {project.shortLabel} &middot; {project.category}
                    </span>
                  </div>
                  <span className={styles.drawerProjectYear}>
                    {project.year}
                  </span>
                </Link>
              ))}
            </div>
          </nav>
        </div>
      )}

      {/* Self-Contained Hideable Floating Record of Truth Chat Drawer */}
      <div className={styles.floatingChatRoot}>
        {isDrawerOpen ? (
          <section
            className={styles.floatingDrawer}
            role="dialog"
            aria-label="Record of Truth AI guide"
          >
            <header className={styles.floatingDrawerHeader}>
              <div>
                <p className={styles.floatingEyebrow}>{drawerContext}</p>
                <h3 className={styles.floatingTitle}>Record of Truth</h3>
              </div>
              <button
                type="button"
                className={styles.floatingCloseBtn}
                onClick={() => setIsDrawerOpen(false)}
                aria-label="Hide Record of Truth chat"
              >
                Hide
              </button>
            </header>

            <div
              ref={drawerThreadRef}
              className={styles.floatingThread}
              aria-live="polite"
            >
              {drawerMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === "user"
                      ? styles.floatingBubbleUser
                      : styles.floatingBubbleBot
                  }
                >
                  <p className={styles.bubbleText}>{msg.text}</p>
                  {msg.action && (
                    <button
                      type="button"
                      className={styles.bubbleActionBtn}
                      onClick={() => handleChatAction(msg.action!)}
                    >
                      {msg.action.label} &rarr;
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className={styles.floatingChips}>
              <button
                type="button"
                className={styles.floatingChip}
                onClick={() =>
                  sendDrawerMessage("How does Oscar's Record of Truth work?")
                }
              >
                How the system works
              </button>
              <button
                type="button"
                className={styles.floatingChip}
                onClick={() =>
                  sendDrawerMessage("Can you share Oscar’s resume?")
                }
              >
                Get resume
              </button>
              <button
                type="button"
                className={styles.floatingChip}
                onClick={() =>
                  sendDrawerMessage(
                    "Can I paste a job description to see if Oscar is a good fit?",
                  )
                }
              >
                Check JD fit
              </button>
            </div>

            <form
              className={styles.floatingForm}
              onSubmit={handleDrawerSubmit}
            >
              <input
                type="text"
                className={styles.floatingInput}
                value={drawerInput}
                onChange={(e) => setDrawerInput(e.target.value)}
                placeholder="Ask Oscar’s Record of Truth…"
                aria-label="Message Record of Truth AI"
              />
              <button type="submit" className={styles.floatingSubmit}>
                Send
              </button>
            </form>
          </section>
        ) : (
          <button
            type="button"
            className={styles.floatingLauncher}
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Open Record of Truth AI guide"
          >
            <span className={styles.launcherBeaconDot} aria-hidden="true" />
            <span>Ask Oscar’s AI</span>
          </button>
        )}
      </div>
    </div>
  );
}
