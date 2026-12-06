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
  StudioNotebookWebGL,
  type NotebookCapabilityId,
  type NotebookProject,
} from "./StudioNotebookWebGL";
import styles from "./studio-notebook.module.css";

interface StudioNotebookExperienceProps {
  fontClassName: string;
}

interface NotebookCapability {
  id: NotebookCapabilityId;
  index: string;
  title: string;
  summary: string;
  marginNote: string;
}

interface ChatMessage {
  id: number;
  role: "bot" | "user";
  text: string;
  projectSlug?: string;
  projectLabel?: string;
}

const CAPABILITIES: NotebookCapability[] = [
  {
    id: "product-direction",
    index: "01",
    title: "Product direction",
    summary: "Decide what to build. Cut the rest.",
    marginNote: "Clarity first, scope second.",
  },
  {
    id: "hands-on-craft",
    index: "02",
    title: "Prototyping",
    summary: "Build working software early.",
    marginNote: "Clickable beats slide decks.",
  },
  {
    id: "ai-workflows",
    index: "03",
    title: "AI workflows",
    summary: "Practical AI systems that save time.",
    marginNote: "Grounded context, human sign-off.",
  },
  {
    id: "zero-to-one",
    index: "04",
    title: "0 to 1",
    summary: "Take an idea from sketch to launch.",
    marginNote: "One core loop, shipped on time.",
  },
];

const NOTEBOOK_PROJECTS: NotebookProject[] = [
  {
    slug: "meridian-workspace",
    index: "01",
    year: "2025",
    category: "Redesign",
    shortLabel: "Unified Queue",
    title: "Six tools down to one",
    role: "Lead Product & Design (Placeholder)",
    summary: "Replaced six disconnected tabs with one daily queue.",
    capabilities: ["product-direction", "hands-on-craft"],
    contextIn:
      "Pulled user-interview notes and recurring friction patterns from the hub.",
    learningsBack:
      "Fed back a reusable queue-and-drawer UX pattern for future builds.",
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
    aiPrompt: "Tell me a deeper story behind Unified Queue.",
    aiReply:
      "Unified Queue replaced a 6-tab operations workflow with one prioritized daily queue and side drawer. Oscar led the interviews, built the working prototype, and rolled it out with engineering—cutting daily review time in half across 120+ staff.",
  },
  {
    slug: "atelier-guide",
    index: "02",
    year: "2025",
    category: "AI Product",
    shortLabel: "AI Guide",
    title: "Page-aware AI guide",
    role: "Product & Builder (Placeholder)",
    summary:
      "A hideable guide that knows what you’re viewing and links to real proof.",
    capabilities: ["ai-workflows", "hands-on-craft"],
    contextIn:
      "Grounded directly in the central record of truth so answers stay accurate.",
    learningsBack:
      "Established voice rules and jump-link patterns reused across every site.",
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
    aiPrompt: "How did Oscar build the AI Guide?",
    aiReply:
      "AI Guide was designed to stay hidden by default, stay grounded in structured context from the Record of Truth, and link every reply straight to concrete proof rather than generic chatbot filler.",
  },
  {
    slug: "northstar-launch",
    index: "03",
    year: "2024",
    category: "0 to 1",
    shortLabel: "v1 Launch",
    title: "v1 shipped on time",
    role: "Founding Product Partner (Placeholder)",
    summary: "Trimmed a wide concept into one clean v1 and got it live.",
    capabilities: ["zero-to-one", "product-direction"],
    contextIn:
      "Started from a shared 0-to-1 scoping template and decision log in the hub.",
    learningsBack:
      "Captured weekly launch checklists and onboarding lessons back into the wiki.",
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
    aiPrompt: "Walk me through the v1 Launch project.",
    aiReply:
      "For v1 Launch, Oscar trimmed a sprawling 20-feature concept down to one core user loop, put a clickable prototype in front of customers by week 2, and shipped v1 in 8 weeks with 14 design partners.",
  },
  {
    slug: "clarity-sprint",
    index: "04",
    year: "2025",
    category: "Advisory",
    shortLabel: "Roadmap Reset",
    title: "Two-week roadmap reset",
    role: "Advisor (Placeholder)",
    summary: "Turned three competing plans into one clear quarterly list.",
    capabilities: ["product-direction"],
    contextIn:
      "Synthesized stakeholder notes and prior roadmap attempts into one brief.",
    learningsBack:
      "Saved a repeatable 2-week alignment playbook to the central wiki.",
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
    aiPrompt: "What happened in the Roadmap Reset sprint?",
    aiReply:
      "Roadmap Reset was a focused 2-week advisory sprint that aligned product, design, and engineering onto a single one-page quarterly plan with explicit owners and clear cut lines.",
  },
  {
    slug: "executive-briefing-suite",
    index: "05",
    year: "2024",
    category: "Reporting",
    shortLabel: "Weekly Briefs",
    title: "Two-minute weekly briefs",
    role: "Product & UX (Placeholder)",
    summary: "Replaced raw spreadsheet exports with a clean weekly summary.",
    capabilities: ["hands-on-craft", "product-direction"],
    contextIn:
      "Pulled live project status directly from the central record of truth.",
    learningsBack:
      "Automated weekly synthesis so updates stayed current with zero manual copy-paste.",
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
    aiPrompt: "Tell me about Weekly Briefs.",
    aiReply:
      "Weekly Briefs replaced dense spreadsheet exports with a two-minute visual brief anchored on decisions up top and source data one click away, turning review meetings into decision meetings.",
  },
  {
    slug: "agentic-ops-playbook",
    index: "06",
    year: "2025",
    category: "AI Systems",
    shortLabel: "AI Ops",
    title: "Internal AI review workflow",
    role: "Systems & UX (Placeholder)",
    summary: "Reusable AI prep templates with human review built in.",
    capabilities: ["ai-workflows", "zero-to-one"],
    contextIn:
      "Connected AI workflows directly to structured team docs instead of blank prompts.",
    learningsBack:
      "Turned working templates into shared living standards in the hub.",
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
    aiPrompt: "How does Oscar set up AI Ops workflows?",
    aiReply:
      "AI Ops connected team documentation to reusable prep templates with explicit human review gates—offloading repetitive synthesis while keeping people responsible for every final call.",
  },
  {
    slug: "onboarding-renewal",
    index: "07",
    year: "2024",
    category: "Onboarding",
    shortLabel: "Onboarding",
    title: "Two-minute first run",
    role: "Product Lead (Placeholder)",
    summary:
      "Cut a 12-field setup form so new users saw value right away.",
    capabilities: ["hands-on-craft", "zero-to-one"],
    contextIn:
      "Used activation drop-off notes from prior launches stored in the hub.",
    learningsBack:
      "Added first-run defaults checklist to the central knowledge base.",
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
    aiPrompt: "Tell me about the Onboarding redesign.",
    aiReply:
      "Onboarding stripped a 12-field setup wall down to a two-step first run backed by smart defaults, letting new signups reach their first real win in under two minutes.",
  },
  {
    slug: "multi-team-design-foundation",
    index: "08",
    year: "2023",
    category: "Systems",
    shortLabel: "UI Kit",
    title: "15-component UI kit",
    role: "Lead Partner (Placeholder)",
    summary:
      "Shared building blocks that kept three teams looking like one product.",
    capabilities: ["hands-on-craft", "product-direction"],
    contextIn: "Cataloged recurring UI patterns across projects in the hub.",
    learningsBack:
      "Kept component docs synced automatically as squads shipped updates.",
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
    aiPrompt: "Tell me about the UI Kit project.",
    aiReply:
      "UI Kit aligned three separate squads around 15 solid, accessible core components and concise docs—eliminating duplicated UI work and making the product feel cohesive.",
  },
];

