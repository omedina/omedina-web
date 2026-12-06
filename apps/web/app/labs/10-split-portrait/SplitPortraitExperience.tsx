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
  SplitPortraitWebGL,
  type SplitCapabilityId,
  type SplitProjectItem,
} from "./SplitPortraitWebGL";
import styles from "./split-portrait.module.css";

interface SplitPortraitExperienceProps {
  fontClassName: string;
}

interface CapabilityCard {
  id: SplitCapabilityId;
  index: string;
  title: string;
  summary: string;
}

interface ChatAction {
  label: string;
  projectId?: string;
  sectionId?: string;
}

interface ChatMessage {
  id: string;
  role: "bot" | "user";
  text: string;
  action?: ChatAction;
}

const CAPABILITIES: CapabilityCard[] = [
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

const PROJECTS: SplitProjectItem[] = [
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
    guidePrompt: "What did Oscar do on Six tools down to one?",
    guideReply:
      "Turned a 6-tab operations workflow into one prioritized daily queue—leading user interviews, prototyping hands-on, and shipping with engineering across 120+ staff.",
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
    guidePrompt: "How did Oscar build the AI guide?",
    guideReply:
      "Kept it quiet and hideable by default, grounded every answer in structured context from the Record of Truth, and linked replies directly to real proof.",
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
    guidePrompt: "Tell me about the v1 launch project.",
    guideReply:
      "Trimmed an oversized 20-feature concept down to one core loop, prototyped in week 2, and shipped v1 in 8 weeks with 14 early design partners.",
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
      outcome: "Team exited with one shared plan and calmer execution weeks.",
    },
    guidePrompt: "What was the two-week roadmap reset?",
    guideReply:
      "A focused two-week advisory sprint that aligned product, design, and engineering around one plain-English quarterly plan with clear cut lines.",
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
      outcome: "Meetings shifted from decoding charts to making decisions.",
    },
    guidePrompt: "Tell me about the weekly briefs project.",
    guideReply:
      "Replaced raw spreadsheet exports with a scannable two-minute executive brief—takeaways up top, raw data one click away.",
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
      outcome: "Cut prep time dramatically while keeping the quality bar high.",
    },
    guidePrompt: "How does Oscar set up AI workflows?",
    guideReply:
      "Grounds AI templates in structured team context rather than blank prompts, automating repetitive prep while keeping humans on final judgment calls.",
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
    guidePrompt: "Tell me about the onboarding project.",
    guideReply:
      "Trimmed a 12-field setup wall down to a two-step start with smart defaults so new users saw real value within two minutes.",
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
      outcome: "Products felt unified and squads shipped noticeably faster.",
    },
    guidePrompt: "Tell me about the UI kit project.",
    guideReply:
      "Built 15 accessible, well-documented core components with engineering so three squads shipped like one cohesive product.",
  },
];

