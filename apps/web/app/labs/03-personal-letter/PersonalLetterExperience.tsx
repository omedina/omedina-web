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
  PersonalLetterWebGL,
  type LetterCapabilityId,
  type LetterProject,
} from "./PersonalLetterWebGL";
import styles from "./personal-letter.module.css";

interface PersonalLetterExperienceProps {
  fontClassName: string;
}

interface CapabilityEntry {
  id: LetterCapabilityId;
  index: string;
  title: string;
  note: string;
}

interface ChatMessage {
  id: number;
  role: "bot" | "user";
  text: string;
  action?: {
    label: string;
    slug?: string;
    sectionId?: string;
  };
}

const LETTER_CAPABILITIES: CapabilityEntry[] = [
  {
    id: "product-direction",
    index: "01",
    title: "Product direction",
    note: "Decide what to build, sequence the bets, and cut the noise.",
  },
  {
    id: "hands-on-craft",
    index: "02",
    title: "Prototyping",
    note: "Build working software early so real people can react to it.",
  },
  {
    id: "ai-workflows",
    index: "03",
    title: "AI workflows",
    note: "Practical, context-grounded AI systems that compound over time.",
  },
  {
    id: "zero-to-one",
    index: "04",
    title: "0 to 1",
    note: "Take an ambiguous sketch to a focused v1 shipped on schedule.",
  },
];