const CAREER_TIMELINE = [
  {
    period: "Now",
    role: "Product Lead & Independent Advisor",
    detail:
      "Helping teams simplify messy products, prototype fast, and build practical AI workflows.",
    margin: "Current focus · 0-to-1 & AI systems",
  },
  {
    period: "Previously",
    role: "Principal Product & Experience Lead (Sample)",
    detail:
      "Led 0-to-1 launches and unified multi-tool internal platforms across product and engineering.",
    margin: "Scale · 120+ staff ops tools",
  },
  {
    period: "Earlier",
    role: "Senior Product Builder (Sample)",
    detail:
      "Wore multiple hats across strategy, UX, and hands-on shipping on small, high-output teams.",
    margin: "Foundation · generalist craft",
  },
];

const RECRUITER_PITCH = `Hi there,

I'm Oscar Medina — a Senior Product & Experience Lead with 10+ years taking complex products from 0 to 1. I'm open to Principal or Lead roles where I can set direction and still build hands-on.

Two quick examples:
• Unified Queue: Consolidated a 6-tool operations workflow into one daily app, cutting team review time in half across 120+ staff.
• v1 Launch: Took an AI-assisted platform from rough sketch to live launch in 8 weeks with 14 early design partners.

Logistics: US-based (Remote or Hybrid) · Open to full-time or focused advisory sprints · Resume ready on request.
— Oscar`;

