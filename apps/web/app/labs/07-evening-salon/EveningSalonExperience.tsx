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
  EveningSalonWebGL,
  type SalonCapabilityId,
  type SalonProject,
} from "./EveningSalonWebGL";
import styles from "./evening-salon.module.css";

interface EveningSalonExperienceProps {
  fontClassName: string;
}

interface SalonCapability {
  id: SalonCapabilityId;
  index: string;
  title: string;
  summary: string;
}

interface SalonChatMessage {
  id: number;
  role: "bot" | "user";
  text: string;
  action?: {
    label: string;
    projectSlug?: string;
    sectionId?: string;
  };
}

const SALON_CAPABILITIES: SalonCapability[] = [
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

const SALON_PROJECTS: SalonProject[] = [
  {
    id: "meridian-workspace",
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
        "Pulled user-interview notes and recurring friction patterns from the hub.",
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
      "Unified Queue collapsed a 6-tab operations workflow into a single prioritized daily queue with a side drawer—cutting daily review time in half across 120+ staff.",
  },
  {
    id: "atelier-guide",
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
    guidePrompt: "How did Oscar build AI Guide?",
    guideReply:
      "AI Guide stays hidden until invited, grounds every response in Oscar’s structured Record of Truth, and pairs crisp answers with direct links to real case studies.",
  },
  {
    id: "northstar-launch",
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
      "v1 Launch trimmed a sprawling 20-feature concept down to one crisp core loop, tested a live prototype in week 2, and shipped in 8 weeks with 14 design partners.",
  },
  {
    id: "clarity-sprint",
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
    guidePrompt: "What was the Roadmap Reset sprint?",
    guideReply:
      "Roadmap Reset was a focused two-week advisory sprint that unified product, design, and engineering around one plain-English quarterly plan with named owners.",
  },
  {
    id: "executive-briefing-suite",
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
      outcome:
        "Meetings shifted from decoding charts to making decisions.",
    },
    guidePrompt: "Tell me about Weekly Briefs.",
    guideReply:
      "Weekly Briefs replaced dense spreadsheet exports with a scannable two-minute executive summary pulled straight from live project state.",
  },
  {
    id: "agentic-ops-playbook",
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
    guidePrompt: "How does Oscar design AI Ops workflows?",
    guideReply:
      "AI Ops pairs structured team context with reusable prep templates and explicit human review gates—automating monotony while humans keep final judgment.",
  },
  {
    id: "onboarding-renewal",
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
    guidePrompt: "Tell me about the Onboarding project.",
    guideReply:
      "Onboarding stripped a 12-field setup wall down to a two-step start with smart defaults so new users experienced real product value in under two minutes.",
  },
  {
    id: "multi-team-design-foundation",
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
      contextIn:
        "Cataloged recurring UI patterns across projects in the hub.",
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
    guidePrompt: "Tell me about the UI Kit foundation.",
    guideReply:
      "UI Kit aligned three product squads around 15 accessible, well-documented core components so every release felt like one cohesive product.",
  },
];

