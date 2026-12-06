"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  CivicModernWebGL,
  type CivicCapabilityId,
  type CivicProject,
} from "./CivicModernWebGL";
import styles from "./civic-modern.module.css";

interface CivicModernExperienceProps {
  fontClassName: string;
}

interface CivicCapability {
  id: CivicCapabilityId;
  index: string;
  title: string;
  summary: string;
}

interface ChatMessage {
  id: number;
  role: "bot" | "user";
  text: string;
  action?: {
    label: string;
    projectSlug?: string;
    sectionId?: string;
  };
}

const CAPABILITIES: CivicCapability[] = [
  {
    id: "product-direction",
    index: "01",
    title: "Product direction",
    summary: "Decide what to build. Cut the rest.",
  },
  {
    id: "hands-on-craft",
    index: "02",
    title: "Prototyping",
    summary: "Build working software early.",
  },
  {
    id: "ai-workflows",
    index: "03",
    title: "AI workflows",
    summary: "Practical AI systems that save time.",
  },
  {
    id: "zero-to-one",
    index: "04",
    title: "0 to 1",
    summary: "Take an idea from sketch to launch.",
  },
];

const PROJECTS: CivicProject[] = [
  {
    slug: "meridian-workspace",
    index: "01",
    tier: "flagship",
    year: "2025",
    category: "Redesign",
    title: "Six tools down to one",
    shortLabel: "Unified Queue",
    role: "Lead Product & Design",
    summary: "Replaced six disconnected tabs with one daily queue.",
    capabilities: ["product-direction", "hands-on-craft"],
    hubLoop: {
      contextIn:
        "Pulled user-interview notes and recurring friction patterns from the central record.",
      learningsBack:
        "Fed back a reusable queue-and-drawer UX pattern for future builds.",
    },
    caseStudy: {
      before:
        "Routine daily reviews were spread across six tabs, spreadsheets, and Slack threads. New hires took weeks to learn the steps.",
      after:
        "One prioritized daily queue with plain-English statuses and a quick side drawer. Everything needed for a decision sits in one place.",
      owned: [
        "User interviews and workflow audit",
        "Working prototype tested with early teams",
        "Rollout plan with engineering",
      ],
      outcome:
        "Cut daily review time in half across 120+ staff and reduced routine support tickets.",
    },
    guidePrompt: "What did Oscar do on Unified Queue?",
    guideReply:
      "Unified Queue consolidated a 6-tab operations workflow into one prioritized daily queue. Oscar led the interviews, built the working prototype, and shipped the rollout with engineering—cutting daily review time in half across 120+ staff.",
  },
  {
    slug: "atelier-guide",
    index: "02",
    tier: "flagship",
    year: "2025",
    category: "AI Product",
    title: "Page-aware AI guide",
    shortLabel: "AI Guide",
    role: "Product & Builder",
    summary:
      "A hideable guide that knows what you’re viewing and links to real proof.",
    capabilities: ["ai-workflows", "hands-on-craft"],
    hubLoop: {
      contextIn:
        "Grounded directly in the central record of truth so answers stay accurate.",
      learningsBack:
        "Established voice rules and jump-link patterns reused across every site.",
    },
    caseStudy: {
      before:
        "Standard chat pop-ups interrupted readers, gave vague generic replies, and had no awareness of the page.",
      after:
        "A quiet, hideable guide tied directly to the page context—short answers paired with one-click links to real evidence.",
      owned: [
        "Interaction model and hideable UI",
        "Context-aware prompts and jump links",
        "Working prototype and answer testing",
      ],
      outcome:
        "Visitors got tailored answers in seconds without cluttering the reading experience.",
    },
    guidePrompt: "How did Oscar build the AI Guide?",
    guideReply:
      "AI Guide stays hidden by default, grounds every answer in structured wiki context, and links readers straight to verified project dossiers instead of generic chat walls.",
  },
  {
    slug: "northstar-launch",
    index: "03",
    tier: "flagship",
    year: "2024",
    category: "0 to 1",
    title: "v1 shipped on time",
    shortLabel: "v1 Launch",
    role: "Founding Product Partner",
    summary: "Trimmed a wide concept into one clean v1 and got it live.",
    capabilities: ["zero-to-one", "product-direction"],
    hubLoop: {
      contextIn:
        "Started from a shared 0-to-1 scoping template and decision log in the hub.",
      learningsBack:
        "Captured weekly launch checklists and onboarding lessons back into the wiki.",
    },
    caseStudy: {
      before:
        "An early idea had twenty possible features, shifting specs, and a tight window to prove customer demand.",
      after:
        "A focused v1 built around one core user loop—prototyped in week 2 and shipped on schedule with weekly updates.",
      owned: [
        "Cut scope to the single core loop",
        "Clickable prototype for early customer calls",
        "Weekly shipping cadence with the team",
      ],
      outcome: "Shipped in 8 weeks with 14 early design partners.",
    },
    guidePrompt: "Tell me about the v1 Launch project.",
    guideReply:
      "On v1 Launch, Oscar trimmed a 20-feature concept down to one essential user loop, prototyped in week 2, and shipped v1 in 8 weeks with 14 early design partners.",
  },
  {
    slug: "clarity-sprint",
    index: "04",
    tier: "archive",
    year: "2025",
    category: "Advisory",
    title: "Two-week roadmap reset",
    shortLabel: "Roadmap Reset",
    role: "Advisor",
    summary: "Turned three competing plans into one clear quarterly list.",
    capabilities: ["product-direction"],
    hubLoop: {
      contextIn:
        "Synthesized stakeholder notes and prior roadmap attempts into one brief.",
      learningsBack:
        "Saved a repeatable 2-week alignment playbook to the central wiki.",
    },
    caseStudy: {
      before:
        "Product, design, and engineering were pulling toward three different quarterly goals.",
      after:
        "One plain-English quarterly plan with named owners and clear cut lines.",
      owned: [
        "Leadership working sessions",
        "One-page quarterly plan with clear owners",
      ],
      outcome: "Team exited with one shared plan and calmer weeks.",
    },
    guidePrompt: "What was the Roadmap Reset?",
    guideReply:
      "A two-week advisory sprint that turned three competing departmental plans into a single plain-English quarterly roadmap with named owners and explicit cut lines.",
  },
  {
    slug: "executive-briefing-suite",
    index: "05",
    tier: "archive",
    year: "2024",
    category: "Reporting",
    title: "Two-minute weekly briefs",
    shortLabel: "Weekly Briefs",
    role: "Product & UX",
    summary: "Replaced raw spreadsheet exports with a clean weekly summary.",
    capabilities: ["hands-on-craft", "product-direction"],
    hubLoop: {
      contextIn:
        "Pulled live project status directly from the central record of truth.",
      learningsBack:
        "Automated weekly synthesis so updates stayed current with zero manual copy-paste.",
    },
    caseStudy: {
      before:
        "Leadership spent hours reading raw tables before every weekly review.",
      after:
        "A scannable two-minute visual brief with takeaways up top and raw data one click away.",
      owned: [
        "Redesigned layout around decisions, not raw rows",
        "Tested drafts in live weekly meetings",
      ],
      outcome: "Meetings shifted from decoding charts to making decisions.",
    },
    guidePrompt: "Tell me about Weekly Briefs.",
    guideReply:
      "Weekly Briefs replaced sprawling spreadsheet exports with a two-minute decision-first executive summary synced directly from live project status.",
  },
  {
    slug: "agentic-ops-playbook",
    index: "06",
    tier: "archive",
    year: "2025",
    category: "AI Systems",
    title: "Internal AI review workflow",
    shortLabel: "AI Ops",
    role: "Systems & UX",
    summary: "Reusable AI prep templates with human review built in.",
    capabilities: ["ai-workflows", "zero-to-one"],
    hubLoop: {
      contextIn:
        "Connected AI workflows directly to structured team docs instead of blank prompts.",
      learningsBack:
        "Turned working templates into shared living standards in the hub.",
    },
    caseStudy: {
      before:
        "Ad-hoc AI drafts produced uneven output that took longer to clean up than write from scratch.",
      after:
        "Structured templates grounded in shared context with crisp human review gates.",
      owned: [
        "Reusable templates and review checks",
        "Simple interface for non-technical teammates",
      ],
      outcome: "Cut prep time while keeping the quality bar high.",
    },
    guidePrompt: "How did Oscar design AI Ops?",
    guideReply:
      "AI Ops pairs structured team context with reusable prep templates and explicit human review gates—automating monotony while keeping humans accountable for final calls.",
  },
  {
    slug: "onboarding-renewal",
    index: "07",
    tier: "archive",
    year: "2024",
    category: "Onboarding",
    title: "Two-minute first run",
    shortLabel: "Onboarding",
    role: "Product Lead",
    summary: "Cut a 12-field setup form so new users saw value right away.",
    capabilities: ["hands-on-craft", "zero-to-one"],
    hubLoop: {
      contextIn:
        "Used activation drop-off notes from prior launches stored in the hub.",
      learningsBack:
        "Added first-run defaults checklist to the central knowledge base.",
    },
    caseStudy: {
      before:
        "New signups hit a 12-field configuration form before ever seeing the product.",
      after:
        "A two-step start with smart defaults so people experienced the product immediately.",
      owned: [
        "Drop-off audit and new two-step start",
        "Smart defaults so optional settings stay out of the way",
      ],
      outcome: "More users reached their first real win on day one.",
    },
    guidePrompt: "Tell me about the Onboarding renewal.",
    guideReply:
      "Onboarding trimmed a 12-field configuration wall down to a two-step start with smart defaults so new users experienced real product value in under two minutes.",
  },
  {
    slug: "multi-team-design-foundation",
    index: "08",
    tier: "archive",
    year: "2023",
    category: "Systems",
    title: "15-component UI kit",
    shortLabel: "UI Kit",
    role: "Lead Partner",
    summary:
      "Shared building blocks that kept three teams looking like one product.",
    capabilities: ["hands-on-craft", "product-direction"],
    hubLoop: {
      contextIn: "Cataloged recurring UI patterns across projects in the hub.",
      learningsBack:
        "Kept component docs synced automatically as squads shipped updates.",
    },
    caseStudy: {
      before:
        "Three product squads were rebuilding buttons, tables, and spacing from scratch every sprint.",
      after:
        "Fifteen solid, accessible building blocks with short docs teams actually read.",
      owned: [
        "15 core components built with engineering",
        "Short, practical docs teams actually used",
      ],
      outcome: "Products felt unified and squads shipped faster.",
    },
    guidePrompt: "Tell me about the UI Kit project.",
    guideReply:
      "UI Kit delivered 15 accessible, production-tested building blocks with concise documentation so three product squads shipped cohesive software faster.",
  },
];