const LETTER_PROJECTS: LetterProject[] = [
  {
    slug: "meridian-workspace",
    index: "01",
    year: "2025",
    category: "Redesign",
    shortLabel: "Unified Queue",
    title: "Six tools down to one",
    role: "Lead Product & Design",
    summary: "Replaced six disconnected tabs with one prioritized daily queue.",
    capabilities: ["product-direction", "hands-on-craft"],
    before:
      "Routine daily reviews were spread across six tabs, spreadsheets, and Slack threads. New hires took weeks just to learn the sequence.",
    after:
      "One prioritized daily queue with plain-English statuses and a quick side drawer—everything needed for a decision sits in one view.",
    owned: [
      "User interviews and end-to-end workflow audit",
      "Working interactive prototype tested with early teams",
      "Phased rollout plan alongside engineering",
    ],
    outcome:
      "Cut daily review time in half across 120+ staff and noticeably lowered routine support tickets.",
    askPrompt: "Tell me a deeper story behind Unified Queue.",
    aiAnswer:
      "Unified Queue collapsed six scattered ops tools into one calm daily workspace. Oscar led user interviews, built the clickable prototype early, and shipped the rollout with engineering—cutting daily review time in half across 120+ staff.",
  },
  {
    slug: "atelier-guide",
    index: "02",
    year: "2025",
    category: "AI Product",
    shortLabel: "AI Guide",
    title: "Page-aware AI guide",
    role: "Product & Builder",
    summary:
      "A hideable guide grounded in structured context that links straight to proof.",
    capabilities: ["ai-workflows", "hands-on-craft"],
    before:
      "Generic chat pop-ups interrupted readers, gave vague answers, and had zero awareness of what the visitor was actually looking at.",
    after:
      "A quiet, hideable guide tied directly to the page context—short answers paired with one-click links to real evidence.",
    owned: [
      "Interaction model and calm, hideable UI",
      "Context-aware prompts grounded in the central record of truth",
      "Working prototype and answer-quality testing",
    ],
    outcome:
      "Visitors got tailored answers in seconds without cluttering or interrupting the reading experience.",
    askPrompt: "How did Oscar build the AI Guide?",
    aiAnswer:
      "AI Guide was designed to stay invisible until invited. Grounded directly in Oscar’s structured Record of Truth, it gives concise answers linked straight back to real case studies instead of generic chatbot fluff.",
  },
  {
    slug: "northstar-launch",
    index: "03",
    year: "2024",
    category: "0 to 1",
    shortLabel: "v1 Launch",
    title: "v1 shipped on time",
    role: "Founding Product Partner",
    summary:
      "Trimmed an oversized 20-feature concept into one clean v1 shipped in 8 weeks.",
    capabilities: ["zero-to-one", "product-direction"],
    before:
      "An early concept carried twenty competing features, shifting specs, and a tight window to prove real customer demand.",
    after:
      "A focused v1 built around one core user loop—prototyped in week two and shipped on schedule with weekly updates.",
    owned: [
      "Cut scope down to the single core customer loop",
      "Working prototype used in early customer calls",
      "Weekly shipping cadence across product and engineering",
    ],
    outcome:
      "Shipped cleanly in 8 weeks with 14 early design partners actively using v1.",
    askPrompt: "Walk me through the v1 Launch project.",
    aiAnswer:
      "On v1 Launch, Oscar cut a sprawling 20-feature spec down to one core user loop, got a working prototype into customer hands by week two, and shipped v1 in 8 weeks with 14 design partners.",
  },
  {
    slug: "clarity-sprint",
    index: "04",
    year: "2025",
    category: "Advisory",
    shortLabel: "Roadmap Reset",
    title: "Two-week roadmap reset",
    role: "Product Advisor",
    summary:
      "Turned three competing quarterly plans into one plain-English list with owners.",
    capabilities: ["product-direction"],
    before:
      "Product, design, and engineering were pulling toward three different quarterly goals with overlapping priorities.",
    after:
      "One plain-English quarterly plan with named owners, clear cut lines, and calmer weekly reviews.",
    owned: [
      "Facilitated leadership working sessions",
      "Authored the one-page quarterly plan and decision log",
    ],
    outcome:
      "The team exited the two-week sprint with one shared plan and far less weekly thrash.",
    askPrompt: "What happened in the Roadmap Reset sprint?",
    aiAnswer:
      "Roadmap Reset was a focused two-week advisory sprint that turned three competing departmental roadmaps into a single plain-English quarterly plan with clear owners and cut lines.",
  },
  {
    slug: "executive-briefing-suite",
    index: "05",
    year: "2024",
    category: "Reporting",
    shortLabel: "Weekly Briefs",
    title: "Two-minute weekly briefs",
    role: "Product & UX",
    summary:
      "Replaced raw spreadsheet exports with a scannable two-minute executive brief.",
    capabilities: ["hands-on-craft", "product-direction"],
    before:
      "Leadership spent hours decoding raw CSV exports and tables before every Monday review.",
    after:
      "A two-minute visual brief putting takeaways at the top with raw underlying data one click away.",
    owned: [
      "Redesigned the brief around decisions rather than raw rows",
      "Iterated on live drafts during weekly leadership meetings",
    ],
    outcome:
      "Weekly meetings shifted from decoding spreadsheets to actually making decisions.",
    askPrompt: "Tell me about the Weekly Briefs project.",
    aiAnswer:
      "Weekly Briefs replaced sprawling spreadsheet exports with a clean two-minute visual summary pulled from the live record of truth—turning Monday reviews into decision meetings.",
  },
  {
    slug: "agentic-ops-playbook",
    index: "06",
    year: "2025",
    category: "AI Systems",
    shortLabel: "AI Ops",
    title: "Internal AI review workflow",
    role: "Systems & UX",
    summary:
      "Reusable AI prep templates grounded in team docs with crisp human review gates.",
    capabilities: ["ai-workflows", "zero-to-one"],
    before:
      "Ad-hoc prompting produced uneven drafts that took teammates longer to edit than writing from scratch.",
    after:
      "Structured prep templates wired to shared team context, with clear human sign-off before anything ships.",
    owned: [
      "Reusable prompt-and-context templates and review checks",
      "Simple interface built for non-technical teammates",
    ],
    outcome:
      "Cut repetitive prep time sharply while keeping the human quality bar intact.",
    askPrompt: "How does Oscar design AI Ops workflows?",
    aiAnswer:
      "AI Ops automates repetitive synthesis and prep using structured context from the team’s living docs, while keeping humans firmly on taste, framing, and final approval.",
  },
  {
    slug: "onboarding-renewal",
    index: "07",
    year: "2024",
    category: "Onboarding",
    shortLabel: "Onboarding",
    title: "Two-minute first run",
    role: "Product Lead",
    summary:
      "Cut a 12-field setup wall down to a two-step start with smart defaults.",
    capabilities: ["hands-on-craft", "zero-to-one"],
    before:
      "New signups hit a 12-field configuration form before ever experiencing the product.",
    after:
      "A two-step start with thoughtful defaults so people saw real value within two minutes.",
    owned: [
      "Drop-off funnel audit and simplified two-step flow",
      "Smart defaults keeping optional configuration out of the way",
    ],
    outcome:
      "Significantly more new users reached their first real win on day one.",
    askPrompt: "What did Oscar change in the Onboarding project?",
    aiAnswer:
      "In Onboarding, Oscar audited activation drop-off and replaced a 12-field setup wall with a two-step first run powered by smart defaults so new users experienced value immediately.",
  },
  {
    slug: "multi-team-design-foundation",
    index: "08",
    year: "2023",
    category: "Systems",
    shortLabel: "UI Kit",
    title: "15-component UI kit",
    role: "Lead Partner",
    summary:
      "Fifteen accessible building blocks that made three squads look like one product.",
    capabilities: ["hands-on-craft", "product-direction"],
    before:
      "Three product squads were rebuilding buttons, tables, and spacing from scratch every sprint.",
    after:
      "Fifteen solid, accessible components paired with short, practical docs engineers actually read.",
    owned: [
      "15 core components built closely with engineering",
      "Concise usage docs kept synced as squads shipped",
    ],
    outcome:
      "Products felt cohesive across teams and squads shipped new screens noticeably faster.",
    askPrompt: "Tell me about the 15-component UI Kit.",
    aiAnswer:
      "UI Kit gave three separate product squads fifteen accessible, well-documented building blocks so everything felt like one unified product without slowing anyone down.",
  },
];

