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
  ArchivalIndexWebGL,
  type ArchivalCapabilityId,
  type ArchivalProjectNode,
} from "./ArchivalIndexWebGL";
import styles from "./archival-index.module.css";

interface ArchivalIndexExperienceProps {
  fontClassName: string;
}

interface ArchivalCapability {
  id: ArchivalCapabilityId;
  index: string;
  title: string;
  summary: string;
  discipline: string;
}

interface ArchivalProjectRecord extends ArchivalProjectNode {
  tier: "flagship" | "archive";
  role: string;
  hubLoop: {
    contextIn: string;
    learningsBack: string;
  };
  caseStudy: {
    before: string;
    after: string;
    owned: string[];
    outcome: string;
  };
  guideReply: string;
}

interface ArchiveChatMessage {
  id: number;
  role: "bot" | "user";
  text: string;
  contextLabel?: string;
  projectSlug?: string;
  projectIndex?: string;
}

const ARCHIVAL_CAPABILITIES: ArchivalCapability[] = [
  {
    id: "product-direction",
    index: "01",
    title: "Product direction",
    summary: "Decide what to build. Cut the rest.",
    discipline: "Strategy & Scope",
  },
  {
    id: "hands-on-craft",
    index: "02",
    title: "Prototyping",
    summary: "Build working software early.",
    discipline: "Design & Code",
  },
  {
    id: "ai-workflows",
    index: "03",
    title: "AI workflows",
    summary: "Practical AI systems that save time.",
    discipline: "Context Systems",
  },
  {
    id: "zero-to-one",
    index: "04",
    title: "0 to 1",
    summary: "Take an idea from sketch to launch.",
    discipline: "Founding Delivery",
  },
];

const ARCHIVAL_PROJECTS: ArchivalProjectRecord[] = [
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
    guidePrompt: "What did Oscar do on Six tools down to one?",
    guideReply:
      "Unified Queue (Cat. 01): Replaced a 6-tab workflow with one prioritized daily queue. Led user interviews, built the working prototype, and shipped the rollout with engineering—cutting daily review time in half across 120+ staff.",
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
    guidePrompt: "How did Oscar build the AI guide?",
    guideReply:
      "AI Guide (Cat. 02): Kept it quiet and hideable by default, grounded every response in structured context from the Record of Truth, and linked answers straight to real proof.",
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
    guidePrompt: "Tell me about the v1 launch project.",
    guideReply:
      "v1 Launch (Cat. 03): Trimmed an oversized concept down to a single core user loop, prototyped in week 2, and shipped v1 in 8 weeks with 14 early design partners.",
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
      outcome: "Sample result: Team exited with one shared plan and calmer weeks.",
    },
    guidePrompt: "What was the two-week roadmap reset?",
    guideReply:
      "Roadmap Reset (Cat. 04): A two-week advisory sprint that aligned product, design, and engineering onto one plain-English quarterly plan with clear owners.",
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
    guidePrompt: "Tell me about the weekly briefs project.",
    guideReply:
      "Weekly Briefs (Cat. 05): Replaced raw spreadsheet exports with a scannable two-minute visual brief so leadership meetings focused on decisions instead of decoding tables.",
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
    guidePrompt: "How does Oscar set up AI workflows?",
    guideReply:
      "AI Ops (Cat. 06): Structured templates grounded in shared team docs with explicit human review gates—automating repetitive prep while humans keep final judgment.",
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
    guidePrompt: "Tell me about the onboarding project.",
    guideReply:
      "Onboarding (Cat. 07): Trimmed a 12-field configuration wall down to a two-step start with smart defaults so new users hit their first win immediately.",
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
    guidePrompt: "Tell me about the UI kit project.",
    guideReply:
      "UI Kit (Cat. 08): Built 15 accessible core components with engineering and short documentation so three squads shipped one cohesive product.",
  },
];