const CAREER_TIMELINE = [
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

const SALON_PITCH_TEXT = `Hi there,

I'm Oscar Medina — a Senior Product & Experience Lead with 10+ years taking complex products from 0 to 1. I'm open to Principal or Lead roles where I can set direction and still build hands-on.

Two quick examples:
• Consolidated a 6-tool operations workflow into one daily app, cutting team review time in half across 120+ staff.
• Took an AI-assisted customer platform from rough sketch to live launch in 8 weeks with 14 early design partners.

Logistics: US-based (Remote or Hybrid) · Open to full-time or short advisory sprints · Resume ready on request.
Work: https://omedina-web.vercel.app

Have a role or project that fits? Open to a 15-minute intro call this week.
— Oscar`;

function resolveSalonReply(rawInput: string): {
  text: string;
  action?: SalonChatMessage["action"];
} {
  const input = rawInput.trim().toLowerCase();

  for (const project of SALON_PROJECTS) {
    const shortMatch = input.includes(project.shortLabel.toLowerCase());
    const idMatch = input.includes(project.id);
    const titleMatch = project.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4)
      .some((w) => input.includes(w));

    if (shortMatch || idMatch || titleMatch) {
      return {
        text: project.guideReply,
        action: {
          label: `Open Case ${project.index} →`,
          projectSlug: project.id,
        },
      };
    }
  }

  if (/\b(resume|cv|pdf|background)\b/.test(input)) {
    return {
      text: "Oscar’s resume highlights 10+ years leading 0-to-1 launches, simplifying multi-tool operations, and shipping practical AI systems. Email hello@example.com for the latest PDF or check the 60-second pitch in the hero.",
      action: { label: "Jump to About", sectionId: "about" },
    };
  }

  if (/\b(jd|job|fit|role|hire|hiring|recruiter|full-time|advisory)\b/.test(input)) {
    return {
      text: "Paste any job description or role summary right here. Oscar is strongest in Principal / Lead Product & Experience roles and focused 0-to-1 or AI-workflow advisory sprints where he can set direction and build hands-on.",
      action: { label: "See What I’m Looking For", sectionId: "looking-for" },
    };
  }

  if (/\b(record of truth|orrery|system|wiki|tour|connect)\b/.test(input)) {
    return {
      text: "Oscar keeps one always-current Record of Truth at the center of his work. Every project—from Unified Queue to AI Ops—pulls structured context from it and feeds reusable patterns back in so each build compounds.",
      action: { label: "Inspect Unified Queue →", projectSlug: "meridian-workspace" },
    };
  }

  if (/\b(ai|llm|agent|abstraction|blame|responsible)\b/.test(input)) {
    return {
      text: "Oscar treats AI as the next layer of computing abstraction: use it to offload monotony and go wide, ground it in clean structure, and keep humans 100% accountable for taste and final calls.",
      action: { label: "Open AI Ops →", projectSlug: "agentic-ops-playbook" },
    };
  }

  if (/\b(about|bio|who|oscar|career|timeline)\b/.test(input)) {
    return {
      text: "Oscar Medina is a hands-on product generalist who works in the space between product direction, design, and engineering—turning messy, open-ended problems into calm software.",
      action: { label: "Jump to About", sectionId: "about" },
    };
  }

  return {
    text: "I’m grounded in Oscar’s Record of Truth across all 8 projects. Ask about Unified Queue, v1 Launch, AI Ops, request his resume, or paste a job description to check fit.",
    action: { label: "Explore the Orrery", sectionId: "system" },
  };
}

const INITIAL_BOT_MESSAGE: SalonChatMessage = {
  id: 1,
  role: "bot",
  text: "I’m Oscar’s Record of Truth—built on the structured wiki behind his work. Ask about any of the 8 orbiting projects, request his resume, or paste a job description to check fit.",
};