const CAREER_SNAPSHOT = [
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

const SECTION_NAV = [
  { id: "system", index: "01", label: "The System" },
  { id: "capabilities", index: "02", label: "What I Do" },
  { id: "about", index: "03", label: "About" },
  { id: "looking-for", index: "04", label: "Looking For" },
  { id: "contact", index: "05", label: "Ask AI" },
];

const INITIAL_GREETING =
  "I’m Oscar’s Record of Truth—built on the living wiki behind his work. Ask about any project, grab his resume, or paste a job description to check fit.";

function resolveRecordOfTruthReply(rawInput: string): {
  text: string;
  action?: ChatAction;
} {
  const input = rawInput.trim().toLowerCase();

  for (const project of PROJECTS) {
    const titleKeywords = project.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4);
    const shortWords = project.shortLabel
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2);

    if (
      input.includes(project.id) ||
      input.includes(project.shortLabel.toLowerCase()) ||
      titleKeywords.some((w) => input.includes(w)) ||
      shortWords.some((w) => w.length > 4 && input.includes(w))
    ) {
      return {
        text: project.guideReply,
        action: {
          label: `Open ${project.index} · ${project.shortLabel}`,
          projectId: project.id,
        },
      };
    }
  }

  if (
    input.length > 130 ||
    /\b(job description|jd|fit|requirements|qualifications|responsibilities|paste)\b/.test(
      input,
    )
  ) {
    return {
      text: "Drop any job link or description right here. I compare the role against Oscar’s full Record of Truth—highlighting exact project matches, leadership scope, and any honest gaps in seconds.",
      action: { label: "See Looking For", sectionId: "looking-for" },
    };
  }

  if (/\b(resume|cv|pdf|download)\b/.test(input)) {
    return {
      text: "Snapshot from Oscar’s Record of Truth: 10+ years leading product direction, hands-on prototyping, and practical AI systems (0-to-1 launches & multi-team redesigns). Email Oscar or request a tailored PDF right here.",
      action: { label: "Jump to About", sectionId: "about" },
    };
  }

  if (/\b(advis|sprint|consult|client|freelance|contract)\b/.test(input)) {
    return {
      text: "For founders and small teams, Oscar takes on focused advisory sprints around 0-to-1 builds, workflow redesigns, and setting up practical AI systems.",
      action: { label: "See Advisory lane", sectionId: "looking-for" },
    };
  }

  if (/\b(bio|about|who|background|experience|career)\b/.test(input)) {
    return {
      text: "Oscar is a hands-on product generalist who moves easily between strategy, prototyping, and practical AI systems. He uses AI heavily—and stands behind every piece of work himself.",
      action: { label: "Jump to About", sectionId: "about" },
    };
  }

  if (/\b(contact|reach|email|call|meet|hello|hi|hey)\b/.test(input)) {
    return {
      text: "You can email Oscar directly via hello@example.com, or keep asking me here—I’m grounded in his Record of Truth and can walk through any build in detail.",
      action: { label: "Go to Contact", sectionId: "contact" },
    };
  }

  return {
    text: "Oscar keeps one living Record of Truth at the center of everything he builds—so AI handles upkeep and every project compounds. Tap any medallion in the bronze helix or ask me about Unified Queue, AI Guide, or v1 Launch.",
    action: { label: "Explore the System", sectionId: "system" },
  };
}