const CAREER_NOTES = [
  {
    period: "Now",
    role: "Product Lead & Independent Advisor",
    detail:
      "Helping teams simplify messy products, prototype early, and build practical AI workflows.",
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

function resolveRecordOfTruthReply(rawInput: string): Omit<ChatMessage, "id" | "role"> {
  const input = rawInput.toLowerCase();

  // Check specific project matches first
  for (const proj of LETTER_PROJECTS) {
    const shortLower = proj.shortLabel.toLowerCase();
    const slugMatch = input.includes(proj.slug);
    const shortMatch = input.includes(shortLower);
    const titleMatch = proj.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4)
      .some((w) => input.includes(w));

    if (slugMatch || shortMatch || titleMatch) {
      return {
        text: proj.aiAnswer,
        action: {
          label: `Open ${proj.shortLabel}`,
          slug: proj.slug,
        },
      };
    }
  }

  if (/\b(jd|job description|fit|role|hiring|position|match)\b/.test(input)) {
    return {
      text: "Paste any job description right here and I’ll map it honestly against Oscar’s background: 10+ years taking complex software from 0 to 1, Principal/Lead product direction, hands-on prototyping, and context-grounded AI workflows. Best fit: small, high-trust teams where he can set direction and still build.",
      action: {
        label: "Read the P.S. note",
        sectionId: "looking-for",
      },
    };
  }

  if (/\b(resume|cv|pdf|linkedin|experience|background|career)\b/.test(input)) {
    return {
      text: "Oscar is a US-based Senior / Principal Product & Experience Lead (Remote or Hybrid) with 10+ years shipping 0-to-1 products and AI systems. His latest resume is ready on request—just drop a quick email to hello@example.com or ask me about any specific era of his work.",
      action: {
        label: "Jump to career notes",
        sectionId: "story",
      },
    };
  }

  if (/\b(ai|record of truth|wiki|system|ripple|workflow|philosophy)\b/.test(input)) {
    return {
      text: "Oscar keeps one living Record of Truth at the center of his work. Clean structure beats clever prompts: AI handles upkeep, synthesis, and prep, while Oscar owns taste, framing, and final calls—and stands behind every line that ships.",
      action: {
        label: "View the living map",
        sectionId: "system",
      },
    };
  }

  if (/\b(contact|email|call|meet|intro|advisory|sprint|available|hire)\b/.test(input)) {
    return {
      text: "Oscar is open to full-time Senior/Principal/Lead roles and short, focused advisory sprints (0-to-1 builds, workflow resets, or practical AI setups). Email him directly at hello@example.com for a 15-minute intro call.",
    };
  }

  return {
    text: "I’m grounded in Oscar’s Record of Truth across 8 projects (Unified Queue, AI Guide, v1 Launch, Roadmap Reset, Weekly Briefs, AI Ops, Onboarding, UI Kit). Ask about any of them, paste a job description to check fit, or ask for his resume.",
    action: {
      label: "Explore Unified Queue",
      slug: "meridian-workspace",
    },
  };
}

export function PersonalLetterExperience({
  fontClassName,
}: PersonalLetterExperienceProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedCapability, setSelectedCapability] =
    useState<LetterCapabilityId | null>(null);
  const [isProjectsDrawerOpen, setIsProjectsDrawerOpen] = useState(false);
  const [activeModalProject, setActiveModalProject] =
    useState<LetterProject | null>(null);

  // Embedded #contact chat state
  const [embeddedInput, setEmbeddedInput] = useState("");
  const [embeddedMessages, setEmbeddedMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "bot",
      text: "I’m Oscar’s Record of Truth—grounded in the notes behind his work. Ask about any project, grab his resume, or paste a job description to check fit.",
    },
  ]);

  // Self-contained hideable floating Record of Truth chat drawer state
  const [isFloatingOpen, setIsFloatingOpen] = useState(false);
  const [floatingContext, setFloatingContext] = useState<string | null>(null);
  const [floatingInput, setFloatingInput] = useState("");
  const [floatingMessages, setFloatingMessages] = useState<ChatMessage[]>([
    {
      id: 101,
      role: "bot",
      text: "Welcome to the Record of Truth. Ask me about any of the 8 projects on the ripple map, Oscar’s background, or how he pairs product craft with AI.",
    },
  ]);

  const floatingThreadRef = useRef<HTMLDivElement | null>(null);
  const embeddedThreadRef = useRef<HTMLDivElement | null>(null);

  // Hairline scroll progress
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

  // Escape key closes drawers / modals
  useEffect(() => {
    if (!isProjectsDrawerOpen && !activeModalProject && !isFloatingOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (activeModalProject) {
          setActiveModalProject(null);
        } else if (isProjectsDrawerOpen) {
          setIsProjectsDrawerOpen(false);
        } else if (isFloatingOpen) {
          setIsFloatingOpen(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isProjectsDrawerOpen, activeModalProject, isFloatingOpen]);

  // Auto-scroll chat threads when new messages arrive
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

  const sendEmbeddedPrompt = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const reply = resolveRecordOfTruthReply(trimmed);
    const now = Date.now();
    setEmbeddedMessages((prev) => [
      ...prev,
      { id: now, role: "user", text: trimmed },
      { id: now + 1, role: "bot", ...reply },
    ]);
  }, []);

  const sendFloatingPrompt = useCallback(
    (rawText: string, contextLabel?: string) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;
      if (contextLabel) setFloatingContext(contextLabel);
      setIsFloatingOpen(true);
      const reply = resolveRecordOfTruthReply(trimmed);
      const now = Date.now();
      setFloatingMessages((prev) => [
        ...prev,
        { id: now, role: "user", text: trimmed },
        { id: now + 1, role: "bot", ...reply },
      ]);
    },
    [],
  );

  const handleWakeRecordOfTruth = useCallback(() => {
    setFloatingContext("Record of Truth Seal");
    setIsFloatingOpen(true);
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

  const handleChatAction = (action: NonNullable<ChatMessage["action"]>) => {
    if (action.slug) {
      const proj = LETTER_PROJECTS.find((p) => p.slug === action.slug);
      if (proj) {
        setActiveModalProject(proj);
        return;
      }
    }
    if (action.sectionId) {
      document
        .getElementById(action.sectionId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const activeCapabilityObj =
    LETTER_CAPABILITIES.find((c) => c.id === selectedCapability) ?? null;

  return (
    <div className={`${styles.page} ${fontClassName}`}>
      {/* Hairline cobalt reading progress bar */}
      <div className={styles.progressTrack} aria-hidden="true">
        <div
          className={styles.progressFill}
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Letterhead top bar */}
      <header className={styles.letterhead}>
        <div className={styles.letterheadInner}>
          <div className={styles.letterheadLeft}>
            <Link href="/labs" className={styles.backLink}>
              &larr; All Labs
            </Link>
            <span className={styles.letterheadDivider} aria-hidden="true">
              /
            </span>
            <span className={styles.labTag}>03 / 10 &middot; Personal Letter</span>
          </div>

          <div className={styles.letterheadRight}>
            <span className={styles.dateStamp}>SAN FRANCISCO &middot; 2026</span>
            <button
              type="button"
              className={styles.projectsDrawerBtn}
              onClick={() => setIsProjectsDrawerOpen(true)}
              aria-expanded={isProjectsDrawerOpen}
              aria-label="Open projects drawer"
            >
              <span>Projects</span>
              <span className={styles.projectsCount}>{LETTER_PROJECTS.length}</span>
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {/* Intimate Stationery Salutation Hero */}
        <article className={styles.letterColumn}>
          <header className={styles.salutationHero}>
            <div className={styles.stationeryFolioRule} aria-hidden="true">
              <span className={styles.folioRuleLine} />
              <span className={styles.folioMark}>FOLIO NO. 03</span>
              <span className={styles.folioRuleLine} />
            </div>

            <p className={styles.salutationStamp}>
              <span className={styles.statusDot} aria-hidden="true" />
              A PERSONAL NOTE &middot; OPEN TO FULL-TIME &amp; ADVISORY
            </p>

            <h1 className={styles.salutationTitle}>Hi, I’m Oscar Medina.</h1>

            <div className={styles.heroGrid}>
              <div className={styles.heroProse}>
                <p className={`${styles.leadParagraph} ${styles.dropCap}`}>
                  I’d rather write you a clear note than hand you a slide deck.
                  For the past decade, I’ve helped teams untangle messy
                  products, prototype early, and ship calm software people
                  actually enjoy using.
                </p>
                <p className={styles.bodyParagraph}>
                  Everything starts from one living{" "}
                  <strong>Record of Truth</strong>—structured context that lets
                  AI handle the upkeep while I keep taste, framing, and final
                  calls.
                </p>
              </div>

              <figure className={styles.portraitPlate}>
                <div className={styles.portraitMat}>
                  <div className={styles.portraitFrame}>
                    <Image
                      src="/images/coastal-portrait.jpg"
                      alt="Oscar Medina coastal portrait"
                      fill
                      priority
                      sizes="(max-width: 680px) 100vw, 240px"
                      className={styles.portraitImg}
                    />
                  </div>
                </div>
                <figcaption className={styles.portraitCaption}>
                  FIG. 01 &middot; COASTAL PORTRAIT
                </figcaption>
              </figure>
            </div>
          </header>

          {/* Straight into the Interactive WebGL Centerpiece */}
          <section id="system" className={styles.webglSection}>
            <div className={styles.sectionIntro}>
              <span className={styles.sectionStamp}>
                &sect; I &middot; THE LIVING MAP
              </span>
              <p className={styles.sectionNote}>
                Eight projects radiating from one center. Tap any node to
                preview—or press the wax seal to ask my Record of Truth AI.
              </p>
            </div>

            <div className={styles.webglBreakout}>
              <PersonalLetterWebGL
                projects={LETTER_PROJECTS}
                highlightedCapability={selectedCapability}
                highlightedCapabilityLabel={activeCapabilityObj?.title ?? null}
                onClearCapability={() => setSelectedCapability(null)}
                onOpenProjectDetails={(proj) => setActiveModalProject(proj)}
                onAskAI={sendFloatingPrompt}
                onWakeRecordOfTruth={handleWakeRecordOfTruth}
              />
            </div>
          </section>

          {/* Approved Quote 1 (Verbatim) */}
          <figure className={styles.epigraph}>
            <blockquote className={styles.epigraphQuote}>
              “AI systems are like savants. They need stable structures and
              narrow worlds.”
            </blockquote>
            <figcaption className={styles.epigraphCite}>
              &mdash; David Epstein, <em>Range</em>
            </figcaption>
          </figure>

          {/* Abstraction Thesis + Clickable Inline Capability Ledger */}
          <section id="capabilities" className={styles.letterSection}>
            <span className={styles.sectionStamp}>
              &sect; II &middot; WHAT I DO
            </span>
            <h2 className={styles.sectionHeading}>
              The history of computing has been one of abstraction.{" "}
              <span className={styles.headingItalic}>AI is the next level.</span>
            </h2>
            <p className={styles.bodyParagraph}>
              Good abstraction lets you zoom out and go wide without losing the
              craft. Select any row below to illuminate matching projects above.
            </p>

            <div
              className={styles.capabilityLedger}
              role="group"
              aria-label="Filter projects by capability"
            >
              {LETTER_CAPABILITIES.map((cap) => {
                const isActive = selectedCapability === cap.id;
                const matchCount = LETTER_PROJECTS.filter((p) =>
                  p.capabilities.includes(cap.id),
                ).length;

                return (
                  <button
                    key={cap.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`${styles.ledgerRow} ${isActive ? styles.ledgerRowActive : ""}`}
                    onClick={() => {
                      const next = isActive ? null : cap.id;
                      setSelectedCapability(next);
                      if (next) {
                        document
                          .getElementById("system")
                          ?.scrollIntoView({ behavior: "smooth", block: "center" });
                      }
                    }}
                  >
                    <span className={styles.ledgerIndex}>{cap.index}</span>
                    <span className={styles.ledgerMain}>
                      <span className={styles.ledgerTitle}>{cap.title}</span>
                      <span className={styles.ledgerNote}>{cap.note}</span>
                    </span>
                    <span className={styles.ledgerCount}>
                      {isActive ? "Active · " : ""}
                      {matchCount} projects
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Approved Quote 2 (Verbatim) */}
          <figure className={styles.epigraph}>
            <blockquote className={styles.epigraphQuote}>
              “In a future where AI handles going deep, the humans who are best
              equipped to go wide—the generalists—will win.”
            </blockquote>
            <figcaption className={styles.epigraphCite}>
              &mdash; Teddy Schoenfeld
            </figcaption>
          </figure>

          {/* Personal Story & Career Notes */}
          <section id="story" className={styles.letterSection}>
            <span className={styles.sectionStamp}>
              &sect; III &middot; A BIT ABOUT ME
            </span>
            <h2 className={styles.sectionHeading}>
              Between product direction and hands-on craft.
            </h2>

            <p className={styles.bodyParagraph}>
              My best work happens where strategy, design, and engineering
              overlap—talking to users, building working prototypes early, and
              stripping away everything that slows a team down.
            </p>

            <div className={styles.careerNotes} aria-label="Career notes">
              {CAREER_NOTES.map((item) => (
                <div key={item.period} className={styles.careerRow}>
                  <span className={styles.careerPeriod}>{item.period}</span>
                  <div className={styles.careerBody}>
                    <h3 className={styles.careerRole}>{item.role}</h3>
                    <p className={styles.careerDetail}>{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <p className={styles.accountabilityLine}>
              I use AI heavily, and I never blame it when something misses.
              Stand by your work—humans stay responsible.
            </p>
          </section>

          {/* Approved Quote 3 (Verbatim) */}
          <figure className={styles.epigraph}>
            <blockquote className={styles.epigraphQuote}>
              “Become high agency, get good at generating ideas, be very
              resilient, be very adaptable to a rapidly changing world.”
            </blockquote>
            <figcaption className={styles.epigraphCite}>
              &mdash; Sam Altman
            </figcaption>
          </figure>

          {/* Candid P.S. Note: What I'm Looking For */}
          <section id="looking-for" className={styles.psNote}>
            <p className={styles.psEyebrow}>P.S. &mdash; WHAT I’M LOOKING FOR</p>

            <div className={styles.psLanes}>
              <div className={styles.psLane}>
                <span className={styles.psTag}>Full-time</span>
                <h3 className={styles.psTitle}>Senior / Principal / Lead</h3>
                <p className={styles.psBody}>
                  Small, high-trust teams where I can set product direction,
                  prototype hands-on, and ship without layers of politics.
                </p>
              </div>

              <div className={styles.psLane}>
                <span className={styles.psTag}>Advisory</span>
                <h3 className={styles.psTitle}>Focused Sprints</h3>
                <p className={styles.psBody}>
                  Short engagements for 0-to-1 builds, workflow resets, or
                  practical AI systems your team will keep using.
                </p>
              </div>
            </div>

            <div className={styles.signatureBlock}>
              <span className={styles.signatureWarmly}>Warmly,</span>
              <span className={styles.signatureName}>Oscar Medina</span>
            </div>
          </section>

          {/* Succinct #contact Embedded Record of Truth AI Chat */}
          <section id="contact" className={styles.contactSection}>
            <div className={styles.embeddedChatCard}>
              <div className={styles.embeddedChatTop}>
                <div>
                  <span className={styles.embeddedStamp}>
                    <span className={styles.statusDot} aria-hidden="true" />
                    RECORD OF TRUTH &middot; LIVE
                  </span>
                  <h2 className={styles.embeddedChatTitle}>
                    Ask my AI—or write me directly.
                  </h2>
                </div>
                <a
                  href="mailto:hello@example.com"
                  className={styles.directEmailLink}
                >
                  Email Oscar &rarr;
                </a>
              </div>

              <div
                ref={embeddedThreadRef}
                className={styles.embeddedThread}
                aria-live="polite"
                aria-label="Record of Truth conversation"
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
                    sendEmbeddedPrompt(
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
                    sendEmbeddedPrompt("Can you share Oscar’s resume?")
                  }
                >
                  Get resume
                </button>
                <button
                  type="button"
                  className={styles.promptChip}
                  onClick={() =>
                    sendEmbeddedPrompt(
                      "Tell me a deeper story behind Unified Queue.",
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
                  placeholder="Ask about a project, paste a JD, or request a resume…"
                  aria-label="Ask Oscar's Record of Truth AI"
                />
                <button type="submit" className={styles.chatSubmitBtn}>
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
          </footer>
        </article>
      </main>

      {/* Slide-out Projects 8 Drawer */}
      {isProjectsDrawerOpen && (
        <div
          className={styles.backdrop}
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
                <span className={styles.drawerEyebrow}>
                  INDEX &middot; {LETTER_PROJECTS.length} PROJECTS
                </span>
                <h2 className={styles.drawerTitle}>Selected Work</h2>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setIsProjectsDrawerOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.drawerList}>
              {LETTER_PROJECTS.map((proj) => (
                <div key={proj.slug} className={styles.drawerItem}>
                  <Link
                    href={`/labs/01-warm-editorial/projects/${proj.slug}`}
                    className={styles.drawerProjectLink}
                    onClick={() => setIsProjectsDrawerOpen(false)}
                  >
                    <span className={styles.drawerIndex}>{proj.index}</span>
                    <span className={styles.drawerProjectText}>
                      <span className={styles.drawerProjectTitle}>
                        {proj.shortLabel}
                      </span>
                      <span className={styles.drawerProjectSub}>
                        {proj.title}
                      </span>
                    </span>
                    <span className={styles.drawerYear}>{proj.year}</span>
                  </Link>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Letter-styled Project Details Modal */}
      {activeModalProject && (
        <div
          className={styles.backdrop}
          onClick={() => setActiveModalProject(null)}
        >
          <section
            className={styles.letterModal}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeModalProject.shortLabel} details`}
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.modalEyebrow}>
                  NOTE {activeModalProject.index} &middot;{" "}
                  {activeModalProject.category.toUpperCase()} &middot;{" "}
                  {activeModalProject.year}
                </p>
                <h2 className={styles.modalTitle}>
                  {activeModalProject.shortLabel}: {activeModalProject.title}
                </h2>
                <p className={styles.modalRole}>{activeModalProject.role}</p>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setActiveModalProject(null)}
              >
                Close
              </button>
            </header>

            <div className={styles.modalBody}>
              <div className={styles.modalPair}>
                <div className={styles.modalBlock}>
                  <span className={styles.modalLabel}>Before</span>
                  <p className={styles.modalText}>{activeModalProject.before}</p>
                </div>
                <div className={styles.modalBlock}>
                  <span className={styles.modalLabel}>After</span>
                  <p className={styles.modalText}>{activeModalProject.after}</p>
                </div>
              </div>

              <div className={styles.modalBlock}>
                <span className={styles.modalLabel}>What I owned</span>
                <ul className={styles.modalList}>
                  {activeModalProject.owned.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.modalOutcomeBox}>
                <span className={styles.modalLabel}>Outcome</span>
                <p className={styles.modalText}>{activeModalProject.outcome}</p>
              </div>
            </div>

            <footer className={styles.modalFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${activeModalProject.slug}`}
                className={styles.modalPrimaryLink}
              >
                Read full case study &rarr;
              </Link>
              <button
                type="button"
                className={styles.modalSecondaryBtn}
                onClick={() => {
                  const p = activeModalProject;
                  setActiveModalProject(null);
                  sendFloatingPrompt(p.askPrompt, p.shortLabel);
                }}
              >
                Ask AI about this
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* Self-contained Hideable Floating Record of Truth Chat Drawer */}
      <div className={styles.floatingDock}>
        {isFloatingOpen ? (
          <section
            className={styles.floatingPanel}
            role="dialog"
            aria-label="Record of Truth AI chat"
          >
            <header className={styles.floatingHeader}>
              <div>
                <p className={styles.floatingEyebrow}>
                  RECORD OF TRUTH
                  {floatingContext ? ` · ${floatingContext.toUpperCase()}` : ""}
                </p>
                <h2 className={styles.floatingTitle}>Oscar’s AI Guide</h2>
              </div>
              <button
                type="button"
                className={styles.floatingMinimizeBtn}
                onClick={() => setIsFloatingOpen(false)}
                aria-label="Hide Record of Truth chat"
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

            <div className={styles.floatingQuickRow}>
              <button
                type="button"
                className={styles.floatingQuickChip}
                onClick={() =>
                  sendFloatingPrompt("Check if Oscar is a fit for a Principal Product role.")
                }
              >
                Check JD fit
              </button>
              <button
                type="button"
                className={styles.floatingQuickChip}
                onClick={() => sendFloatingPrompt("Can you share Oscar’s resume?")}
              >
                Get resume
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
                aria-label="Message Record of Truth"
              />
              <button type="submit" className={styles.floatingSubmitBtn}>
                Send
              </button>
            </form>
          </section>
        ) : (
          <button
            type="button"
            className={styles.floatingLauncher}
            onClick={() => setIsFloatingOpen(true)}
            aria-label="Open Record of Truth AI chat"
          >
            <span className={styles.launcherSealDot} aria-hidden="true" />
            <span>Ask Oscar’s AI</span>
          </button>
        )}
      </div>
    </div>
  );
}