export function EveningSalonExperience({
  fontClassName,
}: EveningSalonExperienceProps) {
  const [selectedCapability, setSelectedCapability] =
    useState<SalonCapabilityId | null>(null);
  const [isProjectsDrawerOpen, setIsProjectsDrawerOpen] = useState(false);
  const [isPitchModalOpen, setIsPitchModalOpen] = useState(false);
  const [activeProjectModal, setActiveProjectModal] =
    useState<SalonProject | null>(null);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Embedded #contact chat state
  const [embeddedMessages, setEmbeddedMessages] = useState<SalonChatMessage[]>([
    INITIAL_BOT_MESSAGE,
  ]);
  const [embeddedInput, setEmbeddedInput] = useState("");

  // Self-contained floating Record of Truth drawer state
  const [isFloatingChatOpen, setIsFloatingChatOpen] = useState(false);
  const [floatingContext, setFloatingContext] = useState<string | null>(null);
  const [floatingMessages, setFloatingMessages] = useState<SalonChatMessage[]>([
    INITIAL_BOT_MESSAGE,
  ]);
  const [floatingInput, setFloatingInput] = useState("");
  const floatingEndRef = useRef<HTMLDivElement | null>(null);

  const selectedCapabilityObj =
    SALON_CAPABILITIES.find((c) => c.id === selectedCapability) ?? null;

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
    const hasOverlay =
      isProjectsDrawerOpen ||
      isPitchModalOpen ||
      Boolean(activeProjectModal) ||
      isFloatingChatOpen;
    if (!hasOverlay) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProjectsDrawerOpen(false);
        setIsPitchModalOpen(false);
        setActiveProjectModal(null);
        setIsFloatingChatOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isProjectsDrawerOpen,
    isPitchModalOpen,
    activeProjectModal,
    isFloatingChatOpen,
  ]);

  useEffect(() => {
    if (isFloatingChatOpen) {
      floatingEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [floatingMessages, isFloatingChatOpen]);

  const sendEmbeddedMessage = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const reply = resolveSalonReply(trimmed);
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
    const reply = resolveSalonReply(trimmed);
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

  const wakeFloatingChat = useCallback(
    (prompt: string, contextLabel?: string) => {
      setFloatingContext(contextLabel ?? "Record of Truth");
      setIsFloatingChatOpen(true);
      sendFloatingMessage(prompt);
    },
    [sendFloatingMessage],
  );

  const handleEmbeddedSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!embeddedInput.trim()) return;
    sendEmbeddedMessage(embeddedInput);
    setEmbeddedInput("");
  };

  const handleFloatingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!floatingInput.trim()) return;
    sendFloatingMessage(floatingInput);
    setFloatingInput("");
  };

  const handleCopyPitch = async () => {
    try {
      await navigator.clipboard.writeText(SALON_PITCH_TEXT);
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2000);
    } catch {
      setCopiedPitch(false);
    }
  };

  const scrollToSection = (sectionId: string) => {
    setIsFloatingChatOpen(false);
    const el = document.getElementById(sectionId);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className={`${styles.salonRoot} ${fontClassName}`}>
      {/* Gilded scroll progress hairline */}
      <div className={styles.progressTrack} aria-hidden="true">
        <div
          className={styles.progressFill}
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Top Lab Bar */}
      <div className={styles.labBar}>
        <div className={styles.labBarInner}>
          <Link href="/labs" className={styles.labBack}>
            &larr; All Labs
          </Link>
          <span className={styles.labMeta}>07 / 10 &middot; Evening Salon</span>
        </div>
      </div>

      {/* Refined Salon Header */}
      <header className={styles.headerWrap}>
        <div className={styles.navInner}>
          <a href="#top" className={styles.wordmark}>
            Oscar Medina
          </a>

          <nav className={styles.navLinks} aria-label="Primary">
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
            <a href="#contact" className={styles.navLinkGold}>
              Contact
            </a>
            <button
              type="button"
              className={styles.projectsBtn}
              onClick={() => setIsProjectsDrawerOpen(true)}
              aria-label="Open projects drawer"
              aria-expanded={isProjectsDrawerOpen}
            >
              <span>Projects</span>
              <span className={styles.monoBadge}>{SALON_PROJECTS.length}</span>
            </button>
          </div>
        </div>
      </header>

      <div className={styles.container}>
        <main id="top">
          {/* Intimate Warm-Dark Salon Hero */}
          <section className={styles.heroSplit}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                <span className={styles.candleDot} aria-hidden="true" />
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
                  onClick={() => setIsPitchModalOpen(true)}
                >
                  60-sec pitch
                </button>
              </div>
            </div>

            <figure className={styles.portraitFigure}>
              <div className={styles.portraitFrame}>
                <div className={styles.portraitImageWrap}>
                  <Image
                    src="/images/evening-salon.jpg"
                    alt="Warm candlelit evening salon portrait atmosphere for Oscar Medina"
                    fill
                    priority
                    sizes="(max-width: 900px) 100vw, 460px"
                    className={styles.portraitImage}
                  />
                  <div className={styles.portraitVignette} aria-hidden="true" />
                </div>
              </div>
              <figcaption className={styles.portraitCaption}>
                PLATE 07 &middot; EVENING SALON &middot; CANDLELIT STUDY
              </figcaption>
            </figure>
          </section>

          {/* 01 · The System — 3D Candlelit Celestial Orrery */}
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
                Select any orbiting work to inspect it—or tap the amber sun at
                center to send a solar flare and talk directly to the AI guide
                grounded in my knowledge base.
              </p>
            </div>

            <EveningSalonWebGL
              projects={SALON_PROJECTS}
              highlightedCapability={selectedCapability}
              capabilityLabel={selectedCapabilityObj?.title ?? null}
              onClearCapability={() => setSelectedCapability(null)}
              onOpenProjectModal={(project) => setActiveProjectModal(project)}
              onAskAI={wakeFloatingChat}
            />
          </section>

          {/* Quote Epigraph 1: David Epstein, Range (Verbatim) */}
          <figure className={styles.epigraph}>
            <span className={styles.epigraphOrnament} aria-hidden="true">
              &#10022;
            </span>
            <blockquote className={styles.epigraphQuote}>
              “AI systems are like savants. They need stable structures and
              narrow worlds.”
            </blockquote>
            <figcaption className={styles.epigraphCite}>
              &mdash; David Epstein, <em>Range</em>
            </figcaption>
          </figure>

          {/* 02 · What I Do — Abstraction Thesis + Dark-Walnut Hairline Capability Ledger */}
          <section id="capabilities" className={styles.sectionNoBorder}>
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
                illuminate the orbiting works that prove it.
              </p>
            </div>

            <div className={styles.ledgerGrid}>
              {SALON_CAPABILITIES.map((cap) => {
                const isActive = selectedCapability === cap.id;
                const matchCount = SALON_PROJECTS.filter((p) =>
                  p.capabilities.includes(cap.id),
                ).length;

                return (
                  <button
                    key={cap.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`${styles.ledgerItem} ${
                      isActive ? styles.ledgerItemActive : ""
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
                    <div className={styles.ledgerTop}>
                      <span className={styles.monoIndex}>{cap.index}</span>
                      <span className={styles.ledgerCount}>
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

          {/* Quote Epigraph 2: Teddy Schoenfeld (Verbatim) */}
          <figure className={styles.epigraph}>
            <span className={styles.epigraphOrnament} aria-hidden="true">
              &#10022;
            </span>
            <blockquote className={styles.epigraphQuote}>
              “In a future where AI handles going deep, the humans who are best
              equipped to go wide—the generalists—will win.”
            </blockquote>
            <figcaption className={styles.epigraphCite}>
              &mdash; Teddy Schoenfeld
            </figcaption>
          </figure>

          {/* 03 · About — Bio + Career Timeline */}
          <section id="about" className={styles.sectionNoBorder}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>03</span> &middot; About
                </p>
                <h2 className={styles.sectionTitle}>A bit about me</h2>
              </div>
              <span className={styles.sectionNote}>
                Hands-on product generalist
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
                  <strong className={styles.bioStrong}>
                    Stand by your work—humans stay responsible.
                  </strong>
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

          {/* Quote Epigraph 3: Sam Altman (Verbatim) */}
          <figure className={styles.epigraph}>
            <span className={styles.epigraphOrnament} aria-hidden="true">
              &#10022;
            </span>
            <blockquote className={styles.epigraphQuote}>
              “Become high agency, get good at generating ideas, be very
              resilient, be very adaptable to a rapidly changing world.”
            </blockquote>
            <figcaption className={styles.epigraphCite}>
              &mdash; Sam Altman
            </figcaption>
          </figure>

          {/* 04 · Looking For (Full-time & Advisory) */}
          <section id="looking-for" className={styles.sectionNoBorder}>
            <div className={styles.sectionHeader}>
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
                  Ask my AI&mdash;or write me.
                </h2>
                <a
                  href="mailto:hello@example.com"
                  className={styles.emailLink}
                >
                  Email Oscar &rarr;
                </a>
              </div>

              <div
                className={styles.embeddedChatThread}
                aria-live="polite"
                aria-label="Record of Truth embedded chat"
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
                    {msg.action?.projectSlug ? (
                      <Link
                        href={`/labs/01-warm-editorial/projects/${msg.action.projectSlug}`}
                        className={styles.bubbleActionLink}
                      >
                        {msg.action.label}
                      </Link>
                    ) : msg.action?.sectionId ? (
                      <button
                        type="button"
                        className={styles.bubbleActionLink}
                        onClick={() => scrollToSection(msg.action!.sectionId!)}
                      >
                        {msg.action.label}
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className={styles.chipRow}>
                <button
                  type="button"
                  className={styles.chatChip}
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
                  className={styles.chatChip}
                  onClick={() =>
                    sendEmbeddedMessage("Can you share Oscar’s resume?")
                  }
                >
                  Get resume
                </button>
                <button
                  type="button"
                  className={styles.chatChip}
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
                className={styles.inlineForm}
                onSubmit={handleEmbeddedSubmit}
              >
                <input
                  type="text"
                  className={styles.inlineInput}
                  value={embeddedInput}
                  onChange={(e) => setEmbeddedInput(e.target.value)}
                  placeholder="Ask anything, request a resume, or paste a job description…"
                  aria-label="Ask Oscar's Record of Truth AI"
                />
                <button type="submit" className={styles.inlineSubmit}>
                  Send
                </button>
              </form>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <span>
            &copy; 2026 Oscar Medina &middot; Built with AI. Stood behind by a
            human.
          </span>
          <div className={styles.footerLinks}>
            <a href="mailto:hello@example.com" className={styles.footerLink}>
              Email
            </a>
            <button
              type="button"
              className={styles.footerLinkBtn}
              onClick={() => setIsProjectsDrawerOpen(true)}
            >
              Projects ({SALON_PROJECTS.length})
            </button>
            <button
              type="button"
              className={styles.footerLinkBtn}
              onClick={() => setIsFloatingChatOpen(true)}
            >
              Record of Truth
            </button>
          </div>
        </footer>
      </div>

      {/* Projects 8 Slide-Over Drawer */}
      {isProjectsDrawerOpen ? (
        <div
          className={styles.overlayBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="All 8 projects"
          onClick={() => setIsProjectsDrawerOpen(false)}
        >
          <aside
            className={styles.projectsDrawer}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.drawerHeader}>
              <div>
                <p className={styles.drawerKicker}>INDEX &middot; 08 WORKS</p>
                <h2 className={styles.drawerTitle}>Selected &amp; Archive</h2>
              </div>
              <button
                type="button"
                className={styles.iconCloseBtn}
                onClick={() => setIsProjectsDrawerOpen(false)}
                aria-label="Close projects drawer"
              >
                &times;
              </button>
            </div>

            <ul className={styles.drawerList}>
              {SALON_PROJECTS.map((project) => (
                <li key={project.id} className={styles.drawerItem}>
                  <div className={styles.drawerItemHead}>
                    <span className={styles.monoIndex}>{project.index}</span>
                    <span className={styles.drawerItemMeta}>
                      {project.category} &middot; {project.year}
                    </span>
                  </div>
                  <h3 className={styles.drawerItemTitle}>
                    {project.shortLabel}{" "}
                    <span className={styles.drawerItemSub}>
                      — {project.title}
                    </span>
                  </h3>
                  <p className={styles.drawerItemSummary}>{project.summary}</p>
                  <div className={styles.drawerItemActions}>
                    <button
                      type="button"
                      className={styles.drawerActionBtn}
                      onClick={() => {
                        setIsProjectsDrawerOpen(false);
                        setActiveProjectModal(project);
                      }}
                    >
                      Quick dossier
                    </button>
                    <Link
                      href={`/labs/01-warm-editorial/projects/${project.id}`}
                      className={styles.drawerActionLink}
                      onClick={() => setIsProjectsDrawerOpen(false)}
                    >
                      Full case study &rarr;
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      ) : null}

      {/* Refined Dark-Mode Salon Project Details Modal */}
      {activeProjectModal ? (
        <div
          className={styles.overlayBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={activeProjectModal.title}
          onClick={() => setActiveProjectModal(null)}
        >
          <div
            className={styles.salonModal}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.drawerKicker}>
                  CASE {activeProjectModal.index} &middot;{" "}
                  {activeProjectModal.category.toUpperCase()} &middot;{" "}
                  {activeProjectModal.year}
                </p>
                <h2 className={styles.modalTitle}>
                  {activeProjectModal.title}
                </h2>
                <p className={styles.modalRole}>{activeProjectModal.role}</p>
              </div>
              <button
                type="button"
                className={styles.iconCloseBtn}
                onClick={() => setActiveProjectModal(null)}
                aria-label="Close project details"
              >
                &times;
              </button>
            </div>

            <div className={styles.modalGrid}>
              <div className={styles.modalPanel}>
                <h3 className={styles.modalLabel}>Before</h3>
                <p className={styles.modalBody}>
                  {activeProjectModal.caseStudy.before}
                </p>
              </div>
              <div className={styles.modalPanel}>
                <h3 className={styles.modalLabel}>After</h3>
                <p className={styles.modalBody}>
                  {activeProjectModal.caseStudy.after}
                </p>
              </div>
            </div>

            <div className={styles.modalOutcome}>
              <h3 className={styles.modalLabel}>Outcome</h3>
              <p className={styles.modalBody}>
                {activeProjectModal.caseStudy.outcome}
              </p>
            </div>

            <div className={styles.modalLoop}>
              <div>
                <span className={styles.modalLoopTag}>From Record of Truth</span>
                <p className={styles.modalLoopText}>
                  {activeProjectModal.hubLoop.contextIn}
                </p>
              </div>
              <div>
                <span className={styles.modalLoopTag}>Compounded Back</span>
                <p className={styles.modalLoopText}>
                  {activeProjectModal.hubLoop.learningsBack}
                </p>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${activeProjectModal.id}`}
                className={styles.primaryBtn}
              >
                Open full case study &rarr;
              </Link>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => {
                  const project = activeProjectModal;
                  setActiveProjectModal(null);
                  wakeFloatingChat(
                    project.guidePrompt,
                    `${project.index} · ${project.shortLabel}`,
                  );
                }}
              >
                Ask AI about this
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* 60-Second Pitch Modal */}
      {isPitchModalOpen ? (
        <div
          className={styles.overlayBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="60-second pitch"
          onClick={() => setIsPitchModalOpen(false)}
        >
          <div
            className={styles.salonModal}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.drawerKicker}>QUICK BRIEF</p>
                <h2 className={styles.modalTitle}>60-second pitch</h2>
              </div>
              <button
                type="button"
                className={styles.iconCloseBtn}
                onClick={() => setIsPitchModalOpen(false)}
                aria-label="Close pitch modal"
              >
                &times;
              </button>
            </div>

            <pre className={styles.pitchPre}>{SALON_PITCH_TEXT}</pre>

            <div className={styles.modalFooter}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={handleCopyPitch}
              >
                {copiedPitch ? "Copied to clipboard" : "Copy pitch"}
              </button>
              <a href="mailto:hello@example.com" className={styles.secondaryBtn}>
                Email Oscar &rarr;
              </a>
            </div>
          </div>
        </div>
      ) : null}

      {/* Self-Contained Hideable Floating Record of Truth Chat Drawer */}
      <div className={styles.floatingWrap}>
        {isFloatingChatOpen ? (
          <section
            className={styles.floatingDrawer}
            aria-label="Record of Truth AI drawer"
          >
            <div className={styles.floatingHeader}>
              <div>
                <p className={styles.floatingKicker}>
                  <span className={styles.candleDot} aria-hidden="true" />
                  {floatingContext ?? "Record of Truth"}
                </p>
                <h2 className={styles.floatingTitle}>Salon AI Guide</h2>
              </div>
              <button
                type="button"
                className={styles.iconCloseBtn}
                onClick={() => setIsFloatingChatOpen(false)}
                aria-label="Hide Record of Truth chat"
              >
                &times;
              </button>
            </div>

            <div className={styles.floatingThread} aria-live="polite">
              {floatingMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === "user"
                      ? styles.bubbleUser
                      : styles.bubbleBot
                  }
                >
                  <p className={styles.bubbleText}>{msg.text}</p>
                  {msg.action?.projectSlug ? (
                    <Link
                      href={`/labs/01-warm-editorial/projects/${msg.action.projectSlug}`}
                      className={styles.bubbleActionLink}
                      onClick={() => setIsFloatingChatOpen(false)}
                    >
                      {msg.action.label}
                    </Link>
                  ) : msg.action?.sectionId ? (
                    <button
                      type="button"
                      className={styles.bubbleActionLink}
                      onClick={() => scrollToSection(msg.action!.sectionId!)}
                    >
                      {msg.action.label}
                    </button>
                  ) : null}
                </div>
              ))}
              <div ref={floatingEndRef} />
            </div>

            <div className={styles.floatingChips}>
              <button
                type="button"
                className={styles.chatChipSmall}
                onClick={() => sendFloatingMessage("Check JD fit")}
              >
                Check JD fit
              </button>
              <button
                type="button"
                className={styles.chatChipSmall}
                onClick={() => sendFloatingMessage("Can you share Oscar's resume?")}
              >
                Get resume
              </button>
              <button
                type="button"
                className={styles.chatChipSmall}
                onClick={() =>
                  sendFloatingMessage("Tell me about v1 Launch.")
                }
              >
                v1 Launch
              </button>
            </div>

            <form
              className={styles.floatingForm}
              onSubmit={handleFloatingSubmit}
            >
              <input
                type="text"
                className={styles.floatingInput}
                value={floatingInput}
                onChange={(e) => setFloatingInput(e.target.value)}
                placeholder="Ask the Record of Truth…"
                aria-label="Message Oscar's Record of Truth AI"
              />
              <button type="submit" className={styles.floatingSubmit}>
                Send
              </button>
            </form>
          </section>
        ) : (
          <button
            type="button"
            className={styles.floatingTrigger}
            onClick={() => setIsFloatingChatOpen(true)}
            aria-label="Open Record of Truth AI chat"
          >
            <span className={styles.candleDot} aria-hidden="true" />
            <span>Ask Record of Truth</span>
          </button>
        )}
      </div>
    </div>
  );
}
