"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  BotanicalCraftWebGL,
  type BotanicalCapabilityId,
  type BotanicalProject,
} from "./BotanicalCraftWebGL";
import styles from "./botanical-craft.module.css";

interface BotanicalCraftExperienceProps {
  fontClassName: string;
}

interface BotanicalCapability {
  id: BotanicalCapabilityId;
  index: string;
  title: string;
  summary: string;
  specimenNote: string;
}

interface ChatMessage {
  id: number;
  role: "bot" | "user";
  text: string;
  action?: {
    label: string;
    projectId?: string;
    sectionId?: string;
  };
}

const BOTANICAL_CAPABILITIES: BotanicalCapability[] = [
  {
    id: "product-direction",
    index: "01",
    title: "Product direction",
    summary: "Decide what to build. Cut the rest.",
    specimenNote: "Pruning & clarity",
  },
  {
    id: "hands-on-craft",
    index: "02",
    title: "Prototyping",
    summary: "Build working software early.",
    specimenNote: "Tactile proof",
  },
  {
    id: "ai-workflows",
    index: "03",
    title: "AI workflows",
    summary: "Practical AI systems that save time.",
    specimenNote: "Living context",
  },
  {
    id: "zero-to-one",
    index: "04",
    title: "0 to 1",
    summary: "Take an idea from sketch to launch.",
    specimenNote: "Seed to canopy",
  },
];

const BOTANICAL_PROJECTS: BotanicalProject[] = [
  {
    id: "meridian-workspace",
    index: "01",
    tier: "flagship",
    year: "2025",
    category: "Redesign",
    title: "Six tools down to one",
    shortLabel: "Unified Queue",
    role: "Lead Product & Design (Placeholder)",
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
        "Sample result: Cut daily review time in half across 120+ staff and reduced routine support tickets.",
    },
    guidePrompt: "What did Oscar do on Unified Queue?",
    guideReply:
      "Consolidated a 6-tab operations workflow into one prioritized daily queue with a quick side drawer—cutting daily review time in half across 120+ staff.",
  },
  {
    id: "atelier-guide",
    index: "02",
    tier: "flagship",
    year: "2025",
    category: "AI Product",
    title: "Page-aware AI guide",
    shortLabel: "AI Guide",
    role: "Product & Builder (Placeholder)",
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
        "Sample result: Visitors got tailored answers in seconds without cluttering the reading experience.",
    },
    guidePrompt: "How did Oscar build the AI Guide?",
    guideReply:
      "Kept it quiet and hideable by default, grounded every reply in structured wiki context, and paired concise answers with one-click jumps to proof.",
  },
  {
    id: "northstar-launch",
    index: "03",
    tier: "flagship",
    year: "2024",
    category: "0 to 1",
    title: "v1 shipped on time",
    shortLabel: "v1 Launch",
    role: "Founding Product Partner (Placeholder)",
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
      outcome:
        "Sample result: Shipped in 8 weeks with 14 early design partners.",
    },
    guidePrompt: "Tell me about the v1 Launch project.",
    guideReply:
      "Trimmed an oversized 20-feature concept down to one core user loop, prototyped in week 2, and shipped v1 in 8 weeks with 14 early design partners.",
  },
  {
    id: "clarity-sprint",
    index: "04",
    tier: "archive",
    year: "2025",
    category: "Advisory",
    title: "Two-week roadmap reset",
    shortLabel: "Roadmap Reset",
    role: "Advisor (Placeholder)",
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
      outcome:
        "Sample result: Team exited with one shared plan and calmer weeks.",
    },
    guidePrompt: "What was the Roadmap Reset sprint?",
    guideReply:
      "A two-week advisory reset that reconciled three competing team plans into one plain-English quarterly roadmap with named owners and clear cut lines.",
  },
  {
    id: "executive-briefing-suite",
    index: "05",
    tier: "archive",
    year: "2024",
    category: "Reporting",
    title: "Two-minute weekly briefs",
    shortLabel: "Weekly Briefs",
    role: "Product & UX (Placeholder)",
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
        "Sample result: Meetings shifted from decoding charts to making decisions.",
    },
    guidePrompt: "Tell me about Weekly Briefs.",
    guideReply:
      "Replaced dense spreadsheet exports with a scannable two-minute visual brief—putting decisions up top and raw rows one click away.",
  },
  {
    id: "agentic-ops-playbook",
    index: "06",
    tier: "archive",
    year: "2025",
    category: "AI Systems",
    title: "Internal AI review workflow",
    shortLabel: "AI Ops",
    role: "Systems & UX (Placeholder)",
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
      outcome:
        "Sample result: Cut prep time while keeping the quality bar high.",
    },
    guidePrompt: "How did Oscar build the AI Ops workflow?",
    guideReply:
      "Replaced ad-hoc prompts with structured templates grounded in shared team docs and explicit human review gates—automating prep while keeping humans accountable.",
  },
  {
    id: "onboarding-renewal",
    index: "07",
    tier: "archive",
    year: "2024",
    category: "Onboarding",
    title: "Two-minute first run",
    shortLabel: "Onboarding",
    role: "Product Lead (Placeholder)",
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
      outcome:
        "Sample result: More users reached their first real win on day one.",
    },
    guidePrompt: "Tell me about the Onboarding renewal.",
    guideReply:
      "Trimmed a 12-field setup wall down to a two-step start with smart defaults so new users experienced real product value on day one.",
  },
  {
    id: "multi-team-design-foundation",
    index: "08",
    tier: "archive",
    year: "2023",
    category: "Systems",
    title: "15-component UI kit",
    shortLabel: "UI Kit",
    role: "Lead Partner (Placeholder)",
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
      outcome:
        "Sample result: Products felt unified and squads shipped faster.",
    },
    guidePrompt: "Tell me about the UI Kit project.",
    guideReply:
      "Built 15 accessible, shared UI building blocks with short, practical docs so three separate product squads shipped as one cohesive product.",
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

