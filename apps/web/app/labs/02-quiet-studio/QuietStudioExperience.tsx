"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  QuietStudioWebGL,
  STUDIO_CAPABILITIES,
  STUDIO_PROJECTS,
  type StudioCapabilityId,
} from "./QuietStudioWebGL";
import styles from "./quiet-studio.module.css";

interface QuietStudioExperienceProps {
  fontClassName: string;
}

interface ChatEntry {
  id: number;
  role: "bot" | "user";
  text: string;
  contextLabel?: string;
  action?: {
    label: string;
    href?: string;
    sectionId?: string;
  };
}

const RECRUITER_PITCH = `Hi there,

I'm Oscar Medina — a Senior Product & Experience Lead with 10+ years taking complex products from 0 to 1. I'm open to Principal or Lead roles where I can set direction and still build hands-on.

Two quick examples:
• Consolidated a 6-tool operations workflow into one daily app, cutting team review time in half across 120+ staff.
• Took an AI-assisted customer platform from rough sketch to live launch in 8 weeks with 14 early design partners.

Logistics: US-based (Remote or Hybrid) · Open to full-time or short advisory sprints · Resume ready on request.
Work: https://omedina-web.vercel.app

Have a role or project that fits? Open to a 15-minute intro call this week.
— Oscar`;

const CAREER_LEDGER = [
  {
    index: "01",
    period: "Now",
    role: "Product Lead & Independent Advisor",
    detail:
      "Helping teams simplify messy products, prototype fast, and build practical AI workflows.",
  },
  {
    index: "02",
    period: "Previously",
    role: "Principal Product & Experience Lead",
    detail:
      "Led 0-to-1 launches and unified multi-tool internal platforms across product and engineering.",
  },
  {
    index: "03",
    period: "Earlier",
    role: "Senior Product Builder",
    detail:
      "Wore multiple hats across strategy, UX, and hands-on shipping on small, high-output teams.",
  },
];

function resolveRecordOfTruthReply(rawInput: string): {
  text: string;
  action?: { label: string; href?: string; sectionId?: string };
} {
  const input = rawInput.trim().toLowerCase();

  for (const project of STUDIO_PROJECTS) {
    const labelHit = input.includes(project.shortLabel.toLowerCase());
    const idHit = input.includes(project.id);
    const titleWords = project.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4);
    const wordHit = titleWords.some((w) => input.includes(w));
    if (labelHit || idHit || wordHit) {
      return {
        text: project.guideReply,
        action: {
          label: `Open Case ${project.index} →`,
          href: `/labs/01-warm-editorial/projects/${project.id}`,
        },
      };
    }
  }

  if (
    input.length > 140 ||
    /\b(job description|jd|fit|requirements|qualifications|responsibilities|paste)\b/.test(
      input,
    )
  ) {
    return {
      text: "Drop any job link or description right here. Against Oscar’s Record of Truth, I map exact project matches, leadership scope, and any honest gaps in seconds.",
      action: { label: "See what Oscar is looking for", sectionId: "looking-for" },
    };
  }

  if (/\b(resume|cv|pdf|download)\b/.test(input)) {
    return {
      text: "Summary from Oscar’s Record of Truth: 10+ years leading product direction, hands-on prototyping, and practical AI systems (0-to-1 launches & multi-team redesigns). Tailored PDF resume ready on request.",
      action: { label: "Jump to Career Ledger", sectionId: "about" },
    };
  }

  if (/\b(bio|about|who|background|experience|history|career)\b/.test(input)) {
    return {
      text: "Oscar is a hands-on product generalist who moves fluently between product direction, prototyping, and practical AI systems—and stands behind every ship.",
      action: { label: "Jump to About", sectionId: "about" },
    };
  }

  if (
    /\b(advis|consult|sprint|client|freelance|contract|workshop|rate)\b/.test(
      input,
    )
  ) {
    return {
      text: "For founders and small teams, Oscar runs focused advisory sprints around 0-to-1 builds, workflow redesigns, and practical AI systems.",
      action: { label: "View Advisory lane", sectionId: "looking-for" },
    };
  }

  if (/\b(overview|connect|record of truth|system|constellation|8 projects)\b/.test(input)) {
    return {
      text: "Every one of Oscar’s 8 projects draws context from one living Record of Truth—and feeds patterns back into it. Select any orbiting glass plane to inspect a project, or ask me about Unified Queue, AI Guide, or v1 Launch.",
    };
  }

  if (/\b(contact|email|reach|talk|meet|call|schedule|hello|hi|hey)\b/.test(input)) {
    return {
      text: "You can email Oscar directly via hello@example.com, or keep asking me here—I’m grounded in his Record of Truth and can answer detailed questions first.",
      action: { label: "Go to Contact", sectionId: "contact" },
    };
  }

  return {
    text: "I’m Oscar’s Record of Truth—grounded in the structured wiki behind all 8 projects. Ask about Unified Queue, AI Guide, v1 Launch, grab his resume, or paste a job description to check fit.",
  };
}