export function SplitPortraitExperience({
  fontClassName,
}: SplitPortraitExperienceProps) {
  const [selectedCapability, setSelectedCapability] =
    useState<SplitCapabilityId | null>(null);
  const [activeSection, setActiveSection] = useState<string>("system");
  const [modalProject, setModalProject] = useState<SplitProjectItem | null>(
    null,
  );

  // Embedded #contact chat state
  const [embeddedInput, setEmbeddedInput] = useState("");
  const [embeddedMessages, setEmbeddedMessages] = useState<ChatMessage[]>([
    {
      id: "embed-0",
      role: "bot",
      text: INITIAL_GREETING,
    },
  ]);

  // Self-contained floating Record of Truth drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerInput, setDrawerInput] = useState("");
  const [drawerMessages, setDrawerMessages] = useState<ChatMessage[]>([
    {
      id: "drawer-0",
      role: "bot",
      text: INITIAL_GREETING,
    },
  ]);

  const drawerEndRef = useRef<HTMLDivElement | null>(null);
  const embeddedEndRef = useRef<HTMLDivElement | null>(null);

  // Track active section for the sticky left column nav
  useEffect(() => {
    const ids = SECTION_NAV.map((s) => s.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top) -
              Math.abs(b.boundingClientRect.top),
          );
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-18% 0px -55% 0px",
        threshold: [0.05, 0.25],
      },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Close modal or drawer on Escape
  useEffect(() => {
    if (!modalProject && !drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (modalProject) {
          setModalProject(null);
        } else if (drawerOpen) {
          setDrawerOpen(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalProject, drawerOpen]);

  useEffect(() => {
    if (drawerOpen) {
      drawerEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [drawerMessages, drawerOpen]);

  useEffect(() => {
    if (embeddedMessages.length > 1) {
      embeddedEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [embeddedMessages]);

  const pushDrawerPrompt = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const reply = resolveRecordOfTruthReply(trimmed);
    const stamp = Date.now();
    setDrawerMessages((prev) => [
      ...prev,
      { id: `du-${stamp}`, role: "user", text: trimmed },
      {
        id: `db-${stamp + 1}`,
        role: "bot",
        text: reply.text,
        ...(reply.action ? { action: reply.action } : {}),
      },
    ]);
  }, []);

  const pushEmbeddedPrompt = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const reply = resolveRecordOfTruthReply(trimmed);
    const stamp = Date.now();
    setEmbeddedMessages((prev) => [
      ...prev,
      { id: `eu-${stamp}`, role: "user", text: trimmed },
      {
        id: `eb-${stamp + 1}`,
        role: "bot",
        text: reply.text,
        ...(reply.action ? { action: reply.action } : {}),
      },
    ]);
  }, []);

  const handleWakeCenterAI = useCallback(() => {
    setDrawerOpen(true);
  }, []);

  const handleAskAboutProject = useCallback(
    (project: SplitProjectItem) => {
      setModalProject(null);
      setDrawerOpen(true);
      pushDrawerPrompt(project.guidePrompt);
    },
    [pushDrawerPrompt],
  );

  const handleChatAction = useCallback((action: ChatAction) => {
    if (action.projectId) {
      const found = PROJECTS.find((p) => p.id === action.projectId);
      if (found) {
        setModalProject(found);
        return;
      }
    }
    if (action.sectionId) {
      setDrawerOpen(false);
      document
        .getElementById(action.sectionId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleEmbeddedSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!embeddedInput.trim()) return;
    pushEmbeddedPrompt(embeddedInput);
    setEmbeddedInput("");
  };

  const handleDrawerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!drawerInput.trim()) return;
    pushDrawerPrompt(drawerInput);
    setDrawerInput("");
  };

  const activeCapabilityObj =
    CAPABILITIES.find((c) => c.id === selectedCapability) ?? null;

  return (
    <div className={`${styles.page} ${fontClassName}`}>
      <div className={styles.splitShell}>
        {/* ================================================================
            LEFT STICKY PERSONAL COLUMN
            ================================================================ */}
        <aside className={styles.leftColumn} aria-label="Oscar Medina overview">
          <div className={styles.leftInner}>
            <div className={styles.leftTopBar}>
              <Link href="/labs" className={styles.backLink}>
                &larr; All Labs
              </Link>
              <span className={styles.labBadge}>10 / 10 &middot; Split</span>
            </div>

            <div className={styles.portraitCard}>
              <div className={styles.portraitFrame}>
                <Image
                  src="/images/coastal-portrait.jpg"
                  alt="Oscar Medina coastal editorial portrait"
                  fill
                  priority
                  sizes="(max-width: 1023px) 100vw, 340px"
                  className={styles.portraitImg}
                />
              </div>
              <div className={styles.portraitCaption}>
                <span>OSCAR MEDINA</span>
                <span className={styles.statusInline}>
                  <span className={styles.statusDot} aria-hidden="true" />
                  Open to roles &amp; advisory
                </span>
              </div>
            </div>

            <div className={styles.leftIntro}>
              <h1 className={styles.leftHeading}>
                Good structure makes{" "}
                <span className={styles.serifItalic}>
                  hard work look easy.
                </span>
              </h1>
              <p className={styles.leftBio}>
                I pair product direction with structured AI systems to ship
                cleaner software, faster.
              </p>
            </div>

            <nav className={styles.leftNav} aria-label="Section navigation">
              {SECTION_NAV.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`${styles.leftNavLink} ${isActive ? styles.leftNavLinkActive : ""}`}
                    aria-current={isActive ? "location" : undefined}
                  >
                    <span className={styles.leftNavIndex}>{item.index}</span>
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>

            <div className={styles.leftSignatureBlock}>
              <p className={styles.signatureLine}>Stand by your work</p>
              <p className={styles.signatureSub}>
                Humans stay responsible &middot; US-based
              </p>
            </div>
          </div>
        </aside>

        {/* ================================================================
            RIGHT SCROLLABLE EDITORIAL COLUMN
            ================================================================ */}
        <main className={styles.rightColumn}>
          {/* 01 · The System — Straight into the 3D Sculpted Bronze Ribbon Helix */}
          <section id="system" className={styles.sectionFirst}>
            <div className={styles.sectionHeader}>
              <p className={styles.kicker}>
                <span className={styles.kickerNum}>01</span> &middot; The System
              </p>
              <h2 className={styles.sectionTitle}>
                One living record of truth.{" "}
                <span className={styles.serifItalic}>
                  Every project builds off it.
                </span>
              </h2>
              <p className={styles.sectionLead}>
                Select any orbiting medallion to inspect the build—or tap the
                center core to send a pulse and talk directly to my Record of
                Truth AI.
              </p>
            </div>

            <SplitPortraitWebGL
              projects={PROJECTS}
              highlightedCapability={selectedCapability}
              capabilityLabel={activeCapabilityObj?.title ?? null}
              onClearCapability={() => setSelectedCapability(null)}
              onOpenProjectDetails={(project) => setModalProject(project)}
              onAskAboutProject={handleAskAboutProject}
              onWakeCenterAI={handleWakeCenterAI}
            />
          </section>

          {/* Quote Pause Band 1 — David Epstein, Range (verbatim) */}
          <figure className={styles.quoteBand}>
            <blockquote className={styles.quoteText}>
              “AI systems are like savants. They need stable structures and
              narrow worlds.”
            </blockquote>
            <figcaption className={styles.quoteCite}>
              &mdash; David Epstein, <em>Range</em>
            </figcaption>
          </figure>

          {/* 02 · What I Do — Abstraction Thesis + 2x2 Capability Grid */}
          <section id="capabilities" className={styles.section}>
            <div className={styles.sectionHeader}>
              <p className={styles.kicker}>
                <span className={styles.kickerNum}>02</span> &middot; What I Do
              </p>
              <h2 className={styles.sectionTitle}>
                The history of computing has been one of abstraction.{" "}
                <span className={styles.serifItalic}>
                  AI is the next level.
                </span>
              </h2>
              <p className={styles.sectionLead}>
                It lets you zoom out and go wide. Select any capability below to
                filter the bronze helix above.
              </p>
            </div>

            <div className={styles.capGrid}>
              {CAPABILITIES.map((cap) => {
                const isActive = selectedCapability === cap.id;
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
                      setSelectedCapability(next);
                      if (next) {
                        document
                          .getElementById("system")
                          ?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                          });
                      }
                    }}
                  >
                    <div className={styles.capCardTop}>
                      <span className={styles.kickerNum}>{cap.index}</span>
                      <span className={styles.capCount}>{count} builds</span>
                    </div>
                    <h3 className={styles.capTitle}>{cap.title}</h3>
                    <p className={styles.capSummary}>{cap.summary}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Quote Pause Band 2 — Teddy Schoenfeld (verbatim) */}
          <figure className={styles.quoteBand}>
            <blockquote className={styles.quoteText}>
              “In a future where AI handles going deep, the humans who are best
              equipped to go wide—the generalists—will win.”
            </blockquote>
            <figcaption className={styles.quoteCite}>
              &mdash; Teddy Schoenfeld
            </figcaption>
          </figure>

          {/* 03 · About — Bio + Career Snapshot */}
          <section id="about" className={styles.section}>
            <div className={styles.sectionHeader}>
              <p className={styles.kicker}>
                <span className={styles.kickerNum}>03</span> &middot; About
              </p>
              <h2 className={styles.sectionTitle}>A bit about me</h2>
            </div>

            <div className={styles.aboutGrid}>
              <div className={styles.bioStack}>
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

              <div className={styles.careerList} aria-label="Career snapshot">
                {CAREER_SNAPSHOT.map((item) => (
                  <div key={item.period} className={styles.careerRow}>
                    <span className={styles.careerPeriod}>{item.period}</span>
                    <div>
                      <h3 className={styles.careerRole}>{item.role}</h3>
                      <p className={styles.careerDetail}>{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Quote Pause Band 3 — Sam Altman (verbatim) */}
          <figure className={styles.quoteBand}>
            <blockquote className={styles.quoteText}>
              “Become high agency, get good at generating ideas, be very
              resilient, be very adaptable to a rapidly changing world.”
            </blockquote>
            <figcaption className={styles.quoteCite}>
              &mdash; Sam Altman
            </figcaption>
          </figure>

          {/* 04 · Looking For — Full-time & Advisory */}
          <section id="looking-for" className={styles.section}>
            <div className={styles.sectionHeader}>
              <p className={styles.kicker}>
                <span className={styles.kickerNum}>04</span> &middot; Looking
                For
              </p>
              <h2 className={styles.sectionTitle}>
                Where I can add the most leverage
              </h2>
            </div>

            <div className={styles.lanesGrid}>
              <div className={styles.laneCard}>
                <p className={styles.laneTag}>Full-time</p>
                <h3 className={styles.laneTitle}>Senior / Lead Roles</h3>
                <p className={styles.laneBody}>
                  Small, high-trust teams where I can set product direction,
                  prototype hands-on, and ship without layers of politics.
                </p>
              </div>

              <div className={styles.laneCard}>
                <p className={styles.laneTag}>Advisory</p>
                <h3 className={styles.laneTitle}>Focused Sprints</h3>
                <p className={styles.laneBody}>
                  Short engagements for 0-to-1 builds, workflow redesigns, or
                  setting up practical AI systems for your team.
                </p>
              </div>
            </div>
          </section>

          {/* #contact — Succinct Embedded Record of Truth AI Chat + Email */}
          <section id="contact" className={styles.section}>
            <div className={styles.contactBox}>
              <div className={styles.contactTop}>
                <h2 className={styles.contactHeading}>
                  Ask my AI&mdash;or email me.
                </h2>
                <a
                  href="mailto:hello@example.com"
                  className={styles.emailLink}
                >
                  Email Oscar &rarr;
                </a>
              </div>

              <div
                className={styles.chatThread}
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
                    <p>{msg.text}</p>
                    {msg.action && (
                      <button
                        type="button"
                        className={styles.chatActionBtn}
                        onClick={() => handleChatAction(msg.action!)}
                      >
                        {msg.action.label} &rarr;
                      </button>
                    )}
                  </div>
                ))}
                <div ref={embeddedEndRef} />
              </div>

              <div className={styles.chatChips}>
                <button
                  type="button"
                  className={styles.chatChip}
                  onClick={() =>
                    pushEmbeddedPrompt(
                      "Can I paste a job description to check if Oscar is a fit?",
                    )
                  }
                >
                  Check JD fit
                </button>
                <button
                  type="button"
                  className={styles.chatChip}
                  onClick={() =>
                    pushEmbeddedPrompt("Can you share Oscar’s resume?")
                  }
                >
                  Get resume
                </button>
                <button
                  type="button"
                  className={styles.chatChip}
                  onClick={() =>
                    pushEmbeddedPrompt(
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
                  placeholder="Ask anything, request a resume, or paste a job description…"
                  aria-label="Ask Oscar's Record of Truth AI"
                />
                <button type="submit" className={styles.chatSubmit}>
                  Send
                </button>
              </form>
            </div>
          </section>

          {/* Footer Colophon */}
          <footer className={styles.footer}>
            <span>
              &copy; 2026 Oscar Medina &middot; Built with AI. Stood behind by a
              human.
            </span>
            <Link href="/labs" className={styles.footerLink}>
              All Labs &rarr;
            </Link>
          </footer>
        </main>
      </div>

      {/* ==================================================================
          SPLIT-EDITORIAL PROJECT DETAILS MODAL
          ================================================================== */}
      {modalProject && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="split-project-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalProject(null);
          }}
        >
          <div className={styles.modalPanel}>
            {/* Left dark umber plate */}
            <div className={styles.modalLeft}>
              <div className={styles.modalMetaRow}>
                <span>
                  {modalProject.index} &middot; {modalProject.category}
                </span>
                <span>{modalProject.year}</span>
              </div>

              <h3
                id="split-project-modal-title"
                className={styles.modalTitle}
              >
                {modalProject.title}
              </h3>
              <p className={styles.modalRole}>{modalProject.role}</p>
              <p className={styles.modalSummary}>{modalProject.summary}</p>

              <div className={styles.modalHubBox}>
                <p className={styles.modalHubLabel}>Record of Truth Loop</p>
                <p className={styles.modalHubRow}>
                  <strong>Context in:</strong> {modalProject.hubLoop.contextIn}
                </p>
                <p className={styles.modalHubRow}>
                  <strong>Learnings back:</strong>{" "}
                  {modalProject.hubLoop.learningsBack}
                </p>
              </div>

              <div className={styles.modalLeftActions}>
                <Link
                  href={`/labs/01-warm-editorial/projects/${modalProject.id}`}
                  className={styles.modalPrimaryLink}
                >
                  Open full case study &rarr;
                </Link>
                <button
                  type="button"
                  className={styles.modalSecondaryBtn}
                  onClick={() => handleAskAboutProject(modalProject)}
                >
                  Ask AI about this
                </button>
              </div>
            </div>

            {/* Right warm linen editorial plate */}
            <div className={styles.modalRight}>
              <div className={styles.modalRightTop}>
                <span className={styles.modalRightLabel}>Case Snapshot</span>
                <button
                  type="button"
                  className={styles.modalCloseBtn}
                  onClick={() => setModalProject(null)}
                  aria-label="Close project details"
                >
                  &times;
                </button>
              </div>

              <div className={styles.modalBlock}>
                <h4>Before</h4>
                <p>{modalProject.caseStudy.before}</p>
              </div>

              <div className={styles.modalBlock}>
                <h4>After</h4>
                <p>{modalProject.caseStudy.after}</p>
              </div>

              <div className={styles.modalBlock}>
                <h4>What I owned</h4>
                <ul className={styles.modalList}>
                  {modalProject.caseStudy.owned.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.modalOutcome}>
                <span>Outcome</span>
                <p>{modalProject.caseStudy.outcome}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================
          SELF-CONTAINED HIDEABLE FLOATING RECORD OF TRUTH DRAWER
          ================================================================== */}
      <div className={styles.drawerAnchor}>
        {drawerOpen ? (
          <section
            className={styles.drawerPanel}
            aria-label="Record of Truth AI drawer"
          >
            <header className={styles.drawerHeader}>
              <div>
                <p className={styles.drawerKicker}>Record of Truth</p>
                <p className={styles.drawerSub}>Oscar’s living AI guide</p>
              </div>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => setDrawerOpen(false)}
                aria-label="Hide Record of Truth AI drawer"
              >
                Hide
              </button>
            </header>

            <div className={styles.drawerThread} aria-live="polite">
              {drawerMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === "user"
                      ? styles.drawerBubbleUser
                      : styles.drawerBubbleBot
                  }
                >
                  <p>{msg.text}</p>
                  {msg.action && (
                    <button
                      type="button"
                      className={styles.chatActionBtn}
                      onClick={() => handleChatAction(msg.action!)}
                    >
                      {msg.action.label} &rarr;
                    </button>
                  )}
                </div>
              ))}
              <div ref={drawerEndRef} />
            </div>

            <div className={styles.drawerChips}>
              <button
                type="button"
                className={styles.drawerChip}
                onClick={() =>
                  pushDrawerPrompt(
                    "Can I paste a job description to see if Oscar is a fit?",
                  )
                }
              >
                Check JD fit
              </button>
              <button
                type="button"
                className={styles.drawerChip}
                onClick={() =>
                  pushDrawerPrompt("Can you share Oscar’s resume?")
                }
              >
                Get resume
              </button>
              <button
                type="button"
                className={styles.drawerChip}
                onClick={() =>
                  pushDrawerPrompt("How does Oscar work with advisory clients?")
                }
              >
                Advisory
              </button>
            </div>

            <form className={styles.drawerForm} onSubmit={handleDrawerSubmit}>
              <input
                type="text"
                className={styles.drawerInput}
                value={drawerInput}
                onChange={(e) => setDrawerInput(e.target.value)}
                placeholder="Ask Oscar’s Record of Truth…"
                aria-label="Message Oscar's Record of Truth"
              />
              <button type="submit" className={styles.drawerSendBtn}>
                Send
              </button>
            </form>
          </section>
        ) : (
          <button
            type="button"
            className={styles.drawerPill}
            onClick={() => setDrawerOpen(true)}
            aria-label="Open Record of Truth AI guide"
          >
            <span className={styles.drawerPillDot} aria-hidden="true" />
            <span>Record of Truth</span>
            <span className={styles.drawerPillTag}>Ask AI</span>
          </button>
        )}
      </div>
    </div>
  );
}