const RECRUITER_PITCH = `Hi there,

I'm Oscar Medina — a Senior Product & Experience Lead with 10+ years taking complex products from 0 to 1. I'm open to Principal or Lead roles where I can set direction and still build hands-on.

Two quick examples:
• Consolidated a 6-tool operations workflow into one daily app, cutting team review time in half across 120+ staff.
• Took an AI-assisted customer platform from rough sketch to live launch in 8 weeks with 14 early design partners.

Logistics: US-based (Remote or Hybrid) · Open to full-time or short advisory sprints · Resume ready on request.

Have a role or project that fits? Open to a 15-minute intro call this week.
— Oscar`;

function resolveRecordOfTruthReply(rawInput: string): {
  text: string;
  action?: ChatMessage["action"];
} {
  const input = rawInput.trim().toLowerCase();

  for (const project of BOTANICAL_PROJECTS) {
    const labelMatch = input.includes(project.shortLabel.toLowerCase());
    const idMatch = input.includes(project.id.toLowerCase());
    const titleMatch = project.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4)
      .some((w) => input.includes(w));

    if (labelMatch || idMatch || titleMatch) {
      return {
        text: project.guideReply,
        action: {
          label: `Open ${project.shortLabel} details`,
          projectId: project.id,
        },
      };
    }
  }

  if (/\b(jd|job description|fit|role|hiring|recruiter|match)\b/.test(input)) {
    return {
      text: "Paste a job description or tell me the role scope—Oscar is strongest in Principal/Lead Product & Experience roles, 0-to-1 launches, workflow consolidation, and practical AI systems on small, high-trust teams.",
      action: { label: "See Looking For", sectionId: "looking-for" },
    };
  }

  if (/\b(resume|cv|pdf|background|career|timeline)\b/.test(input)) {
    return {
      text: "Oscar has 10+ years across Product Direction, Prototyping, AI Workflows, and 0-to-1 shipping—currently Product Lead & Independent Advisor, previously Principal Product & Experience Lead. Email hello@example.com for the latest PDF resume.",
      action: { label: "Jump to About", sectionId: "about" },
    };
  }

  if (/\b(ai|system|wiki|record of truth|obsidian|workflow|canopy)\b/.test(input)) {
    return {
      text: "Every project grows from one living Record of Truth—always-current specs, decisions, and patterns. Clean structure gives AI stable context, while humans keep taste, framing, and final accountability.",
      action: { label: "Explore the Canopy", sectionId: "system" },
    };
  }

  if (/\b(contact|email|call|intro|advisory|sprint)\b/.test(input)) {
    return {
      text: "Reach Oscar directly at hello@example.com for full-time Principal/Lead roles or focused 2-to-8 week advisory sprints. US-based (Remote or Hybrid).",
      action: { label: "Go to Contact", sectionId: "contact" },
    };
  }

  return {
    text: "I’m grounded in Oscar’s Record of Truth. Ask about any of the 8 projects (like Unified Queue, AI Guide, or v1 Launch), request his resume summary, or paste a job description to check fit.",
    action: { label: "Explore Projects", sectionId: "system" },
  };
}