function buildRecordOfTruthReply(rawInput: string): {
  text: string;
  projectSlug?: string;
  projectLabel?: string;
} {
  const input = rawInput.toLowerCase();

  for (const project of NOTEBOOK_PROJECTS) {
    if (
      input.includes(project.slug) ||
      input.includes(project.shortLabel.toLowerCase()) ||
      input.includes(project.title.toLowerCase())
    ) {
      return {
        text: project.aiReply,
        projectSlug: project.slug,
        projectLabel: `Open ${project.shortLabel}`,
      };
    }
  }

  if (/\b(jd|job description|fit|role|hiring|recruiter|match)\b/.test(input)) {
    return {
      text: "Paste a job description or a few bullet points here. Oscar is strongest in Principal/Lead Product & Experience roles or 0-to-1 builds where he can set direction, prototype hands-on, and wire practical AI workflows—especially on small, high-trust teams.",
    };
  }

  if (/\b(resume|cv|pdf|background|experience)\b/.test(input)) {
    return {
      text: "Oscar has 10+ years across product direction, hands-on prototyping, and practical AI systems (US-based, remote or hybrid). Email hello@example.com for the latest PDF resume, or open the 60-sec pitch in the hero for a forwardable summary.",
    };
  }

  if (/\b(record of truth|system|tour|how|wiki|compound|constellation)\b/.test(input)) {
    return {
      text: "Every project in this notebook orbits one living Record of Truth: user notes, architecture choices, and reusable patterns flow into each new build and compound back into the center when it ships.",
    };
  }

  if (/\b(ai|philosophy|responsible|blame|accountab)\b/.test(input)) {
    return {
      text: "Oscar uses AI heavily to offload upkeep, synthesis, and prep—so he can stay focused on taste, framing, and final calls. His rule is simple: never blame AI when something misses. Stand by your work—humans stay responsible.",
    };
  }

  if (/\b(advisory|sprint|consult|available|looking|full-time|contact|email)\b/.test(input)) {
    return {
      text: "Oscar is open to two tracks: Full-time Senior/Lead product roles on small, high-trust teams, and focused advisory sprints for 0-to-1 builds, workflow redesigns, or practical AI systems. Reach him directly at hello@example.com.",
    };
  }

  return {
    text: "I’m grounded in Oscar’s Studio Notebook—8 projects, his Record of Truth workflow, and his career notes. Try asking about Unified Queue, v1 Launch, AI Ops, JD fit, or how he structures AI systems.",
  };
}