export function QuietStudioExperience({
  fontClassName,
}: QuietStudioExperienceProps) {
  const [selectedCapability, setSelectedCapability] =
    useState<StudioCapabilityId | null>(null);
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);
  const [isPitchOpen, setIsPitchOpen] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Embedded #contact chat state
  const [inlineInput, setInlineInput] = useState("");
  const [inlineMessages, setInlineMessages] = useState<ChatEntry[]>([
    {
      id: 1,
      role: "bot",
      text: "I’m Oscar’s Record of Truth. Ask about any project, grab his resume, or paste a job description to check fit.",
    },
  ]);

  // Self-contained hideable floating Record of Truth drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerInput, setDrawerInput] = useState("");
  const [drawerMessages, setDrawerMessages] = useState<ChatEntry[]>([
    {
      id: 100,
      role: "bot",
      text: "Hi — I’m Oscar’s living Record of Truth. Every project he builds ties back here. Ask for deeper project stories, grab his resume, or paste a JD to check fit.",
    },
  ]);
  const drawerThreadRef = useRef<HTMLDivElement | null>(null);
  const inlineThreadRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isProjectsOpen && !isPitchOpen && !isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsProjectsOpen(false);
        setIsPitchOpen(false);
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isProjectsOpen, isPitchOpen, isDrawerOpen]);

  useEffect(() => {
    if (drawerThreadRef.current) {
      drawerThreadRef.current.scrollTop = drawerThreadRef.current.scrollHeight;
    }
  }, [drawerMessages, isDrawerOpen]);

  useEffect(() => {
    if (inlineThreadRef.current) {
      inlineThreadRef.current.scrollTop = inlineThreadRef.current.scrollHeight;
    }
  }, [inlineMessages]);

  const sendToDrawer = useCallback((rawText: string, contextLabel?: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const resolved = resolveRecordOfTruthReply(trimmed);
    const now = Date.now() + Math.floor(Math.random() * 1000);
    setDrawerMessages((prev) => [
      ...prev,
      {
        id: now,
        role: "user",
        text: trimmed,
        ...(contextLabel ? { contextLabel } : {}),
      },
      {
        id: now + 1,
        role: "bot",
        text: resolved.text,
        ...(resolved.action ? { action: resolved.action } : {}),
      },
    ]);
    setIsDrawerOpen(true);
  }, []);

  const sendToInline = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const resolved = resolveRecordOfTruthReply(trimmed);
    const now = Date.now() + Math.floor(Math.random() * 1000);
    setInlineMessages((prev) => [
      ...prev,
      { id: now, role: "user", text: trimmed },
      {
        id: now + 1,
        role: "bot",
        text: resolved.text,
        ...(resolved.action ? { action: resolved.action } : {}),
      },
    ]);
  }, []);

  const handleInlineSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inlineInput.trim()) return;
    sendToInline(inlineInput);
    setInlineInput("");
  };

  const handleDrawerSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!drawerInput.trim()) return;
    sendToDrawer(drawerInput);
    setDrawerInput("");
  };

  const handleCopyPitch = async () => {
    try {
      await navigator.clipboard.writeText(RECRUITER_PITCH);
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2000);
    } catch {
      setCopiedPitch(false);
    }
  };

  const jumpToSection = (sectionId: string) => {
    setIsDrawerOpen(false);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className={`${styles.page} ${fontClassName}`}>
      {/* Architectural scroll rule */}
      <div className={styles.scrollRule} aria-hidden="true">
        <div
          className={styles.scrollRuleFill}
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Asymmetric Swiss Header */}
      <header className={styles.header}>
        <div className={styles.headerTopStrip}>
          <div className={styles.container}>
            <div className={styles.topStripInner}>
              <Link href="/labs" className={styles.labsBackLink}>
                &larr; All Labs
              </Link>
              <span className={styles.labEdition}>
                02 / 10 &middot; Quiet Studio
              </span>
            </div>
          </div>
        </div>

        <div className={styles.headerMain}>
          <div className={styles.container}>
            <div className={styles.headerGrid}>
              <a href="#top" className={styles.wordmark}>
                <span className={styles.wordmarkMark} aria-hidden="true" />
                <span>Oscar Medina</span>
              </a>

              <nav className={styles.navLinks} aria-label="Primary sections">
                <a href="#system" className={styles.navLink}>
                  <span className={styles.navIdx}>01</span> The System
                </a>
                <a href="#what-i-do" className={styles.navLink}>
                  <span className={styles.navIdx}>02</span> What I Do
                </a>
                <a href="#about" className={styles.navLink}>
                  <span className={styles.navIdx}>03</span> About
                </a>
                <a href="#looking-for" className={styles.navLink}>
                  <span className={styles.navIdx}>04</span> Looking For
                </a>
                <a href="#contact" className={styles.navLinkAccent}>
                  Contact
                </a>
              </nav>

              <div className={styles.headerRight}>
                <button
                  type="button"
                  className={styles.projectsBtn}
                  onClick={() => setIsProjectsOpen(true)}
                  aria-expanded={isProjectsOpen}
                  aria-label="Open projects drawer"
                >
                  <span>Projects</span>
                  <span className={styles.projectsCount}>
                    {STUDIO_PROJECTS.length}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Swiss Architectural Numbered-Grid Hero */}
        <section className={styles.heroSection}>
          <div className={styles.container}>
            <div className={styles.heroNumberRail} aria-hidden="true">
              <span>GRID 01</span>
              <span>GRID 02</span>
              <span>GRID 03</span>
              <span>PLATE 02 &middot; STUDIO</span>
            </div>

            <div className={styles.heroGrid}>
              <div className={styles.heroCopy}>
                <p className={styles.statusPill}>
                  <span className={styles.statusDot} aria-hidden="true" />
                  Open to full-time &amp; advisory
                </p>

                <h1 className={styles.heroTitle}>
                  Good structure makes{" "}
                  <span className={styles.serifItalic}>
                    hard work look easy.
                  </span>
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
                    onClick={() => setIsPitchOpen(true)}
                  >
                    60-sec pitch
                  </button>
                </div>

                <dl className={styles.heroMetaGrid}>
                  <div className={styles.heroMetaCell}>
                    <dt>Focus</dt>
                    <dd>0-to-1 &amp; AI Systems</dd>
                  </div>
                  <div className={styles.heroMetaCell}>
                    <dt>Experience</dt>
                    <dd>10+ Years Hands-On</dd>
                  </div>
                  <div className={styles.heroMetaCell}>
                    <dt>Location</dt>
                    <dd>US &middot; Remote / Hybrid</dd>
                  </div>
                </dl>
              </div>

              <figure className={styles.heroFigure}>
                <div className={styles.heroImageFrame}>
                  <Image
                    src="/images/studio-workspace.jpg"
                    alt="Quiet architectural studio workspace with natural light"
                    fill
                    priority
                    sizes="(max-width: 960px) 100vw, 520px"
                    className={styles.heroImage}
                  />
                </div>
                <figcaption className={styles.heroCaption}>
                  <span>FIG. 01 &middot; STUDIO ENVIRONMENT</span>
                  <span>QUIET STUDIO / 02</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* 01 · The System (Straight into QuietStudioWebGL) */}
        <section id="system" className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHeadSplit}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIdx}>01</span> &middot; The System
                </p>
                <h2 className={styles.sectionTitle}>
                  One living record of truth.{" "}
                  <span className={styles.serifItalic}>
                    Every project builds off it.
                  </span>
                </h2>
              </div>
              <p className={styles.sectionAside}>
                Select any orbiting glass plane to inspect a project—or click
                the center prism to wake the Record of Truth AI.
              </p>
            </div>

            <QuietStudioWebGL
              highlightedCapability={selectedCapability}
              onClearCapability={() => setSelectedCapability(null)}
              onAskRecordOfTruth={sendToDrawer}
            />
          </div>
        </section>

        {/* Swiss Typographic Gallery Plaque 01 — David Epstein */}
        <div className={styles.container}>
          <figure className={styles.quotePlaque}>
            <span className={styles.quotePlaqueIndex} aria-hidden="true">
              Q / 01
            </span>
            <div className={styles.quotePlaqueBody}>
              <blockquote className={styles.quoteText}>
                “AI systems are like savants. They need stable structures and
                narrow worlds.”
              </blockquote>
              <figcaption className={styles.quoteCite}>
                &mdash; David Epstein, <em>Range</em>
              </figcaption>
            </div>
          </figure>
        </div>

        {/* 02 · What I Do — Abstraction Thesis + Swiss 4-Column Horizontal Index Strip */}
        <section id="what-i-do" className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHeadSplit}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIdx}>02</span> &middot; What I Do
                </p>
                <h2 className={styles.sectionTitle}>
                  The history of computing has been one of abstraction.{" "}
                  <span className={styles.serifItalic}>
                    AI is the next level.
                  </span>
                </h2>
              </div>
              <p className={styles.sectionAside}>
                Select any discipline below to filter the WebGL constellation
                and highlight matching projects.
              </p>
            </div>

            <div
              className={styles.capabilityStrip}
              role="group"
              aria-label="Filter constellation by capability"
            >
              {STUDIO_CAPABILITIES.map((cap) => {
                const isActive = selectedCapability === cap.id;
                const count = STUDIO_PROJECTS.filter((p) =>
                  p.capabilities.includes(cap.id),
                ).length;

                return (
                  <button
                    key={cap.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`${styles.capabilityCell} ${
                      isActive ? styles.capabilityCellActive : ""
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
                      <span className={styles.monoIdx}>{cap.index}</span>
                      <span className={styles.capabilityCount}>
                        {count} projects
                      </span>
                    </div>
                    <h3 className={styles.capabilityTitle}>{cap.title}</h3>
                    <p className={styles.capabilitySummary}>{cap.summary}</p>
                    <span className={styles.capabilityAction}>
                      {isActive ? "Filtering system ✓" : "Filter orbit →"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Swiss Typographic Gallery Plaque 02 — Teddy Schoenfeld */}
        <div className={styles.container}>
          <figure className={styles.quotePlaque}>
            <span className={styles.quotePlaqueIndex} aria-hidden="true">
              Q / 02
            </span>
            <div className={styles.quotePlaqueBody}>
              <blockquote className={styles.quoteText}>
                “In a future where AI handles going deep, the humans who are
                best equipped to go wide—the generalists—will win.”
              </blockquote>
              <figcaption className={styles.quoteCite}>
                &mdash; Teddy Schoenfeld
              </figcaption>
            </div>
          </figure>
        </div>

        {/* 03 · About & Career Ledger */}
        <section id="about" className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHeadSplit}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIdx}>03</span> &middot; About
                </p>
                <h2 className={styles.sectionTitle}>A bit about me</h2>
              </div>
              <span className={styles.sectionTag}>
                GENERALIST &middot; BUILDER &middot; ACCOUNTABLE
              </span>
            </div>

            <div className={styles.aboutGrid}>
              <div className={styles.bioColumn}>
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
                <p className={styles.bioStatement}>
                  I use AI heavily, and I never blame it when something misses.
                  Stand by your work—humans stay responsible.
                </p>
              </div>

              <div className={styles.careerLedger} aria-label="Career ledger">
                <div className={styles.ledgerHeader}>
                  <span>CAREER LEDGER</span>
                  <span>10+ YEARS</span>
                </div>
                {CAREER_LEDGER.map((row) => (
                  <div key={row.index} className={styles.ledgerRow}>
                    <div className={styles.ledgerPeriodCol}>
                      <span className={styles.monoIdx}>{row.index}</span>
                      <span className={styles.ledgerPeriod}>{row.period}</span>
                    </div>
                    <div className={styles.ledgerDetailCol}>
                      <h3 className={styles.ledgerRole}>{row.role}</h3>
                      <p className={styles.ledgerDetail}>{row.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Swiss Typographic Gallery Plaque 03 — Sam Altman */}
        <div className={styles.container}>
          <figure className={styles.quotePlaque}>
            <span className={styles.quotePlaqueIndex} aria-hidden="true">
              Q / 03
            </span>
            <div className={styles.quotePlaqueBody}>
              <blockquote className={styles.quoteText}>
                “Become high agency, get good at generating ideas, be very
                resilient, be very adaptable to a rapidly changing world.”
              </blockquote>
              <figcaption className={styles.quoteCite}>
                &mdash; Sam Altman
              </figcaption>
            </div>
          </figure>
        </div>

        {/* 04 · Looking For */}
        <section id="looking-for" className={styles.section}>
          <div className={styles.container}>
            <div className={styles.sectionHeadSplit}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIdx}>04</span> &middot; Looking
                  For
                </p>
                <h2 className={styles.sectionTitle}>Two ways we can work</h2>
              </div>
            </div>

            <div className={styles.lanesGrid}>
              <article className={styles.laneCard}>
                <div className={styles.laneTop}>
                  <span className={styles.laneTag}>Full-Time</span>
                  <span className={styles.monoIdx}>LANE A</span>
                </div>
                <h3 className={styles.laneTitle}>Senior / Lead Roles</h3>
                <p className={styles.laneBody}>
                  Small, high-trust teams where I can set product direction,
                  prototype hands-on, and ship without layers of politics.
                </p>
              </article>

              <article className={styles.laneCard}>
                <div className={styles.laneTop}>
                  <span className={styles.laneTag}>Advisory</span>
                  <span className={styles.monoIdx}>LANE B</span>
                </div>
                <h3 className={styles.laneTitle}>Advisory Sprints</h3>
                <p className={styles.laneBody}>
                  Short, focused engagements for 0-to-1 builds, workflow
                  redesigns, or setting up practical AI systems for your team.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Succinct #contact Embedded Record of Truth AI Chat */}
        <section id="contact" className={styles.contactSection}>
          <div className={styles.container}>
            <div className={styles.contactShell}>
              <div className={styles.contactHead}>
                <h2 className={styles.contactTitle}>
                  Ask my AI&mdash;or email me.
                </h2>
                <a
                  href="mailto:hello@example.com"
                  className={styles.contactEmailLink}
                >
                  Email Oscar &rarr;
                </a>
              </div>

              <div
                ref={inlineThreadRef}
                className={styles.inlineThread}
                aria-live="polite"
                aria-label="Record of Truth embedded chat"
              >
                {inlineMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={
                      msg.role === "user"
                        ? styles.bubbleUser
                        : styles.bubbleBot
                    }
                  >
                    <p>{msg.text}</p>
                    {msg.action &&
                      (msg.action.href ? (
                        <Link
                          href={msg.action.href}
                          className={styles.chatActionLink}
                        >
                          {msg.action.label}
                        </Link>
                      ) : msg.action.sectionId ? (
                        <button
                          type="button"
                          className={styles.chatActionLink}
                          onClick={() =>
                            jumpToSection(msg.action!.sectionId!)
                          }
                        >
                          {msg.action.label}
                        </button>
                      ) : null)}
                  </div>
                ))}
              </div>

              <div className={styles.quickChips}>
                <button
                  type="button"
                  className={styles.quickChip}
                  onClick={() =>
                    sendToInline(
                      "Can I paste a job description to see if Oscar is a good fit?",
                    )
                  }
                >
                  Check JD fit
                </button>
                <button
                  type="button"
                  className={styles.quickChip}
                  onClick={() => sendToInline("Can you share Oscar’s resume?")}
                >
                  Get resume
                </button>
                <button
                  type="button"
                  className={styles.quickChip}
                  onClick={() =>
                    sendToInline(
                      "Tell me a deeper story behind Unified Queue.",
                    )
                  }
                >
                  Project deep dive
                </button>
              </div>

              <form
                className={styles.inlineForm}
                onSubmit={handleInlineSubmit}
              >
                <input
                  type="text"
                  className={styles.inlineInput}
                  value={inlineInput}
                  onChange={(e) => setInlineInput(e.target.value)}
                  placeholder="Ask about a project, request a resume, or paste a JD…"
                  aria-label="Ask Oscar's Record of Truth AI"
                />
                <button type="submit" className={styles.inlineSubmit}>
                  Send
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Colophon */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerInner}>
            <span className={styles.colophon}>
              &copy; 2026 Oscar Medina &middot; Built with AI. Stood behind by a
              human.
            </span>
            <div className={styles.footerLinks}>
              <a href="mailto:hello@example.com" className={styles.footerLink}>
                Email
              </a>
              <a href="#system" className={styles.footerLink}>
                Back to top &uarr;
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Projects Slide-Out Drawer */}
      {isProjectsOpen && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setIsProjectsOpen(false)}
        >
          <nav
            className={styles.projectsDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="All Projects"
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.drawerHeader}>
              <span className={styles.monoIdx}>
                PROJECTS &middot; {STUDIO_PROJECTS.length} ENTRIES
              </span>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setIsProjectsOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.projectsDrawerList}>
              {STUDIO_PROJECTS.map((project) => (
                <Link
                  key={project.id}
                  href={`/labs/01-warm-editorial/projects/${project.id}`}
                  className={styles.drawerProjectRow}
                  onClick={() => setIsProjectsOpen(false)}
                >
                  <span className={styles.monoIdx}>{project.index}</span>
                  <div className={styles.drawerProjectMain}>
                    <span className={styles.drawerProjectTitle}>
                      {project.shortLabel}
                    </span>
                    <span className={styles.drawerProjectSub}>
                      {project.title}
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

      {/* 60-Second Recruiter Pitch Modal */}
      {isPitchOpen && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setIsPitchOpen(false)}
        >
          <section
            className={styles.swissModal}
            role="dialog"
            aria-modal="true"
            aria-label="60-Second Pitch"
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.modalKicker}>
                  <span>60-SEC PITCH</span> &middot; EXECUTIVE SUMMARY
                </p>
                <h2 className={styles.modalTitle}>Why talk to Oscar</h2>
              </div>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setIsPitchOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.pitchRows}>
              <div className={styles.pitchRow}>
                <span className={styles.modalLabel}>01 &middot; Who</span>
                <p className={styles.modalBody}>
                  <strong>Oscar Medina</strong> — Senior Product &amp;
                  Experience Lead with 10+ years taking complex products from 0
                  to 1. Looking for Principal or Lead roles where I can set
                  direction and still build hands-on.
                </p>
              </div>
              <div className={styles.pitchRow}>
                <span className={styles.modalLabel}>02 &middot; Proof</span>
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
              <div className={styles.pitchRow}>
                <span className={styles.modalLabel}>03 &middot; Logistics</span>
                <p className={styles.modalBody}>
                  US-based (Remote or Hybrid) &middot; Open to full-time &amp;
                  focused advisory sprints &middot; Resume ready on request.
                </p>
              </div>
            </div>

            <footer className={styles.modalFooter}>
              <a
                href="mailto:hello@example.com?subject=15-min%20intro%20call%20%E2%80%94%20Oscar%20Medina"
                className={styles.primaryBtn}
              >
                Email Oscar &rarr;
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

      {/* Self-Contained Hideable Floating Record of Truth Chat Drawer */}
      {!isDrawerOpen ? (
        <button
          type="button"
          className={styles.floatingLauncher}
          onClick={() => setIsDrawerOpen(true)}
          aria-label="Open Record of Truth AI chat"
        >
          <span className={styles.launcherDot} aria-hidden="true" />
          <span>Ask Oscar’s AI</span>
        </button>
      ) : (
        <aside
          className={styles.floatingDrawer}
          role="dialog"
          aria-label="Record of Truth AI Assistant"
        >
          <header className={styles.floatingDrawerHead}>
            <div>
              <p className={styles.floatingKicker}>RECORD OF TRUTH &middot; AI</p>
              <h2 className={styles.floatingTitle}>Ask Oscar’s Wiki</h2>
            </div>
            <button
              type="button"
              className={styles.floatingHideBtn}
              onClick={() => setIsDrawerOpen(false)}
              aria-label="Hide chat drawer"
            >
              Hide &times;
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
                {msg.contextLabel && (
                  <span className={styles.floatingContextTag}>
                    {msg.contextLabel}
                  </span>
                )}
                <p>{msg.text}</p>
                {msg.action &&
                  (msg.action.href ? (
                    <Link
                      href={msg.action.href}
                      className={styles.chatActionLink}
                      onClick={() => setIsDrawerOpen(false)}
                    >
                      {msg.action.label}
                    </Link>
                  ) : msg.action.sectionId ? (
                    <button
                      type="button"
                      className={styles.chatActionLink}
                      onClick={() => jumpToSection(msg.action!.sectionId!)}
                    >
                      {msg.action.label}
                    </button>
                  ) : null)}
              </div>
            ))}
          </div>

          <div className={styles.floatingChips}>
            <button
              type="button"
              className={styles.floatingChip}
              onClick={() =>
                sendToDrawer(
                  "Can I paste a job description to see if Oscar is a good fit?",
                )
              }
            >
              Check JD fit
            </button>
            <button
              type="button"
              className={styles.floatingChip}
              onClick={() => sendToDrawer("Can you share Oscar’s resume?")}
            >
              Get resume
            </button>
            <button
              type="button"
              className={styles.floatingChip}
              onClick={() =>
                sendToDrawer("Tell me about Unified Queue.")
              }
            >
              Unified Queue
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
              placeholder="Ask anything or paste a JD…"
              aria-label="Message Record of Truth AI"
            />
            <button type="submit" className={styles.floatingSubmit}>
              Send
            </button>
          </form>
        </aside>
      )}
    </div>
  );
}