const CHRONOLOGY_LEDGER = [
  {
    index: "I",
    period: "Now",
    role: "Product Lead & Independent Advisor",
    detail:
      "Helping teams simplify messy products, prototype fast, and build practical AI workflows.",
  },
  {
    index: "II",
    period: "Previously",
    role: "Principal Product & Experience Lead (Sample)",
    detail:
      "Led 0-to-1 launches and unified multi-tool internal platforms across product and engineering.",
  },
  {
    index: "III",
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
Work: https://omedina-web.vercel.app

Have a role or project that fits? Open to a 15-minute intro call this week.
— Oscar`;

function resolveArchiveReply(rawInput: string): {
  text: string;
  projectSlug?: string;
  projectIndex?: string;
} {
  const input = rawInput.toLowerCase();

  for (const project of ARCHIVAL_PROJECTS) {
    const titleWords = project.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4);
    const shortWords = project.shortLabel.toLowerCase();
    const matchedTitle = titleWords.some((w) => input.includes(w));
    if (
      input.includes(project.id) ||
      input.includes(shortWords) ||
      input.includes(project.guidePrompt.toLowerCase().slice(0, 22)) ||
      matchedTitle
    ) {
      return {
        text: project.guideReply,
        projectSlug: project.id,
        projectIndex: project.index,
      };
    }
  }

  if (/\b(jd|job description|fit|role|hiring|recruiter)\b/.test(input)) {
    return {
      text: "Paste any job description here and I’ll map it directly against Oscar’s Record of Truth. He’s strongest in Principal / Lead Product roles and 0-to-1 advisory sprints where direction, hands-on prototyping, and practical AI systems meet.",
    };
  }

  if (/\b(resume|cv|pdf|background|history)\b/.test(input)) {
    return {
      text: "Oscar’s current resume covers 10+ years across product direction, hands-on prototyping, and AI systems (US-based, remote or hybrid). Use “Email Oscar” right above to request the latest PDF directly, or open any of the 08 cataloged works for proof.",
    };
  }

  if (/\b(record of truth|overview|system|astrolabe|connect|wiki)\b/.test(input)) {
    return {
      text: "Every project in this catalog draws from one central Record of Truth—living docs, decisions, and patterns—and feeds learnings back when it ships. Tap any numbered work (01–08) on the armillary sphere to inspect its full loop.",
    };
  }

  if (/\b(ai|llm|agent|workflow|abstraction)\b/.test(input)) {
    return {
      text: "Oscar treats AI as the next layer of computing abstraction: clean structure gives AI stable context, AI handles synthesis and upkeep, and humans stay accountable for taste, framing, and final calls.",
    };
  }

  if (/\b(bio|about|who|oscar)\b/.test(input)) {
    return {
      text: "Oscar Medina is a hands-on product generalist who works at the intersection of product direction, design, and engineering—using AI heavily while standing firmly behind every human decision.",
    };
  }

  return {
    text: "I’m grounded in Oscar’s archival Record of Truth (08 cataloged works, capabilities, and availability). Try asking about Unified Queue, v1 Launch, AI workflows, a resume, or paste a job description to check fit.",
  };
}

export function ArchivalIndexExperience({
  fontClassName,
}: ArchivalIndexExperienceProps) {
  const [selectedCapability, setSelectedCapability] =
    useState<ArchivalCapabilityId | null>(null);
  const [isIndexOpen, setIsIndexOpen] = useState(false);
  const [isPitchOpen, setIsPitchOpen] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [activeModalProjectId, setActiveModalProjectId] = useState<
    string | null
  >(null);

  // Embedded #contact chat state
  const [contactInput, setContactInput] = useState("");
  const [contactMessages, setContactMessages] = useState<ArchiveChatMessage[]>([
    {
      id: 1,
      role: "bot",
      text: "Record of Truth online. Ask about any cataloged work (01–08), request Oscar’s resume, or paste a job description to check fit.",
    },
  ]);

  // Self-contained floating Record of Truth chat drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerInput, setDrawerInput] = useState("");
  const [drawerMessages, setDrawerMessages] = useState<ArchiveChatMessage[]>([
    {
      id: 1,
      role: "bot",
      text: "I’m Oscar’s Record of Truth—built on the living archive behind these 08 works. Ask anything or tap any entry on Plate I.",
    },
  ]);

  const drawerEndRef = useRef<HTMLDivElement | null>(null);

  const activeModalProject = useMemo(
    () => ARCHIVAL_PROJECTS.find((p) => p.id === activeModalProjectId) ?? null,
    [activeModalProjectId],
  );

  const highlightedCapabilityLabel = useMemo(() => {
    if (!selectedCapability) return null;
    return (
      ARCHIVAL_CAPABILITIES.find((c) => c.id === selectedCapability)?.title ??
      null
    );
  }, [selectedCapability]);

  useEffect(() => {
    if (!isIndexOpen && !isPitchOpen && !activeModalProjectId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsIndexOpen(false);
        setIsPitchOpen(false);
        setActiveModalProjectId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isIndexOpen, isPitchOpen, activeModalProjectId]);

  useEffect(() => {
    if (isDrawerOpen) {
      drawerEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [drawerMessages, isDrawerOpen]);

  const appendDrawerExchange = useCallback(
    (prompt: string, contextLabel?: string) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;
      const reply = resolveArchiveReply(trimmed);
      const now = Date.now();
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
          text: reply.text,
          ...(reply.projectSlug ? { projectSlug: reply.projectSlug } : {}),
          ...(reply.projectIndex ? { projectIndex: reply.projectIndex } : {}),
        },
      ]);
    },
    [],
  );

  const handleWakeRecordOfTruth = useCallback(
    (prompt: string, contextLabel?: string) => {
      setIsDrawerOpen(true);
      appendDrawerExchange(prompt, contextLabel);
    },
    [appendDrawerExchange],
  );

  const sendContactMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const reply = resolveArchiveReply(trimmed);
    const now = Date.now();
    setContactMessages((prev) => [
      ...prev,
      { id: now, role: "user", text: trimmed },
      {
        id: now + 1,
        role: "bot",
        text: reply.text,
        ...(reply.projectSlug ? { projectSlug: reply.projectSlug } : {}),
        ...(reply.projectIndex ? { projectIndex: reply.projectIndex } : {}),
      },
    ]);
  };

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contactInput.trim()) return;
    sendContactMessage(contactInput);
    setContactInput("");
  };

  const handleDrawerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!drawerInput.trim()) return;
    appendDrawerExchange(drawerInput);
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

  return (
    <div className={`${styles.page} ${fontClassName}`}>
      {/* Top Archival Catalogue Strip */}
      <div className={styles.catalogBar}>
        <div className={styles.catalogBarInner}>
          <Link href="/labs" className={styles.catalogBackLink}>
            &larr; All Labs
          </Link>
          <span className={styles.catalogCode}>
            CAT. 04 / 10 &middot; Archival Index
          </span>
        </div>
      </div>

      {/* Crisp Hairline Museum Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a href="#top" className={styles.wordmark}>
            Oscar Medina
          </a>

          <nav className={styles.nav} aria-label="Primary">
            <a href="#system" className={styles.navLink}>
              Plate I &middot; System
            </a>
            <a href="#practice" className={styles.navLink}>
              Plate II &middot; Practice
            </a>
            <a href="#biography" className={styles.navLink}>
              Plate III &middot; Biography
            </a>
            <a href="#availability" className={styles.navLink}>
              Plate IV &middot; Availability
            </a>
            <a href="#contact" className={styles.navLink}>
              Query
            </a>
          </nav>

          <button
            type="button"
            className={styles.indexBtn}
            onClick={() => setIsIndexOpen(true)}
            aria-expanded={isIndexOpen}
            aria-label="Open archival index of 8 works"
          >
            <span>Index</span>
            <span className={styles.indexCount}>08</span>
          </button>
        </div>
      </header>

      <div className={styles.container}>
        <main id="top">
          {/* Editorial Catalog Hero */}
          <section className={styles.hero}>
            <div className={styles.heroCopy}>
              <p className={styles.heroStatus}>
                <span className={styles.statusPip} aria-hidden="true" />
                <span>FOLIO 2026 &middot; Open to full-time &amp; advisory</span>
              </p>

              <h1 className={styles.heroTitle}>
                Good structure makes{" "}
                <em className={styles.heroItalic}>hard work look easy.</em>
              </h1>

              <p className={styles.heroLead}>
                I’m Oscar Medina. I pair product direction with structured AI
                systems to ship cleaner work, faster.
              </p>

              <div className={styles.heroActions}>
                <a href="#system" className={styles.primaryBtn}>
                  Inspect Plate I &darr;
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

            <figure className={styles.portraitPlate}>
              <div className={styles.portraitMat}>
                <span className={styles.regCornerTL} aria-hidden="true" />
                <span className={styles.regCornerBR} aria-hidden="true" />
                <div className={styles.portraitFrame}>
                  <Image
                    src="/images/placeholder-portrait.jpg"
                    alt="Archival portrait plate of Oscar Medina"
                    fill
                    priority
                    sizes="(max-width: 900px) 100vw, 400px"
                    className={styles.portraitImg}
                  />
                </div>
              </div>
              <figcaption className={styles.portraitCaption}>
                <span>FIG. 00 &middot; PORTRAIT PLATE</span>
                <span>ARCHIVAL EDITION</span>
              </figcaption>
            </figure>
          </section>

          {/* PLATE I · The System (3D Brass Armillary Sphere WebGL) */}
          <section id="system" className={styles.plateSection}>
            <div className={styles.plateHeader}>
              <div>
                <p className={styles.plateLabel}>PLATE I &middot; THE SYSTEM</p>
                <h2 className={styles.plateTitle}>
                  One living record of truth.{" "}
                  <em className={styles.heroItalic}>
                    Every project builds off it.
                  </em>
                </h2>
              </div>
              <p className={styles.plateSub}>
                Select any numbered work on the brass meridian ring to inspect
                its entry—or click the astrolabe core to query the Record of
                Truth directly.
              </p>
            </div>

            <ArchivalIndexWebGL
              projects={ARCHIVAL_PROJECTS}
              highlightedCapability={selectedCapability}
              highlightedCapabilityLabel={highlightedCapabilityLabel}
              onClearCapability={() => setSelectedCapability(null)}
              onOpenProjectDetails={(id) => setActiveModalProjectId(id)}
              onAskRecordOfTruth={handleWakeRecordOfTruth}
            />
          </section>

          {/* Museum Wall Inscription 1: David Epstein */}
          <figure className={styles.inscription}>
            <blockquote className={styles.inscriptionQuote}>
              “AI systems are like savants. They need stable structures and
              narrow worlds.”
            </blockquote>
            <figcaption className={styles.inscriptionCite}>
              &mdash; David Epstein, <em>Range</em>
            </figcaption>
          </figure>

          {/* PLATE II · Practice */}
          <section id="practice" className={styles.plateSection}>
            <div className={styles.plateHeader}>
              <div>
                <p className={styles.plateLabel}>PLATE II &middot; PRACTICE</p>
                <h2 className={styles.plateTitle}>
                  The history of computing has been one of abstraction.{" "}
                  <em className={styles.heroItalic}>AI is the next level.</em>
                </h2>
              </div>
              <p className={styles.plateSub}>
                Select any numbered capability below to illuminate the
                corresponding catalog entries on the Plate I armillary sphere.
              </p>
            </div>

            <div className={styles.practiceLedger} role="list">
              {ARCHIVAL_CAPABILITIES.map((cap) => {
                const isActive = selectedCapability === cap.id;
                const matching = ARCHIVAL_PROJECTS.filter((p) =>
                  p.capabilities.includes(cap.id),
                );
                return (
                  <button
                    key={cap.id}
                    type="button"
                    role="listitem"
                    aria-pressed={isActive}
                    className={`${styles.practiceRow} ${
                      isActive ? styles.practiceRowActive : ""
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
                    <span className={styles.practiceIndex}>{cap.index}</span>
                    <div className={styles.practiceMain}>
                      <h3 className={styles.practiceTitle}>{cap.title}</h3>
                      <p className={styles.practiceSummary}>{cap.summary}</p>
                    </div>
                    <span className={styles.practiceDiscipline}>
                      {cap.discipline}
                    </span>
                    <span className={styles.practiceCount}>
                      {String(matching.length).padStart(2, "0")} works{" "}
                      {isActive ? "· Active" : "→"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Museum Wall Inscription 2: Teddy Schoenfeld */}
          <figure className={styles.inscription}>
            <blockquote className={styles.inscriptionQuote}>
              “In a future where AI handles going deep, the humans who are best
              equipped to go wide—the generalists—will win.”
            </blockquote>
            <figcaption className={styles.inscriptionCite}>
              &mdash; Teddy Schoenfeld
            </figcaption>
          </figure>

          {/* PLATE III · Biography */}
          <section id="biography" className={styles.plateSection}>
            <div className={styles.plateHeader}>
              <div>
                <p className={styles.plateLabel}>PLATE III &middot; BIOGRAPHY</p>
                <h2 className={styles.plateTitle}>Provenance &amp; chronology</h2>
              </div>
              <span className={styles.plateMetaTag}>
                CURATORIAL NOTE &middot; SAMPLE BIO
              </span>
            </div>

            <div className={styles.bioLayout}>
              <div className={styles.bioNarrative}>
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
                  I use AI heavily, and I never blame it when something misses.{" "}
                  <strong>Stand by your work—humans stay responsible.</strong>
                </p>
              </div>

              <ol
                className={styles.chronologyLedger}
                aria-label="Chronological catalog ledger"
              >
                {CHRONOLOGY_LEDGER.map((entry) => (
                  <li key={entry.period} className={styles.chronologyRow}>
                    <div className={styles.chronologyLeft}>
                      <span className={styles.chronologyRoman}>
                        {entry.index}
                      </span>
                      <span className={styles.chronologyPeriod}>
                        {entry.period}
                      </span>
                    </div>
                    <div className={styles.chronologyRight}>
                      <h3 className={styles.chronologyRole}>{entry.role}</h3>
                      <p className={styles.chronologyDetail}>{entry.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Museum Wall Inscription 3: Sam Altman */}
          <figure className={styles.inscription}>
            <blockquote className={styles.inscriptionQuote}>
              “Become high agency, get good at generating ideas, be very
              resilient, be very adaptable to a rapidly changing world.”
            </blockquote>
            <figcaption className={styles.inscriptionCite}>
              &mdash; Sam Altman
            </figcaption>
          </figure>

          {/* PLATE IV · Availability */}
          <section id="availability" className={styles.plateSection}>
            <div className={styles.plateHeader}>
              <div>
                <p className={styles.plateLabel}>
                  PLATE IV &middot; AVAILABILITY
                </p>
                <h2 className={styles.plateTitle}>Current engagements</h2>
              </div>
              <span className={styles.plateMetaTag}>
                US-BASED &middot; REMOTE OR HYBRID
              </span>
            </div>

            <div className={styles.availabilityGrid}>
              <article className={styles.availabilityCard}>
                <div className={styles.availabilityTop}>
                  <span className={styles.availabilityNum}>A · 01</span>
                  <span className={styles.availabilityTag}>Full-time</span>
                </div>
                <h3 className={styles.availabilityTitle}>
                  Senior / Lead Roles
                </h3>
                <p className={styles.availabilityBody}>
                  Small, high-trust teams where I can set product direction,
                  prototype hands-on, and ship without layers of politics.
                </p>
              </article>

              <article className={styles.availabilityCard}>
                <div className={styles.availabilityTop}>
                  <span className={styles.availabilityNum}>A · 02</span>
                  <span className={styles.availabilityTag}>Advisory</span>
                </div>
                <h3 className={styles.availabilityTitle}>Focused Sprints</h3>
                <p className={styles.availabilityBody}>
                  Short engagements for 0-to-1 builds, workflow redesigns, or
                  setting up practical AI systems for your team.
                </p>
              </article>
            </div>
          </section>

          {/* Succinct Embedded Record of Truth AI Chat */}
          <section id="contact" className={styles.contactSection}>
            <div className={styles.contactBox}>
              <div className={styles.contactTop}>
                <div>
                  <p className={styles.plateLabel}>
                    RECORD OF TRUTH &middot; DIRECT QUERY
                  </p>
                  <h2 className={styles.contactTitle}>
                    Query the archive&mdash;or email Oscar.
                  </h2>
                </div>
                <a
                  href="mailto:hello@example.com"
                  className={styles.emailLink}
                >
                  Email Oscar &rarr;
                </a>
              </div>

              <div
                className={styles.contactThread}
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
                    <p className={styles.chatBubbleText}>{msg.text}</p>
                    {msg.projectSlug && msg.projectIndex && (
                      <button
                        type="button"
                        className={styles.chatActionLink}
                        onClick={() => setActiveModalProjectId(msg.projectSlug!)}
                      >
                        Inspect Cat. {msg.projectIndex} &rarr;
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className={styles.contactChips}>
                <button
                  type="button"
                  className={styles.contactChip}
                  onClick={() =>
                    sendContactMessage(
                      "Can I paste a job description to see if Oscar is a good fit?",
                    )
                  }
                >
                  Check JD fit
                </button>
                <button
                  type="button"
                  className={styles.contactChip}
                  onClick={() =>
                    sendContactMessage("Can you share Oscar’s resume?")
                  }
                >
                  Get resume
                </button>
                <button
                  type="button"
                  className={styles.contactChip}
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
                className={styles.contactForm}
                onSubmit={handleContactSubmit}
              >
                <input
                  type="text"
                  className={styles.contactInput}
                  value={contactInput}
                  onChange={(e) => setContactInput(e.target.value)}
                  placeholder="Ask about a project, request a resume, or paste a JD…"
                  aria-label="Query Oscar's Record of Truth archive"
                />
                <button type="submit" className={styles.contactSubmit}>
                  Query
                </button>
              </form>
            </div>
          </section>
        </main>

        {/* Colophon Footer */}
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

      {/* Museum-Catalogue Project Details Modal */}
      {activeModalProject && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setActiveModalProjectId(null)}
        >
          <article
            className={styles.catalogModal}
            role="dialog"
            aria-modal="true"
            aria-label={`Catalog Entry ${activeModalProject.index}: ${activeModalProject.title}`}
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.plateLabel}>
                  CAT. {activeModalProject.index} &middot;{" "}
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
                className={styles.closeBtn}
                onClick={() => setActiveModalProjectId(null)}
              >
                Close
              </button>
            </header>

            <div className={styles.modalBody}>
              <div className={styles.modalGrid}>
                <div className={styles.modalCell}>
                  <span className={styles.modalCellLabel}>01 · BEFORE</span>
                  <p className={styles.modalCellText}>
                    {activeModalProject.caseStudy.before}
                  </p>
                </div>
                <div className={styles.modalCell}>
                  <span className={styles.modalCellLabel}>02 · AFTER</span>
                  <p className={styles.modalCellText}>
                    {activeModalProject.caseStudy.after}
                  </p>
                </div>
              </div>

              <div className={styles.modalGrid}>
                <div className={styles.modalCell}>
                  <span className={styles.modalCellLabel}>
                    03 · RECORD OF TRUTH IN
                  </span>
                  <p className={styles.modalCellText}>
                    {activeModalProject.hubLoop.contextIn}
                  </p>
                </div>
                <div className={styles.modalCell}>
                  <span className={styles.modalCellLabel}>
                    04 · LEARNINGS BACK
                  </span>
                  <p className={styles.modalCellText}>
                    {activeModalProject.hubLoop.learningsBack}
                  </p>
                </div>
              </div>

              <div className={styles.modalOutcome}>
                <span className={styles.modalCellLabel}>05 · OUTCOME</span>
                <p className={styles.modalCellText}>
                  {activeModalProject.caseStudy.outcome}
                </p>
              </div>
            </div>

            <footer className={styles.modalFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${activeModalProject.id}`}
                className={styles.primaryBtn}
              >
                Open full case study &rarr;
              </Link>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => {
                  const target = activeModalProject;
                  setActiveModalProjectId(null);
                  handleWakeRecordOfTruth(
                    target.guidePrompt,
                    `CAT. ${target.index} · ${target.shortLabel}`,
                  );
                }}
              >
                Ask AI about this work
              </button>
            </footer>
          </article>
        </div>
      )}

      {/* 60-Second Pitch Modal */}
      {isPitchOpen && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setIsPitchOpen(false)}
        >
          <section
            className={styles.catalogModal}
            role="dialog"
            aria-modal="true"
            aria-label="60-Second Recruiter Pitch"
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.plateLabel}>
                  DOSSIER &middot; 60-SEC PITCH
                </p>
                <h2 className={styles.modalTitle}>Why talk to Oscar</h2>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setIsPitchOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.modalBody}>
              <div className={styles.modalOutcome}>
                <span className={styles.modalCellLabel}>01 · WHO</span>
                <p className={styles.modalCellText}>
                  <strong>Oscar Medina</strong> — Senior Product &amp;
                  Experience Lead with 10+ years taking complex products from 0
                  to 1. Open to Principal or Lead roles where direction meets
                  hands-on building.
                </p>
              </div>
              <div className={styles.modalGrid}>
                <div className={styles.modalCell}>
                  <span className={styles.modalCellLabel}>02 · PROOF I</span>
                  <p className={styles.modalCellText}>
                    Consolidated a 6-tool operations workflow into one daily
                    app, cutting review time in half across 120+ staff.
                  </p>
                </div>
                <div className={styles.modalCell}>
                  <span className={styles.modalCellLabel}>03 · PROOF II</span>
                  <p className={styles.modalCellText}>
                    Took an AI-assisted platform from rough sketch to live
                    launch in 8 weeks with 14 early design partners.
                  </p>
                </div>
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

      {/* Slide-out Index 08 Drawer */}
      {isIndexOpen && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setIsIndexOpen(false)}
        >
          <aside
            className={styles.indexDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="Archival Index of 8 Works"
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.drawerHeader}>
              <div>
                <p className={styles.plateLabel}>ARCHIVAL INDEX &middot; 08</p>
                <h2 className={styles.drawerTitle}>Cataloged works</h2>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setIsIndexOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.drawerList}>
              {ARCHIVAL_PROJECTS.map((project) => (
                <div key={project.id} className={styles.drawerRow}>
                  <button
                    type="button"
                    className={styles.drawerRowMain}
                    onClick={() => {
                      setIsIndexOpen(false);
                      setActiveModalProjectId(project.id);
                    }}
                  >
                    <span className={styles.drawerRowNum}>{project.index}</span>
                    <span className={styles.drawerRowText}>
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
                    href={`/labs/01-warm-editorial/projects/${project.id}`}
                    className={styles.drawerRowExt}
                    aria-label={`Open full case study for ${project.title}`}
                    onClick={() => setIsIndexOpen(false)}
                  >
                    &rarr;
                  </Link>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Self-Contained Hideable Floating Record of Truth Chat Drawer */}
      <div className={styles.floatingWrap}>
        {isDrawerOpen ? (
          <section
            className={styles.floatingDrawer}
            role="dialog"
            aria-label="Record of Truth AI guide"
          >
            <header className={styles.floatingHeader}>
              <div>
                <p className={styles.floatingKicker}>
                  RECORD OF TRUTH &middot; ARCHIVE AI
                </p>
                <h2 className={styles.floatingTitle}>Ask Oscar’s Archive</h2>
              </div>
              <button
                type="button"
                className={styles.floatingClose}
                onClick={() => setIsDrawerOpen(false)}
                aria-label="Hide Record of Truth chat"
              >
                Hide &times;
              </button>
            </header>

            <div className={styles.floatingThread} aria-live="polite">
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
                  <p className={styles.chatBubbleText}>{msg.text}</p>
                  {msg.projectSlug && msg.projectIndex && (
                    <button
                      type="button"
                      className={styles.chatActionLink}
                      onClick={() => {
                        setIsDrawerOpen(false);
                        setActiveModalProjectId(msg.projectSlug!);
                      }}
                    >
                      Inspect Cat. {msg.projectIndex} &rarr;
                    </button>
                  )}
                </div>
              ))}
              <div ref={drawerEndRef} />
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
                placeholder="Ask about a work, JD fit, or resume…"
                aria-label="Message Record of Truth AI"
              />
              <button type="submit" className={styles.floatingSend}>
                Send
              </button>
            </form>
          </section>
        ) : (
          <button
            type="button"
            className={styles.floatingLauncher}
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Open Record of Truth AI chat"
          >
            <span className={styles.launcherDot} aria-hidden="true" />
            <span>Record of Truth &middot; Ask AI</span>
          </button>
        )}
      </div>
    </div>
  );
}