export function StudioNotebookExperience({
  fontClassName,
}: StudioNotebookExperienceProps) {
  const [selectedCapability, setSelectedCapability] =
    useState<NotebookCapabilityId | null>(null);
  const [activeModalProject, setActiveModalProject] =
    useState<NotebookProject | null>(null);
  const [isNotesDrawerOpen, setIsNotesDrawerOpen] = useState(false);
  const [isPitchOpen, setIsPitchOpen] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);

  // Embedded #contact chat state
  const [contactInput, setContactInput] = useState("");
  const [contactMessages, setContactMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "bot",
      text: "I’m Oscar’s Record of Truth—grounded in the notes behind these 8 projects. Ask about a build, request his resume, or paste a job description to check fit.",
    },
  ]);

  // Self-contained hideable floating Record of Truth drawer state
  const [isFloatingChatOpen, setIsFloatingChatOpen] = useState(false);
  const [floatingContext, setFloatingContext] = useState<string>(
    "Studio Notebook · 09",
  );
  const [floatingInput, setFloatingInput] = useState("");
  const [floatingMessages, setFloatingMessages] = useState<ChatMessage[]>([
    {
      id: 10,
      role: "bot",
      text: "Record of Truth awake. Tap any orbiting note in the constellation—or ask me about Oscar’s work, process, or role fit.",
    },
  ]);

  const floatingThreadRef = useRef<HTMLDivElement | null>(null);
  const contactThreadRef = useRef<HTMLDivElement | null>(null);
  const contactSectionRef = useRef<HTMLElement | null>(null);
  const [isContactVisible, setIsContactVisible] = useState(false);

  const selectedCapabilityObj = useMemo(
    () => CAPABILITIES.find((c) => c.id === selectedCapability) ?? null,
    [selectedCapability],
  );

  useEffect(() => {
    const el = contactSectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsContactVisible(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (floatingThreadRef.current) {
      floatingThreadRef.current.scrollTop =
        floatingThreadRef.current.scrollHeight;
    }
  }, [floatingMessages, isFloatingChatOpen]);

  useEffect(() => {
    if (contactThreadRef.current) {
      contactThreadRef.current.scrollTop =
        contactThreadRef.current.scrollHeight;
    }
  }, [contactMessages]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveModalProject(null);
        setIsNotesDrawerOpen(false);
        setIsPitchOpen(false);
        setIsFloatingChatOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const appendFloatingPrompt = useCallback(
    (rawPrompt: string, contextLabel?: string) => {
      const trimmed = rawPrompt.trim();
      if (!trimmed) return;
      if (contextLabel) {
        setFloatingContext(contextLabel);
      }
      setIsFloatingChatOpen(true);
      const reply = buildRecordOfTruthReply(trimmed);
      const now = Date.now();
      const botMsg: ChatMessage = {
        id: now + 1,
        role: "bot",
        text: reply.text,
        ...(reply.projectSlug ? { projectSlug: reply.projectSlug } : {}),
        ...(reply.projectLabel ? { projectLabel: reply.projectLabel } : {}),
      };
      setFloatingMessages((prev) => [
        ...prev,
        { id: now, role: "user", text: trimmed },
        botMsg,
      ]);
    },
    [],
  );

  const sendContactMessage = useCallback((rawPrompt: string) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed) return;
    const reply = buildRecordOfTruthReply(trimmed);
    const now = Date.now();
    const botMsg: ChatMessage = {
      id: now + 1,
      role: "bot",
      text: reply.text,
      ...(reply.projectSlug ? { projectSlug: reply.projectSlug } : {}),
      ...(reply.projectLabel ? { projectLabel: reply.projectLabel } : {}),
    };
    setContactMessages((prev) => [
      ...prev,
      { id: now, role: "user", text: trimmed },
      botMsg,
    ]);
  }, []);

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contactInput.trim()) return;
    sendContactMessage(contactInput);
    setContactInput("");
  };

  const handleFloatingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!floatingInput.trim()) return;
    appendFloatingPrompt(floatingInput);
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

  const openProjectBySlug = useCallback((slug: string) => {
    const found = NOTEBOOK_PROJECTS.find((p) => p.slug === slug);
    if (found) {
      setActiveModalProject(found);
    }
  }, []);

  return (
    <div className={`${styles.notebookCanvas} ${fontClassName}`}>
      {/* Tactile Notebook Header */}
      <header className={styles.notebookHeader}>
        <div className={styles.headerTopStrip}>
          <div className={styles.headerInner}>
            <Link href="/labs" className={styles.backLink}>
              &larr; All Labs
            </Link>
            <span className={styles.notebookBadge}>NOTEBOOK 09 / 10</span>
          </div>
        </div>

        <div className={styles.headerNavBar}>
          <div className={styles.headerInner}>
            <a href="#top" className={styles.brandMark}>
              <span className={styles.brandName}>Oscar Medina</span>
              <span className={styles.brandSub}>Studio Notebook</span>
            </a>

            <nav className={styles.desktopNav} aria-label="Primary sections">
              <a href="#system" className={styles.navItem}>
                System
              </a>
              <a href="#what-i-do" className={styles.navItem}>
                What I Do
              </a>
              <a href="#about" className={styles.navItem}>
                About
              </a>
              <a href="#looking-for" className={styles.navItem}>
                Looking For
              </a>
              <a href="#contact" className={styles.navItemAccent}>
                Contact
              </a>
            </nav>

            <button
              type="button"
              className={styles.notesDrawerBtn}
              onClick={() => setIsNotesDrawerOpen(true)}
              aria-expanded={isNotesDrawerOpen}
              aria-label="Open notebook index of 8 projects"
            >
              <span>Notes &middot; {NOTEBOOK_PROJECTS.length}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className={styles.pageContainer}>
        {/* Tactile Hero with Editorial Margin Annotation + Studio Workspace Print */}
        <section className={styles.heroBand}>
          <div className={styles.notebookGrid}>
            <div className={styles.mainColumn}>
              <div className={styles.heroLayout}>
                <div className={styles.heroCopy}>
                  <p className={styles.statusTag}>
                    <span className={styles.statusPineDot} aria-hidden="true" />
                    Field notes &middot; Open to full-time &amp; advisory
                  </p>
                  <h1 className={styles.heroTitle}>
                    Good structure makes{" "}
                    <em className={styles.heroEmphasis}>
                      hard work look easy.
                    </em>
                  </h1>
                  <p className={styles.heroLead}>
                    I’m Oscar Medina. I pair product direction with structured
                    AI systems to ship cleaner software, faster—keeping every
                    decision grounded in a single living notebook.
                  </p>
                  <div className={styles.heroActions}>
                    <a href="#system" className={styles.btnPine}>
                      Explore the system &darr;
                    </a>
                    <button
                      type="button"
                      className={styles.btnPaper}
                      onClick={() => setIsPitchOpen(true)}
                    >
                      60-sec pitch
                    </button>
                  </div>
                </div>

                <figure className={styles.studioPhotoCard}>
                  <div className={styles.studioPhotoFrame}>
                    <Image
                      src="/images/studio-workspace.jpg"
                      alt="Oscar Medina's tactile studio workspace with notebooks and warm desk lighting"
                      fill
                      priority
                      sizes="(max-width: 900px) 100vw, 420px"
                      className={styles.studioPhoto}
                    />
                  </div>
                  <figcaption className={styles.studioPhotoCaption}>
                    <span>FIG 00 &middot; STUDIO DESK</span>
                    <span>Graphite, paper &amp; living docs</span>
                  </figcaption>
                </figure>
              </div>
            </div>

            <aside className={styles.marginColumn} aria-label="Hero margin note">
              <div className={styles.marginNoteCard}>
                <span className={styles.marginStamp}>MARGIN NOTE &middot; 00</span>
                <p className={styles.marginText}>
                  Every build starts on paper and settles into one shared Record
                  of Truth—so context compounds instead of scattering across
                  tabs.
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* 01 · The System — Straight into StudioNotebookWebGL */}
        <section id="system" className={styles.notebookSection}>
          <div className={styles.notebookGrid}>
            <div className={styles.mainColumn}>
              <header className={styles.sectionIntro}>
                <p className={styles.sectionKicker}>
                  <span className={styles.kickerNum}>01</span> &middot; The
                  System
                </p>
                <h2 className={styles.sectionHeading}>
                  One living record of truth.{" "}
                  <em className={styles.headingItalic}>
                    Every project builds off it.
                  </em>
                </h2>
                <p className={styles.sectionSub}>
                  Tap any orbiting note to inspect the build—or tap the center
                  seal to send a pine-ink pulse and wake the Record of Truth AI.
                </p>
              </header>

              <StudioNotebookWebGL
                projects={NOTEBOOK_PROJECTS}
                highlightedCapability={selectedCapability}
                highlightedCapabilityLabel={
                  selectedCapabilityObj?.title ?? null
                }
                onClearCapability={() => setSelectedCapability(null)}
                onOpenProjectDetails={(project) =>
                  setActiveModalProject(project)
                }
                onAskRecordOfTruth={appendFloatingPrompt}
              />
            </div>

            <aside
              className={styles.marginColumn}
              aria-label="System margin notes"
            >
              <div className={styles.marginNoteCard}>
                <span className={styles.marginStamp}>HOW IT COMPOUNDS</span>
                <p className={styles.marginText}>
                  Clean structure beats clever prompts. Context flows out from
                  the center seal into each project, and verified patterns flow
                  back in.
                </p>
                <p className={styles.marginMeta}>
                  8 active notes &middot; 1 central wiki
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Approved Quote 1: David Epstein, Range */}
        <div className={styles.quoteBand}>
          <div className={styles.notebookGrid}>
            <div className={styles.mainColumn}>
              <figure className={styles.marginCalloutQuote}>
                <blockquote className={styles.quoteBody}>
                  “AI systems are like savants. They need stable structures and
                  narrow worlds.”
                </blockquote>
                <figcaption className={styles.quoteCite}>
                  &mdash; David Epstein, <em>Range</em>
                </figcaption>
              </figure>
            </div>
            <aside className={styles.marginColumn} aria-hidden="true">
              <span className={styles.marginRuleTag}>REF &middot; I</span>
            </aside>
          </div>
        </div>

        {/* 02 · What I Do */}
        <section id="what-i-do" className={styles.notebookSection}>
          <div className={styles.notebookGrid}>
            <div className={styles.mainColumn}>
              <header className={styles.sectionIntro}>
                <p className={styles.sectionKicker}>
                  <span className={styles.kickerNum}>02</span> &middot; What I
                  Do
                </p>
                <h2 className={styles.sectionHeading}>
                  The history of computing has been one of abstraction.{" "}
                  <em className={styles.headingItalic}>
                    AI is the next level.
                  </em>
                </h2>
                <p className={styles.sectionSub}>
                  It lets you zoom out and go wide. Select any notebook index
                  below to filter the 3D constellation above.
                </p>
              </header>

              <div className={styles.indexGrid}>
                {CAPABILITIES.map((cap) => {
                  const isActive = selectedCapability === cap.id;
                  const matchCount = NOTEBOOK_PROJECTS.filter((p) =>
                    p.capabilities.includes(cap.id),
                  ).length;

                  return (
                    <button
                      key={cap.id}
                      type="button"
                      aria-pressed={isActive}
                      className={`${styles.indexCard} ${isActive ? styles.indexCardActive : ""}`}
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
                      <div className={styles.indexCardTop}>
                        <span className={styles.indexNum}>{cap.index}</span>
                        <span className={styles.indexCount}>
                          {matchCount} notes
                        </span>
                      </div>
                      <h3 className={styles.indexTitle}>{cap.title}</h3>
                      <p className={styles.indexSummary}>{cap.summary}</p>
                      <span className={styles.indexFooterNote}>
                        {isActive ? "Filtering constellation ✓" : cap.marginNote}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <aside
              className={styles.marginColumn}
              aria-label="Capabilities margin note"
            >
              <div className={styles.marginNoteCard}>
                <span className={styles.marginStamp}>CROSS-INDEX</span>
                <p className={styles.marginText}>
                  Each capability acts like a colored tab in the notebook—tap
                  one to isolate the matching projects in the constellation.
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Approved Quote 2: Teddy Schoenfeld */}
        <div className={styles.quoteBand}>
          <div className={styles.notebookGrid}>
            <div className={styles.mainColumn}>
              <figure className={styles.marginCalloutQuote}>
                <blockquote className={styles.quoteBody}>
                  “In a future where AI handles going deep, the humans who are
                  best equipped to go wide—the generalists—will win.”
                </blockquote>
                <figcaption className={styles.quoteCite}>
                  &mdash; Teddy Schoenfeld
                </figcaption>
              </figure>
            </div>
            <aside className={styles.marginColumn} aria-hidden="true">
              <span className={styles.marginRuleTag}>REF &middot; II</span>
            </aside>
          </div>
        </div>

        {/* 03 · About + Margin-Annotated Career Timeline */}
        <section id="about" className={styles.notebookSection}>
          <div className={styles.notebookGrid}>
            <div className={styles.mainColumn}>
              <header className={styles.sectionIntro}>
                <p className={styles.sectionKicker}>
                  <span className={styles.kickerNum}>03</span> &middot; About
                </p>
                <h2 className={styles.sectionHeading}>A bit about me</h2>
              </header>

              <div className={styles.bioProse}>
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
                  <strong>Stand by your work&mdash;humans stay responsible.</strong>
                </p>
              </div>

              <div
                className={styles.timelineSheet}
                aria-label="Career timeline"
              >
                {CAREER_TIMELINE.map((row) => (
                  <div key={row.period} className={styles.timelineItem}>
                    <span className={styles.timelinePeriod}>{row.period}</span>
                    <div className={styles.timelineBody}>
                      <h3 className={styles.timelineRole}>{row.role}</h3>
                      <p className={styles.timelineDetail}>{row.detail}</p>
                      <span className={styles.timelineMarginInline}>
                        {row.margin}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <aside
              className={styles.marginColumn}
              aria-label="About margin notes"
            >
              <div className={styles.marginNoteCard}>
                <span className={styles.marginStamp}>WORKING PRINCIPLE</span>
                <p className={styles.marginText}>
                  Tools accelerate drafts and upkeep, never ownership. Every
                  shipped pixel and product call has a human name beside it.
                </p>
              </div>
              <div className={styles.marginTimelineStack}>
                {CAREER_TIMELINE.map((row) => (
                  <div key={row.period} className={styles.marginTick}>
                    <span className={styles.marginTickLabel}>{row.period}</span>
                    <span className={styles.marginTickText}>{row.margin}</span>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </section>

        {/* Approved Quote 3: Sam Altman */}
        <div className={styles.quoteBand}>
          <div className={styles.notebookGrid}>
            <div className={styles.mainColumn}>
              <figure className={styles.marginCalloutQuote}>
                <blockquote className={styles.quoteBody}>
                  “Become high agency, get good at generating ideas, be very
                  resilient, be very adaptable to a rapidly changing world.”
                </blockquote>
                <figcaption className={styles.quoteCite}>
                  &mdash; Sam Altman
                </figcaption>
              </figure>
            </div>
            <aside className={styles.marginColumn} aria-hidden="true">
              <span className={styles.marginRuleTag}>REF &middot; III</span>
            </aside>
          </div>
        </div>

        {/* 04 · Looking For */}
        <section id="looking-for" className={styles.notebookSection}>
          <div className={styles.notebookGrid}>
            <div className={styles.mainColumn}>
              <header className={styles.sectionIntro}>
                <p className={styles.sectionKicker}>
                  <span className={styles.kickerNum}>04</span> &middot; Looking
                  For
                </p>
                <h2 className={styles.sectionHeading}>What I’m looking for</h2>
              </header>

              <div className={styles.lanesGrid}>
                <article className={styles.laneSheet}>
                  <span className={styles.laneStamp}>FULL-TIME</span>
                  <h3 className={styles.laneTitle}>Senior / Lead Roles</h3>
                  <p className={styles.laneCopy}>
                    Small, high-trust teams where I can set product direction,
                    prototype hands-on, and ship without layers of politics.
                  </p>
                </article>

                <article className={styles.laneSheet}>
                  <span className={styles.laneStamp}>ADVISORY</span>
                  <h3 className={styles.laneTitle}>Focused Sprints</h3>
                  <p className={styles.laneCopy}>
                    Short engagements for 0-to-1 builds, workflow redesigns, or
                    setting up practical AI systems for your team.
                  </p>
                </article>
              </div>
            </div>

            <aside
              className={styles.marginColumn}
              aria-label="Availability margin note"
            >
              <div className={styles.marginNoteCard}>
                <span className={styles.marginStamp}>LOGISTICS</span>
                <p className={styles.marginText}>
                  US-based &middot; Remote or hybrid. Happy to start with a
                  15-minute intro call to see if there’s a real fit.
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Succinct #contact Embedded Record of Truth AI Chat */}
        <section id="contact" className={styles.notebookSection}>
          <div className={styles.notebookGrid}>
            <div className={styles.mainColumn}>
              <div className={styles.embeddedChatSheet}>
                <div className={styles.embeddedChatHeader}>
                  <h2 className={styles.embeddedChatTitle}>
                    Ask my AI&mdash;or send a note.
                  </h2>
                  <a
                    href="mailto:hello@example.com"
                    className={styles.emailDirectLink}
                  >
                    Email Oscar &rarr;
                  </a>
                </div>

                <div
                  ref={contactThreadRef}
                  className={styles.embeddedChatThread}
                  aria-live="polite"
                  aria-label="Embedded Record of Truth chat"
                >
                  {contactMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={
                        msg.role === "user"
                          ? styles.chatBubbleUser
                          : styles.chatBubbleBot
                      }
                    >
                      <p>{msg.text}</p>
                      {msg.projectSlug && msg.projectLabel && (
                        <button
                          type="button"
                          className={styles.chatEvidenceBtn}
                          onClick={() => openProjectBySlug(msg.projectSlug!)}
                        >
                          {msg.projectLabel} &rarr;
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className={styles.promptChipsRow}>
                  <button
                    type="button"
                    className={styles.promptChip}
                    onClick={() =>
                      sendContactMessage(
                        "Can I paste a job description to check JD fit?",
                      )
                    }
                  >
                    Check JD fit
                  </button>
                  <button
                    type="button"
                    className={styles.promptChip}
                    onClick={() =>
                      sendContactMessage("Can you share Oscar’s resume?")
                    }
                  >
                    Get resume
                  </button>
                  <button
                    type="button"
                    className={styles.promptChip}
                    onClick={() =>
                      sendContactMessage(
                        "Tell me a deeper story behind Unified Queue.",
                      )
                    }
                  >
                    Project deep dive
                  </button>
                </div>

                <form
                  className={styles.chatForm}
                  onSubmit={handleContactSubmit}
                >
                  <input
                    type="text"
                    className={styles.chatInput}
                    value={contactInput}
                    onChange={(e) => setContactInput(e.target.value)}
                    placeholder="Ask about a project, request a resume, or paste a JD…"
                    aria-label="Ask Oscar's Record of Truth AI"
                  />
                  <button type="submit" className={styles.chatSubmitBtn}>
                    Send
                  </button>
                </form>
              </div>
            </div>

            <aside
              className={styles.marginColumn}
              aria-label="Contact margin note"
            >
              <div className={styles.marginNoteCard}>
                <span className={styles.marginStamp}>DIRECT LINE</span>
                <p className={styles.marginText}>
                  Same Record of Truth brain as the constellation seal—no intake
                  forms, no waiting.
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Footer Colophon */}
        <footer className={styles.colophon}>
          <span>
            &copy; 2026 Oscar Medina &middot; Built with AI. Stood behind by a
            human.
          </span>
          <div className={styles.colophonLinks}>
            <a href="mailto:hello@example.com" className={styles.colophonLink}>
              Email
            </a>
            <Link href="/labs" className={styles.colophonLink}>
              All Labs
            </Link>
          </div>
        </footer>
      </main>

      {/* Notebook-Margin Project Detail Modal */}
      {activeModalProject && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setActiveModalProject(null)}
        >
          <section
            className={styles.notebookModal}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeModalProject.shortLabel} notebook details`}
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.modalKicker}>
                  NOTE {activeModalProject.index} &middot;{" "}
                  {activeModalProject.year} &middot;{" "}
                  {activeModalProject.category}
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

            <div className={styles.modalBodyGrid}>
              <div className={styles.modalMainNotes}>
                <div className={styles.modalFieldBlock}>
                  <span className={styles.modalFieldLabel}>Before</span>
                  <p className={styles.modalFieldText}>
                    {activeModalProject.before}
                  </p>
                </div>
                <div className={styles.modalFieldBlock}>
                  <span className={styles.modalFieldLabel}>After</span>
                  <p className={styles.modalFieldText}>
                    {activeModalProject.after}
                  </p>
                </div>
                <div className={styles.modalFieldBlock}>
                  <span className={styles.modalFieldLabel}>What I owned</span>
                  <ul className={styles.modalOwnedList}>
                    {activeModalProject.owned.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className={styles.modalOutcomeBox}>
                  <span className={styles.modalFieldLabel}>Outcome</span>
                  <p className={styles.modalFieldText}>
                    {activeModalProject.outcome}
                  </p>
                </div>
              </div>

              <aside className={styles.modalMarginRail}>
                <div className={styles.modalMarginNote}>
                  <span className={styles.marginStamp}>CONTEXT IN</span>
                  <p className={styles.marginText}>
                    {activeModalProject.contextIn}
                  </p>
                </div>
                <div className={styles.modalMarginNote}>
                  <span className={styles.marginStamp}>LEARNINGS BACK</span>
                  <p className={styles.marginText}>
                    {activeModalProject.learningsBack}
                  </p>
                </div>
              </aside>
            </div>

            <footer className={styles.modalFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${activeModalProject.slug}`}
                className={styles.btnPine}
              >
                Read full case page &rarr;
              </Link>
              <button
                type="button"
                className={styles.btnPaper}
                onClick={() => {
                  const target = activeModalProject;
                  setActiveModalProject(null);
                  appendFloatingPrompt(target.aiPrompt, target.shortLabel);
                }}
              >
                Ask AI about this note
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* 60-Sec Pitch Modal */}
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
                <p className={styles.modalKicker}>60-SEC PITCH · STUDIO BRIEF</p>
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

            <div className={styles.pitchBodyStack}>
              <p className={styles.modalFieldText}>
                <strong>Oscar Medina</strong> — Senior Product &amp; Experience
                Lead with 10+ years taking complex products from 0 to 1.
                Looking for Principal or Lead roles where I can set direction
                and still build hands-on.
              </p>
              <ul className={styles.modalOwnedList}>
                <li>
                  Unified Queue: Consolidated a 6-tool operations workflow into
                  one daily app, cutting team review time in half across 120+
                  staff.
                </li>
                <li>
                  v1 Launch: Took an AI-assisted customer platform from rough
                  sketch to live launch in 8 weeks with 14 early design
                  partners.
                </li>
              </ul>
              <p className={styles.modalFieldText}>
                US-based (Remote or Hybrid) &middot; Open to full-time or
                focused advisory sprints &middot; Resume ready on request.
              </p>
            </div>

            <footer className={styles.modalFooter}>
              <a
                href="mailto:hello@example.com?subject=15-min%20intro%20call%20%E2%80%94%20Oscar%20Medina"
                className={styles.btnPine}
              >
                Book 15-min intro &rarr;
              </a>
              <button
                type="button"
                className={styles.btnPaper}
                onClick={handleCopyPitch}
              >
                {copiedPitch ? "Copied pitch ✓" : "Copy pitch"}
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* Slide-out Notes · 8 Drawer */}
      {isNotesDrawerOpen && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setIsNotesDrawerOpen(false)}
        >
          <nav
            className={styles.notesDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="Notebook index of 8 projects"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.drawerHeader}>
              <span className={styles.marginStamp}>
                NOTEBOOK INDEX &middot; {NOTEBOOK_PROJECTS.length} NOTES
              </span>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setIsNotesDrawerOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.drawerList}>
              {NOTEBOOK_PROJECTS.map((project) => (
                <div key={project.slug} className={styles.drawerRow}>
                  <button
                    type="button"
                    className={styles.drawerRowBtn}
                    onClick={() => {
                      setIsNotesDrawerOpen(false);
                      setActiveModalProject(project);
                    }}
                  >
                    <span className={styles.indexNum}>{project.index}</span>
                    <span className={styles.drawerRowMain}>
                      <span className={styles.drawerRowTitle}>
                        {project.shortLabel}
                      </span>
                      <span className={styles.drawerRowSub}>
                        {project.title}
                      </span>
                    </span>
                    <span className={styles.drawerRowYear}>{project.year}</span>
                  </button>
                  <Link
                    href={`/labs/01-warm-editorial/projects/${project.slug}`}
                    className={styles.drawerRowLink}
                    onClick={() => setIsNotesDrawerOpen(false)}
                    aria-label={`Open full case study for ${project.shortLabel}`}
                  >
                    &rarr;
                  </Link>
                </div>
              ))}
            </div>
          </nav>
        </div>
      )}

      {/* Self-Contained Hideable Floating Record of Truth Chat Drawer */}
      <div className={styles.floatingChatWrap}>
        {isFloatingChatOpen ? (
          <section
            className={styles.floatingChatPanel}
            role="dialog"
            aria-label="Record of Truth AI Assistant"
          >
            <header className={styles.floatingChatHeader}>
              <div>
                <span className={styles.floatingChatKicker}>
                  RECORD OF TRUTH &middot; {floatingContext}
                </span>
                <h2 className={styles.floatingChatTitle}>Studio AI Guide</h2>
              </div>
              <button
                type="button"
                className={styles.floatingCloseBtn}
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
                      ? styles.chatBubbleUser
                      : styles.chatBubbleBot
                  }
                >
                  <p>{msg.text}</p>
                  {msg.projectSlug && msg.projectLabel && (
                    <button
                      type="button"
                      className={styles.chatEvidenceBtn}
                      onClick={() => {
                        setIsFloatingChatOpen(false);
                        openProjectBySlug(msg.projectSlug!);
                      }}
                    >
                      {msg.projectLabel} &rarr;
                    </button>
                  )}
                </div>
              ))}
            </div>

            <form
              className={styles.floatingChatForm}
              onSubmit={handleFloatingSubmit}
            >
              <input
                type="text"
                className={styles.chatInput}
                value={floatingInput}
                onChange={(e) => setFloatingInput(e.target.value)}
                placeholder="Ask the Record of Truth…"
                aria-label="Message Record of Truth AI"
              />
              <button type="submit" className={styles.chatSubmitBtn}>
                Ask
              </button>
            </form>
          </section>
        ) : !isContactVisible ? (
          <button
            type="button"
            className={styles.floatingChatToggle}
            onClick={() => setIsFloatingChatOpen(true)}
            aria-label="Open Record of Truth AI chat"
          >
            <span className={styles.statusPineDot} aria-hidden="true" />
            <span>Record of Truth &middot; Ask AI</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