const CAREER_RECORD = [
  {
    period: "Now",
    role: "Product Lead & Independent Advisor",
    detail:
      "Helping teams simplify messy products, prototype fast, and build practical AI workflows.",
  },
  {
    period: "Previously",
    role: "Principal Product & Experience Lead",
    detail:
      "Led 0-to-1 launches and unified multi-tool internal platforms across product and engineering.",
  },
  {
    period: "Earlier",
    role: "Senior Product Builder",
    detail:
      "Wore multiple hats across strategy, UX, and hands-on shipping on small, high-output teams.",
  },
];

function resolveRecordOfTruthReply(rawInput: string): {
  text: string;
  action?: ChatMessage["action"];
} {
  const input = rawInput.toLowerCase();

  for (const project of PROJECTS) {
    if (
      input.includes(project.slug) ||
      input.includes(project.shortLabel.toLowerCase()) ||
      input.includes(project.title.toLowerCase())
    ) {
      return {
        text: project.guideReply,
        action: {
          label: `Open Dossier ${project.index}`,
          projectSlug: project.slug,
        },
      };
    }
  }

  if (/\b(jd|job description|fit|role|hiring|recruiter)\b/.test(input)) {
    return {
      text: "Paste any job description or role summary right here. Oscar is strongest in Principal/Lead product roles and 0-to-1 advisory sprints where strategy, hands-on prototyping, and structured AI workflows all matter.",
      action: { label: "Jump to Engagement", sectionId: "engagement" },
    };
  }

  if (/\b(resume|cv|pdf|background|career|experience)\b/.test(input)) {
    return {
      text: "Oscar brings 10+ years taking complex products from 0 to 1—bridging product direction, prototyping, and AI workflows. Email hello@example.com for the latest PDF resume, or review his structured career record in Chapter III.",
      action: { label: "Jump to Background", sectionId: "background" },
    };
  }

  if (/\b(record of truth|system|wiki|hub|dome|how)\b/.test(input)) {
    return {
      text: "Oscar keeps one living Record of Truth—always-current notes, decisions, and reusable patterns. Every project draws structured context from the center and feeds learnings back so each new build compounds.",
      action: { label: "Inspect Chapter I", sectionId: "system" },
    };
  }

  if (/\b(email|contact|call|meet|intro|reach)\b/.test(input)) {
    return {
      text: "You can email Oscar directly at hello@example.com for full-time roles or focused advisory sprints. US-based (Remote or Hybrid), open to a 15-minute intro call.",
      action: { label: "Jump to Contact", sectionId: "contact" },
    };
  }

  return {
    text: "I’m grounded in Oscar’s central Record of Truth across 8 shipped projects, his 4 core capabilities, and his career record. Ask about Unified Queue, AI Guide, v1 Launch, request his resume, or paste a job description to check fit.",
    action: { label: "Explore Dossier 01", projectSlug: "meridian-workspace" },
  };
}