export function BotanicalCraftExperience({
  fontClassName,
}: BotanicalCraftExperienceProps) {
  const [selectedCapability, setSelectedCapability] =
    useState<BotanicalCapabilityId | null>(null);
  const [activeModalProject, setActiveModalProject] =
    useState<BotanicalProject | null>(null);
  const [isProjectsDrawerOpen, setIsProjectsDrawerOpen] = useState(false);
  const [isPitchOpen, setIsPitchOpen] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);

  // Embedded #contact Record of Truth chat
  const [embeddedInput, setEmbeddedInput] = useState("");
  const [embeddedMessages, setEmbeddedMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "bot",
      text: "I’m Oscar’s Record of Truth—grown from the living knowledge base behind his work. Ask about any project, grab his resume, or paste a JD to check fit.",
    },
  ]);

  // Self-contained hideable floating Record of Truth drawer
  const [isFloatingChatOpen, setIsFloatingChatOpen] = useState(false);
  const [floatingInput, setFloatingInput] = useState("");
  const [floatingContext, setFloatingContext] = useState<string | null>(null);
  const [floatingMessages, setFloatingMessages] = useState<ChatMessage[]>([
    {
      id: 101,
      role: "bot",
      text: "Record of Truth awake. Ask me about any of the 8 projects in the canopy, Oscar’s AI methodology, or role fit.",
    },
  ]);
  const floatingThreadRef = useRef<HTMLDivElement | null>(null);

  const [scrollProgress, setScrollProgress] = useState(0);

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
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveModalProject(null);
        setIsProjectsDrawerOpen(false);
        setIsPitchOpen(false);
        setIsFloatingChatOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (isFloatingChatOpen && floatingThreadRef.current) {
      floatingThreadRef.current.scrollTop =
        floatingThreadRef.current.scrollHeight;
    }
  }, [floatingMessages, isFloatingChatOpen]);

  const activeCapabilityLabel = useMemo(() => {
    if (!selectedCapability) return null;
    return (
      BOTANICAL_CAPABILITIES.find((c) => c.id === selectedCapability)?.title ??
      null
    );
  }, [selectedCapability]);

  const sendEmbeddedPrompt = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const reply = resolveRecordOfTruthReply(trimmed);
    const now = Date.now();
    const botMsg: ChatMessage = {
      id: now + 1,
      role: "bot",
      text: reply.text,
      ...(reply.action ? { action: reply.action } : {}),
    };
    setEmbeddedMessages((prev) => [
      ...prev,
      { id: now, role: "user", text: trimmed },
      botMsg,
    ]);
  }, []);

  const sendFloatingPrompt = useCallback(
    (rawText: string, contextBadge?: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;
      if (contextBadge) setFloatingContext(contextBadge);
      const reply = resolveRecordOfTruthReply(trimmed);
      const now = Date.now();
      const botMsg: ChatMessage = {
        id: now + 1,
        role: "bot",
        text: reply.text,
        ...(reply.action ? { action: reply.action } : {}),
      };
      setFloatingMessages((prev) => [
        ...prev,
        { id: now, role: "user", text: trimmed },
        botMsg,
      ]);
      setIsFloatingChatOpen(true);
    },
    [],
  );

  const handleWakeRecordOfTruth = useCallback(() => {
    setFloatingContext("Seed Core · Record of Truth");
    setIsFloatingChatOpen(true);
  }, []);

  const handleAskProject = useCallback(
    (project: BotanicalProject) => {
      sendFloatingPrompt(
        project.guidePrompt,
        `${project.index} · ${project.shortLabel}`,
      );
    },
    [sendFloatingPrompt],
  );

  const handleChatAction = useCallback((action: ChatMessage["action"]) => {
    if (!action) return;
    if (action.projectId) {
      const found = BOTANICAL_PROJECTS.find((p) => p.id === action.projectId);
      if (found) {
        setActiveModalProject(found);
      }
      return;
    }
    if (action.sectionId) {
      const target = document.getElementById(action.sectionId);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleEmbeddedSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!embeddedInput.trim()) return;
    sendEmbeddedPrompt(embeddedInput);
    setEmbeddedInput("");
  };

  const handleFloatingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!floatingInput.trim()) return;
    sendFloatingPrompt(floatingInput);
    setFloatingInput("");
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

  return (
    <div className={`${styles.pageShell} ${fontClassName}`}>
      {/* Botanical Scroll Progress Hairline */}
      <div className={styles.progressTrack} aria-hidden="true">
        <div
          className={styles.progressFill}
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Top Lab Switcher Bar */}
      <div className={styles.labUtilityBar}>
        <div className={styles.labUtilityInner}>
          <Link href="/labs" className={styles.labBackLink}>
            &larr; All Labs
          </Link>
          <span className={styles.labEditionTag}>
            06 / 10 &middot; Botanical Craft
          </span>
        </div>
      </div>

      {/* Grounded Editorial Header */}
      <header className={styles.headerWrap}>
        <div className={styles.headerInner}>
          <a href="#top" className={styles.wordmark}>
            <span className={styles.wordmarkLeaf} aria-hidden="true" />
            Oscar Medina
          </a>

          <nav className={styles.navLinks} aria-label="Primary">
            <a href="#system" className={styles.navLink}>
              The System
            </a>
            <a href="#capabilities" className={styles.navLink}>
              What I Do
            </a>
            <a href="#about" className={styles.navLink}>
              About
            </a>
            <a href="#looking-for" className={styles.navLink}>
              Looking For
            </a>
          </nav>

          <div className={styles.headerActions}>
            <a href="#contact" className={styles.contactNavLink}>
              Contact
            </a>
            <button
              type="button"
              className={styles.projectsDrawerBtn}
              onClick={() => setIsProjectsDrawerOpen(true)}
              aria-expanded={isProjectsDrawerOpen}
              aria-label="Open projects index drawer"
            >
              <span>Projects</span>
              <span className={styles.projectsCountBadge}>
                {BOTANICAL_PROJECTS.length}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className={styles.container}>
        <main id="top">
          {/* Tactile Hero */}
          <section className={styles.heroSection}>
            <div className={styles.heroCopy}>
              <p className={styles.statusEyebrow}>
                <span className={styles.statusDot} aria-hidden="true" />
                Open to full-time &amp; advisory
              </p>

              <h1 className={styles.heroHeading}>
                Good structure makes{" "}
                <em className={styles.heroItalic}>hard work look easy.</em>
              </h1>

              <p className={styles.heroLead}>
                I’m Oscar Medina. I pair product direction with structured AI
                systems to ship cleaner work, faster—cultivating one living
                record of truth that every project grows from.
              </p>

              <div className={styles.heroActionRow}>
                <a href="#system" className={styles.primaryClayBtn}>
                  Explore the canopy &darr;
                </a>
                <button
                  type="button"
                  className={styles.secondarySageBtn}
                  onClick={() => setIsPitchOpen(true)}
                >
                  60-sec pitch
                </button>
              </div>
            </div>

            <figure className={styles.heroSpecimenFrame}>
              <div className={styles.heroMatBoard}>
                <div className={styles.heroImageRatio}>
                  <Image
                    src="/images/studio-workspace.jpg"
                    alt="Warm sunlit studio workspace with notebooks, plants, and tactile design craft"
                    fill
                    priority
                    sizes="(max-width: 900px) 100vw, 480px"
                    className={styles.heroImage}
                  />
                </div>
              </div>
              <figcaption className={styles.heroCaption}>
                <span>FIG. 01 &middot; STUDIO WORKSPACE</span>
                <span>BOTANICAL CRAFT EDITION</span>
              </figcaption>
            </figure>
          </section>

          {/* 01 · The System (Straight into the 3D WebGL Phyllotaxis & Tendril Canopy) */}
          <section id="system" className={styles.sectionBlock}>
            <div className={styles.sectionIntro}>
              <p className={styles.sectionKicker}>
                <span className={styles.monoIndex}>01</span> &middot; The System
              </p>
              <h2 className={styles.sectionHeading}>
                One living record of truth.{" "}
                <em className={styles.headingItalic}>
                  Every project branches from it.
                </em>
              </h2>
              <p className={styles.sectionSub}>
                Explore the 3D phyllotaxis canopy—select any orbiting project to
                inspect its craft, or tap the center seed core to send a
                pollen-light ripple and wake the Record of Truth AI.
              </p>
            </div>

            <BotanicalCraftWebGL
              projects={BOTANICAL_PROJECTS}
              highlightedCapability={selectedCapability}
              capabilityLabel={activeCapabilityLabel}
              onClearCapability={() => setSelectedCapability(null)}
              onOpenProjectDetails={(project) => setActiveModalProject(project)}
              onAskProject={handleAskProject}
              onWakeRecordOfTruth={handleWakeRecordOfTruth}
            />
          </section>

          {/* Botanical Plate Interlude 1 — David Epstein, Range */}
          <figure className={styles.botanicalPlate}>
            <span className={styles.plateLabel}>PLATE I &middot; STRUCTURE</span>
            <blockquote className={styles.plateQuote}>
              “AI systems are like savants. They need stable structures and
              narrow worlds.”
            </blockquote>
            <figcaption className={styles.plateCite}>
              &mdash; David Epstein, <em>Range</em>
            </figcaption>
          </figure>

          {/* 02 · What I Do */}
          <section id="capabilities" className={styles.sectionBlockNoTop}>
            <div className={styles.sectionIntro}>
              <p className={styles.sectionKicker}>
                <span className={styles.monoIndex}>02</span> &middot; What I Do
              </p>
              <h2 className={styles.sectionHeading}>
                The history of computing has been one of abstraction.{" "}
                <em className={styles.headingItalic}>AI is the next level.</em>
              </h2>
              <p className={styles.sectionSub}>
                Select any capability strip below to illuminate the matching
                tendrils and projects inside the WebGL canopy.
              </p>
            </div>

            <div className={styles.capabilityStripList}>
              {BOTANICAL_CAPABILITIES.map((cap) => {
                const isActive = selectedCapability === cap.id;
                const matchCount = BOTANICAL_PROJECTS.filter((p) =>
                  p.capabilities.includes(cap.id),
                ).length;

                return (
                  <button
                    key={cap.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`${styles.capabilityStrip} ${
                      isActive ? styles.capabilityStripActive : ""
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
                    <span className={styles.stripIndex}>{cap.index}</span>
                    <div className={styles.stripMain}>
                      <h3 className={styles.stripTitle}>{cap.title}</h3>
                      <p className={styles.stripSummary}>{cap.summary}</p>
                    </div>
                    <div className={styles.stripMeta}>
                      <span className={styles.stripSpecimen}>
                        {cap.specimenNote}
                      </span>
                      <span className={styles.stripCount}>
                        {matchCount} projects
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Botanical Plate Interlude 2 — Teddy Schoenfeld */}
          <figure className={styles.botanicalPlate}>
            <span className={styles.plateLabel}>PLATE II &middot; RANGE</span>
            <blockquote className={styles.plateQuote}>
              “In a future where AI handles going deep, the humans who are best
              equipped to go wide—the generalists—will win.”
            </blockquote>
            <figcaption className={styles.plateCite}>
              &mdash; Teddy Schoenfeld
            </figcaption>
          </figure>

          {/* 03 · About */}
          <section id="about" className={styles.sectionBlockNoTop}>
            <div className={styles.sectionIntro}>
              <p className={styles.sectionKicker}>
                <span className={styles.monoIndex}>03</span> &middot; About
              </p>
              <h2 className={styles.sectionHeading}>
                Grounded craft,{" "}
                <em className={styles.headingItalic}>human accountability.</em>
              </h2>
            </div>

            <div className={styles.aboutGrid}>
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
                <p className={styles.bioParagraph}>
                  I use AI heavily, and I never blame it when something misses.{" "}
                  <strong>Stand by your work</strong>&mdash;humans stay
                  responsible.
                </p>
              </div>

              <div className={styles.timelineCard} aria-label="Career timeline">
                <p className={styles.timelineHeader}>CAREER SPECIMEN LOG</p>
                <div className={styles.timelineRows}>
                  {CAREER_TIMELINE.map((item) => (
                    <div key={item.period} className={styles.timelineRow}>
                      <span className={styles.timelinePeriod}>
                        {item.period}
                      </span>
                      <div>
                        <h3 className={styles.timelineRole}>{item.role}</h3>
                        <p className={styles.timelineDetail}>{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Botanical Plate Interlude 3 — Sam Altman */}
          <figure className={styles.botanicalPlate}>
            <span className={styles.plateLabel}>PLATE III &middot; AGENCY</span>
            <blockquote className={styles.plateQuote}>
              “Become high agency, get good at generating ideas, be very
              resilient, be very adaptable to a rapidly changing world.”
            </blockquote>
            <figcaption className={styles.plateCite}>
              &mdash; Sam Altman
            </figcaption>
          </figure>

          {/* 04 · Looking For */}
          <section id="looking-for" className={styles.sectionBlockNoTop}>
            <div className={styles.sectionIntro}>
              <p className={styles.sectionKicker}>
                <span className={styles.monoIndex}>04</span> &middot; Looking
                For
              </p>
              <h2 className={styles.sectionHeading}>
                Two ways we can{" "}
                <em className={styles.headingItalic}>build together.</em>
              </h2>
            </div>

            <div className={styles.lookingGrid}>
              <article className={styles.lookingCard}>
                <span className={styles.lookingTag}>Full-time</span>
                <h3 className={styles.lookingTitle}>Senior / Lead Roles</h3>
                <p className={styles.lookingBody}>
                  Small, high-trust teams where I can set product direction,
                  prototype hands-on, and ship without layers of politics.
                </p>
              </article>

              <article className={styles.lookingCard}>
                <span className={styles.lookingTag}>Advisory</span>
                <h3 className={styles.lookingTitle}>Focused Sprints</h3>
                <p className={styles.lookingBody}>
                  Short engagements for 0-to-1 builds, workflow redesigns, or
                  setting up practical AI systems for your team.
                </p>
              </article>
            </div>
          </section>

          {/* Succinct #contact Embedded Record of Truth AI Chat */}
          <section id="contact" className={styles.contactSection}>
            <div className={styles.embeddedChatCard}>
              <div className={styles.embeddedChatHeader}>
                <h2 className={styles.embeddedChatHeading}>
                  Ask my AI&mdash;or reach out.
                </h2>
                <a
                  href="mailto:hello@example.com"
                  className={styles.emailDirectLink}
                >
                  Email Oscar &rarr;
                </a>
              </div>

              <div
                className={styles.embeddedChatThread}
                aria-live="polite"
                aria-label="Embedded Record of Truth chat"
              >
                {embeddedMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={
                      msg.role === "user"
                        ? styles.chatBubbleUser
                        : styles.chatBubbleBot
                    }
                  >
                    <p className={styles.chatBubbleText}>{msg.text}</p>
                    {msg.action && (
                      <button
                        type="button"
                        className={styles.chatActionBtn}
                        onClick={() => handleChatAction(msg.action)}
                      >
                        {msg.action.label} &rarr;
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className={styles.chatChipRow}>
                <button
                  type="button"
                  className={styles.chatChip}
                  onClick={() =>
                    sendEmbeddedPrompt(
                      "Can I paste a job description to check fit?",
                    )
                  }
                >
                  Check JD fit
                </button>
                <button
                  type="button"
                  className={styles.chatChip}
                  onClick={() =>
                    sendEmbeddedPrompt("Can you share Oscar’s resume?")
                  }
                >
                  Get resume
                </button>
                <button
                  type="button"
                  className={styles.chatChip}
                  onClick={() =>
                    sendEmbeddedPrompt(
                      "Give me a project deep dive on Unified Queue.",
                    )
                  }
                >
                  Project deep dive
                </button>
              </div>

              <form
                className={styles.chatForm}
                onSubmit={handleEmbeddedSubmit}
              >
                <input
                  type="text"
                  className={styles.chatInput}
                  value={embeddedInput}
                  onChange={(e) => setEmbeddedInput(e.target.value)}
                  placeholder="Ask about a project, request a resume, or paste a JD…"
                  aria-label="Ask Oscar's Record of Truth AI"
                />
                <button type="submit" className={styles.chatSubmitBtn}>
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
            <Link href="/labs" className={styles.footerLink}>
              All Labs
            </Link>
          </div>
        </footer>
      </div>

      {/* Tactile Botanical Project Detail Modal */}
      {activeModalProject && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setActiveModalProject(null)}
        >
          <section
            className={styles.botanicalModal}
            role="dialog"
            aria-modal="true"
            aria-label={activeModalProject.title}
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.modalKicker}>
                  SPECIMEN {activeModalProject.index} &middot;{" "}
                  {activeModalProject.category.toUpperCase()} &middot;{" "}
                  {activeModalProject.year}
                </p>
                <h2 className={styles.modalTitle}>
                  {activeModalProject.title}
                </h2>
                <p className={styles.modalRole}>{activeModalProject.role}</p>
              </div>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setActiveModalProject(null)}
              >
                Close
              </button>
            </header>

            <div className={styles.modalBody}>
              <div className={styles.beforeAfterGrid}>
                <div className={styles.specimenNoteBox}>
                  <span className={styles.specimenBoxLabel}>Before</span>
                  <p className={styles.specimenBoxText}>
                    {activeModalProject.caseStudy.before}
                  </p>
                </div>
                <div className={styles.specimenNoteBoxAfter}>
                  <span className={styles.specimenBoxLabel}>After</span>
                  <p className={styles.specimenBoxText}>
                    {activeModalProject.caseStudy.after}
                  </p>
                </div>
              </div>

              <div className={styles.hubLoopStrip}>
                <div>
                  <span className={styles.hubLoopLabel}>Context from Hub</span>
                  <p className={styles.hubLoopText}>
                    {activeModalProject.hubLoop.contextIn}
                  </p>
                </div>
                <div>
                  <span className={styles.hubLoopLabel}>Learnings Back</span>
                  <p className={styles.hubLoopText}>
                    {activeModalProject.hubLoop.learningsBack}
                  </p>
                </div>
              </div>

              <div className={styles.modalOwnedBlock}>
                <span className={styles.specimenBoxLabel}>What I Owned</span>
                <ul className={styles.modalOwnedList}>
                  {activeModalProject.caseStudy.owned.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className={styles.modalOutcome}>
                  {activeModalProject.caseStudy.outcome}
                </p>
              </div>
            </div>

            <footer className={styles.modalFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${activeModalProject.id}`}
                className={styles.primaryClayBtn}
              >
                Read full case study &rarr;
              </Link>
              <button
                type="button"
                className={styles.secondarySageBtn}
                onClick={() => {
                  const proj = activeModalProject;
                  setActiveModalProject(null);
                  handleAskProject(proj);
                }}
              >
                Ask AI about this
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* 60-Second Pitch Modal */}
      {isPitchOpen && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setIsPitchOpen(false)}
        >
          <section
            className={styles.botanicalModal}
            role="dialog"
            aria-modal="true"
            aria-label="60-Second Pitch"
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.modalKicker}>60-SEC PITCH &middot; BRIEF</p>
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

            <div className={styles.modalBody}>
              <div className={styles.specimenNoteBox}>
                <span className={styles.specimenBoxLabel}>01 &middot; Who</span>
                <p className={styles.specimenBoxText}>
                  <strong>Oscar Medina</strong> — Senior Product &amp;
                  Experience Lead with 10+ years taking complex products from 0
                  to 1. Looking for Principal or Lead roles where I can set
                  direction and still build hands-on.
                </p>
              </div>
              <div className={styles.specimenNoteBoxAfter}>
                <span className={styles.specimenBoxLabel}>
                  02 &middot; Proof
                </span>
                <ul className={styles.modalOwnedList}>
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
              <div className={styles.specimenNoteBox}>
                <span className={styles.specimenBoxLabel}>
                  03 &middot; Logistics
                </span>
                <p className={styles.specimenBoxText}>
                  US-based (Remote or Hybrid) &middot; Open to Full-Time &amp;
                  short advisory sprints &middot; Resume ready on request.
                </p>
              </div>
            </div>

            <footer className={styles.modalFooter}>
              <a
                href="mailto:hello@example.com?subject=15-min%20intro%20call%20%E2%80%94%20Oscar%20Medina"
                className={styles.primaryClayBtn}
              >
                Book 15-min intro &rarr;
              </a>
              <button
                type="button"
                className={styles.secondarySageBtn}
                onClick={handleCopyPitch}
              >
                {copiedPitch ? "Copied pitch ✓" : "Copy pitch to forward"}
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* Slide-Out Projects Index Drawer */}
      {isProjectsDrawerOpen && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setIsProjectsDrawerOpen(false)}
        >
          <aside
            className={styles.projectsDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="All 8 Projects"
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.drawerHeader}>
              <div>
                <p className={styles.modalKicker}>HERBARIUM INDEX</p>
                <h2 className={styles.drawerTitle}>All 8 Projects</h2>
              </div>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setIsProjectsDrawerOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.drawerList}>
              {BOTANICAL_PROJECTS.map((project) => (
                <div key={project.id} className={styles.drawerProjectCard}>
                  <div className={styles.drawerProjectTop}>
                    <span className={styles.monoIndex}>{project.index}</span>
                    <span className={styles.drawerProjectCat}>
                      {project.category} &middot; {project.year}
                    </span>
                  </div>
                  <h3 className={styles.drawerProjectTitle}>
                    {project.shortLabel}{" "}
                    <span className={styles.drawerProjectSubTitle}>
                      — {project.title}
                    </span>
                  </h3>
                  <p className={styles.drawerProjectSummary}>
                    {project.summary}
                  </p>
                  <div className={styles.drawerProjectActions}>
                    <button
                      type="button"
                      className={styles.drawerTextBtn}
                      onClick={() => {
                        setIsProjectsDrawerOpen(false);
                        setActiveModalProject(project);
                      }}
                    >
                      Quick view
                    </button>
                    <Link
                      href={`/labs/01-warm-editorial/projects/${project.id}`}
                      className={styles.drawerLinkAccent}
                    >
                      Case study &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Self-Contained Hideable Floating Record of Truth Chat Drawer */}
      <div className={styles.floatingChatAnchor}>
        {isFloatingChatOpen ? (
          <section
            className={styles.floatingChatDrawer}
            role="dialog"
            aria-label="Record of Truth AI guide"
          >
            <header className={styles.floatingChatHeader}>
              <div>
                <p className={styles.floatingChatKicker}>
                  {floatingContext ?? "RECORD OF TRUTH"}
                </p>
                <h2 className={styles.floatingChatTitle}>Botanical AI Guide</h2>
              </div>
              <button
                type="button"
                className={styles.floatingHideBtn}
                onClick={() => setIsFloatingChatOpen(false)}
                aria-label="Hide Record of Truth chat"
              >
                Hide
              </button>
            </header>

            <div
              ref={floatingThreadRef}
              className={styles.floatingChatThread}
              aria-live="polite"
            >
              {floatingMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === "user"
                      ? styles.floatingBubbleUser
                      : styles.floatingBubbleBot
                  }
                >
                  <p className={styles.chatBubbleText}>{msg.text}</p>
                  {msg.action && (
                    <button
                      type="button"
                      className={styles.chatActionBtn}
                      onClick={() => handleChatAction(msg.action)}
                    >
                      {msg.action.label} &rarr;
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className={styles.floatingChipRow}>
              <button
                type="button"
                className={styles.floatingChip}
                onClick={() => sendFloatingPrompt("Check JD fit")}
              >
                JD fit
              </button>
              <button
                type="button"
                className={styles.floatingChip}
                onClick={() => sendFloatingPrompt("Get resume")}
              >
                Resume
              </button>
              <button
                type="button"
                className={styles.floatingChip}
                onClick={() =>
                  sendFloatingPrompt("Tell me about the Record of Truth system")
                }
              >
                How it works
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
                placeholder="Ask Oscar's Record of Truth…"
                aria-label="Ask floating Record of Truth AI"
              />
              <button type="submit" className={styles.floatingSendBtn}>
                Send
              </button>
            </form>
          </section>
        ) : (
          <button
            type="button"
            className={styles.floatingTogglePill}
            onClick={() => setIsFloatingChatOpen(true)}
            aria-label="Open Record of Truth AI guide"
          >
            <span className={styles.floatingPillDot} aria-hidden="true" />
            <span>Ask Record of Truth</span>
          </button>
        )}
      </div>
    </div>
  );
}