export function CivicModernExperience({
  fontClassName,
}: CivicModernExperienceProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeCapability, setActiveCapability] =
    useState<CivicCapabilityId | null>(null);
  const [dossierProject, setDossierProject] = useState<CivicProject | null>(
    null,
  );
  const [isDossiersDrawerOpen, setIsDossiersDrawerOpen] = useState(false);

  // Embedded #contact Record of Truth state
  const [embeddedInput, setEmbeddedInput] = useState("");
  const [embeddedMessages, setEmbeddedMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "bot",
      text: "I’m Oscar’s Record of Truth—grounded in the structured wiki behind his work. Ask about any project, grab his resume, or paste a job description to check fit.",
    },
  ]);

  // Standalone hideable floating Record of Truth drawer state
  const [isFloatingOpen, setIsFloatingOpen] = useState(false);
  const [floatingContext, setFloatingContext] = useState(
    "Record of Truth · Live Index",
  );
  const [floatingInput, setFloatingInput] = useState("");
  const [floatingMessages, setFloatingMessages] = useState<ChatMessage[]>([
    {
      id: 10,
      role: "bot",
      text: "Record of Truth ready. Ask about any of the 8 orbiting dossiers, check role fit, or request Oscar’s resume.",
    },
  ]);

  const floatingThreadRef = useRef<HTMLDivElement | null>(null);
  const embeddedThreadRef = useRef<HTMLDivElement | null>(null);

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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDossierProject(null);
        setIsDossiersDrawerOpen(false);
        setIsFloatingOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (floatingThreadRef.current) {
      floatingThreadRef.current.scrollTop =
        floatingThreadRef.current.scrollHeight;
    }
  }, [floatingMessages, isFloatingOpen]);

  useEffect(() => {
    if (embeddedThreadRef.current) {
      embeddedThreadRef.current.scrollTop =
        embeddedThreadRef.current.scrollHeight;
    }
  }, [embeddedMessages]);

  const sendEmbeddedMessage = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const reply = resolveRecordOfTruthReply(trimmed);
    const now = Date.now();
    setEmbeddedMessages((prev) => [
      ...prev,
      { id: now, role: "user", text: trimmed },
      {
        id: now + 1,
        role: "bot",
        text: reply.text,
        ...(reply.action ? { action: reply.action } : {}),
      },
    ]);
  }, []);

  const sendFloatingMessage = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const reply = resolveRecordOfTruthReply(trimmed);
    const now = Date.now();
    setFloatingMessages((prev) => [
      ...prev,
      { id: now, role: "user", text: trimmed },
      {
        id: now + 1,
        role: "bot",
        text: reply.text,
        ...(reply.action ? { action: reply.action } : {}),
      },
    ]);
  }, []);

  const wakeFloatingAI = useCallback(
    (prompt: string, contextLabel: string) => {
      setFloatingContext(contextLabel);
      setIsFloatingOpen(true);
      sendFloatingMessage(prompt);
    },
    [sendFloatingMessage],
  );

  const handleChatAction = useCallback((action: ChatMessage["action"]) => {
    if (!action) return;
    if (action.projectSlug) {
      const found = PROJECTS.find((p) => p.slug === action.projectSlug);
      if (found) {
        setDossierProject(found);
      }
      return;
    }
    if (action.sectionId) {
      document
        .getElementById(action.sectionId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleEmbeddedSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!embeddedInput.trim()) return;
    sendEmbeddedMessage(embeddedInput);
    setEmbeddedInput("");
  };

  const handleFloatingSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!floatingInput.trim()) return;
    sendFloatingMessage(floatingInput);
    setFloatingInput("");
  };

  const activeCapabilityObj =
    CAPABILITIES.find((c) => c.id === activeCapability) ?? null;

  return (
    <div className={`${styles.page} ${fontClassName}`}>
      {/* Crimson scroll progress hairline */}
      <div className={styles.progressTrack} aria-hidden="true">
        <div
          className={styles.progressFill}
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Lab utility bar */}
      <div className={styles.utilityBar}>
        <div className={styles.utilityInner}>
          <Link href="/labs" className={styles.utilityBack}>
            &larr; All Labs
          </Link>
          <span className={styles.utilityLabel}>
            08 / 10 &middot; Civic Modern
          </span>
        </div>
      </div>

      {/* Crisp Executive Masthead */}
      <header className={styles.masthead}>
        <div className={styles.mastheadInner}>
          <a href="#top" className={styles.wordmark}>
            <span className={styles.wordmarkName}>Oscar Medina</span>
            <span className={styles.wordmarkSeal}>Record of Truth</span>
          </a>

          <nav className={styles.navLinks} aria-label="Chapters">
            <a href="#system" className={styles.navLink}>
              I &middot; System
            </a>
            <a href="#capabilities" className={styles.navLink}>
              II &middot; Capabilities
            </a>
            <a href="#background" className={styles.navLink}>
              III &middot; Background
            </a>
            <a href="#engagement" className={styles.navLink}>
              IV &middot; Engagement
            </a>
          </nav>

          <div className={styles.mastheadActions}>
            <a href="#contact" className={styles.contactAnchor}>
              Contact
            </a>
            <button
              type="button"
              className={styles.dossiersBtn}
              onClick={() => setIsDossiersDrawerOpen(true)}
              aria-expanded={isDossiersDrawerOpen}
            >
              <span>Dossiers</span>
              <span className={styles.dossiersCount}>08</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* High-Authority Editorial Hero */}
        <div className={styles.container}>
          <section className={styles.hero}>
            <div className={styles.heroRuleBar}>
              <span className={styles.heroStatus}>
                <span className={styles.statusSquare} aria-hidden="true" />
                Open to Full-Time &amp; Advisory
              </span>
              <span className={styles.heroEdition}>
                US-Based &middot; Remote / Hybrid
              </span>
            </div>

            <div className={styles.heroGrid}>
              <div className={styles.heroCopy}>
                <h1 className={styles.heroTitle}>
                  Good structure makes{" "}
                  <span className={styles.heroItalic}>
                    hard work look easy.
                  </span>
                </h1>

                <p className={styles.heroLead}>
                  I’m Oscar Medina. I pair decisive product direction with
                  structured AI systems to turn complex, open-ended problems
                  into software people actually trust and use.
                </p>

                <div className={styles.heroActions}>
                  <a href="#system" className={styles.primaryBtn}>
                    Inspect Chapter I &darr;
                  </a>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() =>
                      wakeFloatingAI(
                        "Give me a 60-second executive summary of Oscar Medina.",
                        "Executive Summary",
                      )
                    }
                  >
                    Ask Record of Truth
                  </button>
                </div>

                <div className={styles.heroFacts}>
                  <div>
                    <span className={styles.heroFactLabel}>Focus</span>
                    <span className={styles.heroFactValue}>
                      0-to-1 &amp; AI Systems
                    </span>
                  </div>
                  <div>
                    <span className={styles.heroFactLabel}>Experience</span>
                    <span className={styles.heroFactValue}>
                      10+ Years Shipping
                    </span>
                  </div>
                  <div>
                    <span className={styles.heroFactLabel}>Archive</span>
                    <span className={styles.heroFactValue}>
                      08 Live Dossiers
                    </span>
                  </div>
                </div>
              </div>

              <figure className={styles.portraitPlate}>
                <div className={styles.portraitFrame}>
                  <Image
                    src="/images/placeholder-portrait.jpg"
                    alt="Editorial portrait of Oscar Medina"
                    fill
                    priority
                    sizes="(max-width: 960px) 100vw, 420px"
                    className={styles.portraitImg}
                  />
                </div>
                <figcaption className={styles.portraitCaption}>
                  <span>Plate I &middot; Oscar Medina</span>
                  <span className={styles.portraitCaptionAccent}>
                    Product &amp; AI Systems
                  </span>
                </figcaption>
              </figure>
            </div>
          </section>

          {/* CHAPTER I · The System */}
          <section id="system" className={styles.chapter}>
            <div className={styles.chapterHeader}>
              <div>
                <p className={styles.chapterKicker}>
                  <span className={styles.chapterRuleDash} aria-hidden="true" />
                  Chapter I &middot; The System
                </p>
                <h2 className={styles.chapterTitle}>
                  One living record of truth.{" "}
                  <span className={styles.heroItalic}>
                    Every project builds off it.
                  </span>
                </h2>
              </div>
              <p className={styles.chapterSub}>
                Select any orbiting project on the meridian dome to inspect its
                dossier—or tap the central keystone to pulse the system and talk
                directly to my Record of Truth AI.
              </p>
            </div>

            <CivicModernWebGL
              projects={PROJECTS}
              activeCapability={activeCapability}
              capabilityLabel={activeCapabilityObj?.title ?? null}
              onClearCapability={() => setActiveCapability(null)}
              onOpenDetails={(project) => setDossierProject(project)}
              onAskAI={wakeFloatingAI}
            />
          </section>
        </div>

        {/* Monumental Crimson-Ruled Divider 1 — David Epstein */}
        <figure className={styles.quoteDivider}>
          <div className={styles.quoteInner}>
            <span className={styles.quoteTag}>Principle I &middot; Structure</span>
            <blockquote className={styles.quoteText}>
              “AI systems are like savants. They need stable structures and
              narrow worlds.”
            </blockquote>
            <figcaption className={styles.quoteCite}>
              &mdash; David Epstein, <em>Range</em>
            </figcaption>
          </div>
        </figure>

        {/* CHAPTER II · Capabilities */}
        <div className={styles.container}>
          <section id="capabilities" className={styles.chapter}>
            <div className={styles.chapterHeader}>
              <div>
                <p className={styles.chapterKicker}>
                  <span className={styles.chapterRuleDash} aria-hidden="true" />
                  Chapter II &middot; Capabilities
                </p>
                <h2 className={styles.chapterTitle}>
                  The history of computing has been one of abstraction.{" "}
                  <span className={styles.heroItalic}>
                    AI is the next level.
                  </span>
                </h2>
              </div>
              <p className={styles.chapterSub}>
                It lets you zoom out and go wide. Select any capability below to
                filter the 3D meridian dome and highlight the dossiers that
                prove it.
              </p>
            </div>

            <div className={styles.capGrid}>
              {CAPABILITIES.map((cap) => {
                const isActive = activeCapability === cap.id;
                const count = PROJECTS.filter((p) =>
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
                      setActiveCapability(next);
                      if (next) {
                        document
                          .getElementById("system")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                  >
                    <div className={styles.capTop}>
                      <span className={styles.capIndex}>{cap.index}</span>
                      <span className={styles.capCount}>
                        {count} dossiers
                      </span>
                    </div>
                    <h3 className={styles.capTitle}>{cap.title}</h3>
                    <p className={styles.capSummary}>{cap.summary}</p>
                    <span className={styles.capCue}>
                      {isActive
                        ? "Active on dome · Click to clear"
                        : "Filter Chapter I dome →"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Monumental Crimson-Ruled Divider 2 — Teddy Schoenfeld */}
        <figure className={styles.quoteDivider}>
          <div className={styles.quoteInner}>
            <span className={styles.quoteTag}>Principle II &middot; Range</span>
            <blockquote className={styles.quoteText}>
              “In a future where AI handles going deep, the humans who are best
              equipped to go wide—the generalists—will win.”
            </blockquote>
            <figcaption className={styles.quoteCite}>
              &mdash; Teddy Schoenfeld
            </figcaption>
          </div>
        </figure>

        {/* CHAPTER III · Background */}
        <div className={styles.container}>
          <section id="background" className={styles.chapter}>
            <div className={styles.chapterHeader}>
              <div>
                <p className={styles.chapterKicker}>
                  <span className={styles.chapterRuleDash} aria-hidden="true" />
                  Chapter III &middot; Background
                </p>
                <h2 className={styles.chapterTitle}>
                  Built close to the product.{" "}
                  <span className={styles.heroItalic}>
                    Accountable for the result.
                  </span>
                </h2>
              </div>
              <p className={styles.chapterSub}>
                A decade working at the intersection of product direction,
                hands-on design, and engineering execution.
              </p>
            </div>

            <div className={styles.backgroundGrid}>
              <div className={styles.bioColumn}>
                <p className={styles.bioLead}>
                  I’m Oscar Medina. I’ve spent the last decade helping teams
                  turn messy, open-ended problems into simple software people
                  actually like using.
                </p>
                <p className={styles.bioParagraph}>
                  I like working close to the product—talking to users,
                  prototyping early, and building clean systems that make hard
                  work feel easy. Most of my best work happens in the space
                  between product direction, design, and engineering.
                </p>
                <p className={styles.bioAccountability}>
                  I use AI heavily, and I never blame it when something misses.
                  Stand by your work—humans stay responsible.
                </p>
              </div>

              <div
                className={styles.careerPanel}
                aria-label="Structured career record"
              >
                <div className={styles.careerPanelHeader}>
                  <span>Career Record</span>
                  <span>10+ Years</span>
                </div>
                {CAREER_RECORD.map((entry) => (
                  <div key={entry.period} className={styles.careerRow}>
                    <span className={styles.careerPeriod}>{entry.period}</span>
                    <div>
                      <h3 className={styles.careerRole}>{entry.role}</h3>
                      <p className={styles.careerDetail}>{entry.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Monumental Crimson-Ruled Divider 3 — Sam Altman */}
        <figure className={styles.quoteDivider}>
          <div className={styles.quoteInner}>
            <span className={styles.quoteTag}>Principle III &middot; Agency</span>
            <blockquote className={styles.quoteText}>
              “Become high agency, get good at generating ideas, be very
              resilient, be very adaptable to a rapidly changing world.”
            </blockquote>
            <figcaption className={styles.quoteCite}>
              &mdash; Sam Altman
            </figcaption>
          </div>
        </figure>

        {/* CHAPTER IV · Engagement */}
        <div className={styles.container}>
          <section id="engagement" className={styles.chapter}>
            <div className={styles.chapterHeader}>
              <div>
                <p className={styles.chapterKicker}>
                  <span className={styles.chapterRuleDash} aria-hidden="true" />
                  Chapter IV &middot; Engagement
                </p>
                <h2 className={styles.chapterTitle}>
                  Two clear ways to work together.
                </h2>
              </div>
              <p className={styles.chapterSub}>
                High-trust leadership roles and sharp, time-boxed advisory
                sprints—no bloated process layers.
              </p>
            </div>

            <div className={styles.engagementGrid}>
              <article className={styles.engagementCard}>
                <p className={styles.engagementTag}>Lane 01 &middot; Full-Time</p>
                <h3 className={styles.engagementTitle}>
                  Principal / Lead Product Roles
                </h3>
                <p className={styles.engagementText}>
                  Small, high-trust teams where I can set product direction,
                  prototype hands-on, and ship without layers of politics.
                </p>
                <span className={styles.engagementMeta}>
                  US-Based &middot; Remote or Hybrid
                </span>
              </article>

              <article className={styles.engagementCard}>
                <p className={styles.engagementTag}>Lane 02 &middot; Advisory</p>
                <h3 className={styles.engagementTitle}>Focused Sprints</h3>
                <p className={styles.engagementText}>
                  Short engagements for 0-to-1 builds, workflow redesigns, or
                  setting up practical AI systems for your team.
                </p>
                <span className={styles.engagementMeta}>
                  2 to 6 Weeks &middot; Clear Deliverables
                </span>
              </article>
            </div>
          </section>

          {/* Succinct #contact Embedded Record of Truth AI */}
          <section id="contact" className={styles.contactSection}>
            <div className={styles.contactBox}>
              <div className={styles.contactTop}>
                <h2 className={styles.contactHeading}>
                  Ask my AI&mdash;or email me directly.
                </h2>
                <a
                  href="mailto:hello@example.com"
                  className={styles.emailLink}
                >
                  Email Oscar &rarr;
                </a>
              </div>

              <div
                ref={embeddedThreadRef}
                className={styles.embeddedThread}
                aria-live="polite"
                aria-label="Embedded Record of Truth chat"
              >
                {embeddedMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={
                      msg.role === "user" ? styles.bubbleUser : styles.bubbleBot
                    }
                  >
                    {msg.text}
                  </div>
                ))}
              </div>

              <div className={styles.chipRow}>
                <button
                  type="button"
                  className={styles.chipBtn}
                  onClick={() =>
                    sendEmbeddedMessage(
                      "Can I paste a job description to check JD fit?",
                    )
                  }
                >
                  Check JD fit
                </button>
                <button
                  type="button"
                  className={styles.chipBtn}
                  onClick={() =>
                    sendEmbeddedMessage("Can you share Oscar’s resume?")
                  }
                >
                  Get resume
                </button>
                <button
                  type="button"
                  className={styles.chipBtn}
                  onClick={() =>
                    sendEmbeddedMessage(
                      "Give me a project deep dive on Unified Queue.",
                    )
                  }
                >
                  Project deep dive
                </button>
              </div>

              <form className={styles.chatForm} onSubmit={handleEmbeddedSubmit}>
                <input
                  type="text"
                  className={styles.chatInput}
                  value={embeddedInput}
                  onChange={(e) => setEmbeddedInput(e.target.value)}
                  placeholder="Ask anything, request a resume, or paste a job description…"
                  aria-label="Ask Oscar's Record of Truth AI"
                />
                <button type="submit" className={styles.chatSubmit}>
                  Send
                </button>
              </form>
            </div>
          </section>
        </div>
      </main>

      {/* Footer Colophon */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span>
            &copy; 2026 Oscar Medina &middot; Built with AI. Stood behind by a
            human.
          </span>
          <div className={styles.footerLinks}>
            <a href="mailto:hello@example.com" className={styles.footerLink}>
              Email
            </a>
            <a href="#system" className={styles.footerLink}>
              Top
            </a>
          </div>
        </div>
      </footer>

      {/* Executive Dossier Modal */}
      {dossierProject && (
        <div
          className={styles.backdrop}
          onClick={() => setDossierProject(null)}
        >
          <section
            className={styles.dossierModal}
            role="dialog"
            aria-modal="true"
            aria-label={`Dossier ${dossierProject.index}: ${dossierProject.title}`}
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.modalKicker}>
                  Dossier {dossierProject.index} &middot;{" "}
                  {dossierProject.category} &middot; {dossierProject.year}
                </p>
                <h2 className={styles.modalTitle}>{dossierProject.title}</h2>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setDossierProject(null)}
              >
                Close
              </button>
            </header>

            <p className={styles.bioParagraph}>{dossierProject.summary}</p>

            <div className={styles.dossierGrid}>
              <div className={styles.dossierBox}>
                <span className={styles.dossierBoxLabel}>Before</span>
                <p className={styles.dossierBoxText}>
                  {dossierProject.caseStudy.before}
                </p>
              </div>
              <div className={styles.dossierBox}>
                <span className={styles.dossierBoxLabel}>After</span>
                <p className={styles.dossierBoxText}>
                  {dossierProject.caseStudy.after}
                </p>
              </div>
            </div>

            <div className={styles.dossierBox}>
              <span className={styles.dossierBoxLabel}>What Oscar Owned</span>
              <ul className={styles.dossierList}>
                {dossierProject.caseStudy.owned.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className={styles.dossierGrid}>
              <div className={styles.dossierBox}>
                <span className={styles.dossierBoxLabel}>Context In</span>
                <p className={styles.dossierBoxText}>
                  {dossierProject.hubLoop.contextIn}
                </p>
              </div>
              <div className={styles.dossierBox}>
                <span className={styles.dossierBoxLabel}>Learnings Back</span>
                <p className={styles.dossierBoxText}>
                  {dossierProject.hubLoop.learningsBack}
                </p>
              </div>
            </div>

            <div className={styles.dossierBox}>
              <span className={styles.dossierBoxLabel}>Outcome</span>
              <p className={styles.dossierBoxText}>
                {dossierProject.caseStudy.outcome}
              </p>
            </div>

            <div className={styles.dossierFooter}>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => {
                  const p = dossierProject;
                  setDossierProject(null);
                  wakeFloatingAI(
                    p.guidePrompt,
                    `Dossier ${p.index} · ${p.shortLabel}`,
                  );
                }}
              >
                Ask AI about this
              </button>

              <Link
                href={`/labs/01-warm-editorial/projects/${dossierProject.slug}`}
                className={styles.primaryBtn}
              >
                Open full case study &rarr;
              </Link>
            </div>
          </section>
        </div>
      )}

      {/* Dossiers 08 Slide-Over Drawer */}
      {isDossiersDrawerOpen && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setIsDossiersDrawerOpen(false)}
        >
          <aside
            className={styles.dossiersDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="All 08 Project Dossiers"
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.modalKicker}>Archive Index</p>
                <h2 className={styles.modalTitle}>08 Project Dossiers</h2>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setIsDossiersDrawerOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.drawerList}>
              {PROJECTS.map((project) => (
                <button
                  key={project.slug}
                  type="button"
                  className={styles.drawerItem}
                  onClick={() => {
                    setIsDossiersDrawerOpen(false);
                    setDossierProject(project);
                  }}
                >
                  <span className={styles.drawerItemMeta}>
                    {project.index} &middot; {project.shortLabel} &middot;{" "}
                    {project.category} ({project.year})
                  </span>
                  <span className={styles.drawerItemTitle}>
                    {project.title}
                  </span>
                  <span className={styles.drawerItemSub}>
                    {project.summary}
                  </span>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Standalone Hideable Floating Record of Truth Drawer */}
      {!isFloatingOpen ? (
        <button
          type="button"
          className={styles.floatingTrigger}
          onClick={() => setIsFloatingOpen(true)}
          aria-label="Open Record of Truth AI"
        >
          <span className={styles.domePulseDot} aria-hidden="true" />
          <span>Record of Truth &middot; AI</span>
        </button>
      ) : (
        <aside
          className={styles.floatingDrawer}
          role="dialog"
          aria-label="Record of Truth AI Assistant"
        >
          <header className={styles.floatingHeader}>
            <div>
              <h2 className={styles.floatingTitle}>Record of Truth</h2>
              <p className={styles.floatingContext}>{floatingContext}</p>
            </div>
            <button
              type="button"
              className={styles.floatingClose}
              onClick={() => setIsFloatingOpen(false)}
            >
              Hide
            </button>
          </header>

          <div
            ref={floatingThreadRef}
            className={styles.floatingThread}
            aria-live="polite"
          >
            {floatingMessages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.role === "user" ? styles.floatingUser : styles.floatingBot
                }
              >
                <span>{msg.text}</span>
                {msg.action && (
                  <button
                    type="button"
                    className={styles.floatingActionLink}
                    onClick={() => handleChatAction(msg.action)}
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
              onClick={() => sendFloatingMessage("Check JD fit")}
            >
              Check JD fit
            </button>
            <button
              type="button"
              className={styles.floatingChip}
              onClick={() => sendFloatingMessage("Get resume")}
            >
              Get resume
            </button>
            <button
              type="button"
              className={styles.floatingChip}
              onClick={() => sendFloatingMessage("Tell me about Unified Queue")}
            >
              Unified Queue
            </button>
          </div>

          <form className={styles.floatingForm} onSubmit={handleFloatingSubmit}>
            <input
              type="text"
              className={styles.floatingInput}
              value={floatingInput}
              onChange={(e) => setFloatingInput(e.target.value)}
              placeholder="Ask about projects, resume, or fit…"
              aria-label="Message Record of Truth AI"
            />
            <button type="submit" className={styles.floatingSend}>
              Send
            </button>
          </form>
        </aside>
      )}
    </div>
  );
}
