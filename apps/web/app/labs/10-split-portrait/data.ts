export type SplitCapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export interface SplitCapability {
  readonly id: SplitCapabilityId;
  readonly index: string;
  readonly title: string;
  readonly summary: string;
}

export interface SplitProject {
  readonly slug: string;
  readonly index: string;
  readonly tier: "flagship" | "archive";
  readonly year: string;
  readonly category: string;
  readonly shortLabel: string;
  readonly title: string;
  readonly role: string;
  readonly summary: string;
  readonly capabilities: readonly SplitCapabilityId[];
  readonly before: string;
  readonly after: string;
  readonly owned: readonly string[];
  readonly outcome: string;
  readonly systemLoop: string;
  readonly replySummary: string;
}

export interface CareerEntry {
  readonly period: string;
  readonly role: string;
  readonly detail: string;
}

export interface SplitQuote {
  readonly id: string;
  readonly text: string;
  readonly author: string;
  readonly source?: string;
}

export interface SplitChatAction {
  readonly label: string;
  readonly projectSlug?: string;
  readonly sectionId?: string;
}

export interface SplitChatReply {
  readonly text: string;
  readonly action?: SplitChatAction;
}

export const SPLIT_CAPABILITIES: readonly SplitCapability[] = [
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
] as const;

export const SPLIT_PROJECTS: readonly SplitProject[] = [
  {
    slug: "meridian-workspace",
    index: "01",
    tier: "flagship",
    year: "2025",
    category: "Redesign",
    shortLabel: "Unified Queue",
    title: "Six tools down to one",
    role: "Lead Product & Design",
    summary: "Replaced six disconnected tabs with one prioritized daily queue.",
    capabilities: ["product-direction", "hands-on-craft"],
    before:
      "Routine daily reviews were spread across six tabs, spreadsheets, and Slack threads. New hires took weeks to learn the steps.",
    after:
      "One prioritized daily queue with plain-English statuses and a quick side drawer so every decision lives in one place.",
    owned: [
      "User interviews and full workflow audit",
      "Working prototype tested directly with operations teams",
      "Phased rollout plan alongside engineering",
    ],
    outcome:
      "Cut daily review time in half across 120+ staff and reduced routine internal support tickets.",
    systemLoop:
      "Pulled recurring friction notes from the hub and fed back a reusable queue-and-drawer pattern.",
    replySummary:
      "Unified Queue collapsed six disconnected tools into one daily workspace—cutting review time in half across 120+ staff. Oscar led user interviews, built the interactive prototype, and shipped the rollout with engineering.",
  },
  {
    slug: "atelier-guide",
    index: "02",
    tier: "flagship",
    year: "2025",
    category: "AI Product",
    shortLabel: "AI Guide",
    title: "Page-aware AI guide",
    role: "Product & Builder",
    summary:
      "A quiet, hideable guide grounded in a living record of truth that links to real proof.",
    capabilities: ["ai-workflows", "hands-on-craft"],
    before:
      "Generic chat pop-ups interrupted readers, gave vague boilerplate replies, and had zero awareness of what the visitor was reading.",
    after:
      "A hideable, page-aware guide grounded in structured knowledge—concise answers paired with one-click jumps to real evidence.",
    owned: [
      "Interaction model and calm hideable surface",
      "Structured knowledge grounding and jump-link architecture",
      "Working prototype and answer-quality evaluation",
    ],
    outcome:
      "Visitors get tailored, evidence-backed answers in seconds without cluttering the reading experience.",
    systemLoop:
      "Grounded directly in the central wiki and established voice rules reused across every build.",
    replySummary:
      "AI Guide is Oscar's page-aware conversational layer built directly on his living knowledge base. It stays quiet until needed and pairs short answers with direct links to real proof.",
  },
  {
    slug: "northstar-launch",
    index: "03",
    tier: "flagship",
    year: "2024",
    category: "0 to 1",
    shortLabel: "v1 Launch",
    title: "v1 shipped on time",
    role: "Founding Product Partner",
    summary: "Trimmed an oversized concept into one core loop and shipped v1 in eight weeks.",
    capabilities: ["zero-to-one", "product-direction"],
    before:
      "An early product concept had twenty competing feature ideas, shifting specs, and a tight window to validate demand.",
    after:
      "A sharp v1 built around one core user loop—prototyped in week two and shipped on schedule with weekly partner check-ins.",
    owned: [
      "Scope cuts down to the single highest-signal user loop",
      "Clickable prototype for early customer validation calls",
      "Weekly shipping cadence across product and engineering",
    ],
    outcome: "Shipped v1 in 8 weeks with 14 active early design partners.",
    systemLoop:
      "Started from a shared 0-to-1 scoping template and returned weekly launch checklists to the hub.",
    replySummary:
      "For v1 Launch, Oscar cut twenty speculative features down to one essential loop, prototyped in week two, and shipped live in 8 weeks with 14 early design partners.",
  },
  {
    slug: "clarity-sprint",
    index: "04",
    tier: "archive",
    year: "2025",
    category: "Advisory",
    shortLabel: "Roadmap Reset",
    title: "Two-week roadmap reset",
    role: "Product Advisor",
    summary: "Turned three competing plans into one clear quarterly list with named owners.",
    capabilities: ["product-direction"],
    before:
      "Product, design, and engineering were pulling toward three different quarterly priorities with no clear cut line.",
    after:
      "One plain-English quarterly plan with explicit trade-offs, named owners, and calmer weekly execution.",
    owned: [
      "Facilitated leadership working sessions",
      "Authored the one-page quarterly plan and cut lines",
    ],
    outcome:
      "Leadership exited with a single shared roadmap and immediate relief from thrash.",
    systemLoop:
      "Synthesized stakeholder interviews into one brief and saved a repeatable 2-week alignment playbook.",
    replySummary:
      "Roadmap Reset was a focused two-week advisory sprint that aligned product, design, and engineering around one plain-English quarterly plan with clear owners.",
  },
  {
    slug: "executive-briefing-suite",
    index: "05",
    tier: "archive",
    year: "2024",
    category: "Reporting",
    shortLabel: "Weekly Briefs",
    title: "Two-minute weekly briefs",
    role: "Product & UX",
    summary: "Replaced raw spreadsheet exports with a scannable weekly decision brief.",
    capabilities: ["hands-on-craft", "product-direction"],
    before:
      "Leadership spent hours decoding raw CSV exports and tables before every Monday review.",
    after:
      "A clean two-minute visual brief putting key decisions up top with underlying data one click away.",
    owned: [
      "Redesigned information hierarchy around decisions, not rows",
      "Iterated live inside weekly leadership meetings",
    ],
    outcome: "Weekly meetings shifted from decoding charts to making calls.",
    systemLoop:
      "Pulled live status from the central record of truth so synthesis stayed current with zero manual copy-paste.",
    replySummary:
      "Weekly Briefs replaced sprawling spreadsheet exports with a two-minute visual summary so leadership spent meetings making decisions instead of parsing tables.",
  },
  {
    slug: "agentic-ops-playbook",
    index: "06",
    tier: "archive",
    year: "2025",
    category: "AI Systems",
    shortLabel: "AI Ops",
    title: "Internal AI review workflow",
    role: "Systems & UX",
    summary: "Reusable AI prep templates grounded in team context with human review built in.",
    capabilities: ["ai-workflows", "zero-to-one"],
    before:
      "Ad-hoc AI drafts produced inconsistent output that took longer to fix than writing from scratch.",
    after:
      "Structured prep templates tied to shared team docs with crisp human-in-the-loop review gates.",
    owned: [
      "Reusable prompt-and-context templates with quality gates",
      "Approachable workflow UI for non-technical teammates",
    ],
    outcome: "Cut repetitive prep time sharply while keeping the human quality bar intact.",
    systemLoop:
      "Connected AI workflows directly to structured team docs and promoted working templates into living standards.",
    replySummary:
      "AI Ops turned ad-hoc prompting into structured, context-grounded prep workflows with explicit human review gates—saving hours without lowering the bar.",
  },
  {
    slug: "onboarding-renewal",
    index: "07",
    tier: "archive",
    year: "2024",
    category: "Onboarding",
    shortLabel: "Onboarding",
    title: "Two-minute first run",
    role: "Product Lead",
    summary: "Cut a 12-field setup form so new users experienced real value on day one.",
    capabilities: ["hands-on-craft", "zero-to-one"],
    before:
      "New signups hit a 12-field configuration wall before ever seeing the core product.",
    after:
      "A two-step start powered by smart defaults so people reached their first real win in under two minutes.",
    owned: [
      "Funnel drop-off audit and two-step activation flow",
      "Smart defaults keeping optional settings out of the way",
    ],
    outcome: "Significantly more new users reached their first meaningful outcome on day one.",
    systemLoop:
      "Applied prior activation lessons from the hub and added a first-run defaults checklist back into the wiki.",
    replySummary:
      "Onboarding stripped a 12-field setup wall down to a two-step start with smart defaults, getting new users to their first real win in under two minutes.",
  },
  {
    slug: "multi-team-design-foundation",
    index: "08",
    tier: "archive",
    year: "2023",
    category: "Systems",
    shortLabel: "UI Kit",
    title: "15-component UI kit",
    role: "Lead Partner",
    summary: "Fifteen solid building blocks that made three product squads feel like one.",
    capabilities: ["hands-on-craft", "product-direction"],
    before:
      "Three squads were rebuilding buttons, tables, and spacing from scratch every sprint.",
    after:
      "Fifteen accessible, production-tested components paired with short docs teams actually read.",
    owned: [
      "Co-built 15 core components alongside engineering",
      "Wrote concise usage guidance adopted across three squads",
    ],
    outcome: "Products felt unified and squads shipped faster with less rework.",
    systemLoop:
      "Cataloged recurring UI patterns across the hub and kept component docs synced as squads shipped.",
    replySummary:
      "UI Kit gave three squads fifteen dependable, accessible building blocks and crisp documentation—unifying the product experience and eliminating sprint rework.",
  },
] as const;

export const CAREER_SNAPSHOT: readonly CareerEntry[] = [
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
] as const;

export const SPLIT_QUOTES = {
  epstein: {
    id: "epstein",
    text: "“AI systems are like savants. They need stable structures and narrow worlds.”",
    author: "David Epstein",
    source: "Range",
  },
  schoenfeld: {
    id: "schoenfeld",
    text: "“In a future where AI handles going deep, the humans who are best equipped to go wide—the generalists—will win.”",
    author: "Teddy Schoenfeld",
  },
  altman: {
    id: "altman",
    text: "“Become high agency, get good at generating ideas, be very resilient, be very adaptable to a rapidly changing world.”",
    author: "Sam Altman",
  },
} as const satisfies Record<string, SplitQuote>;

export const QUICK_CHIPS = [
  {
    label: "Check JD fit",
    prompt: "Can I paste a job description to check if Oscar is a strong fit?",
  },
  {
    label: "Get resume",
    prompt: "Can you share Oscar’s resume and career snapshot?",
  },
  {
    label: "Deep dive",
    prompt: "Give me a deep dive into Unified Queue.",
  },
] as const;

export function resolveSplitReply(rawInput: string): SplitChatReply {
  const input = rawInput.trim().toLowerCase();

  if (!input) {
    return {
      text: "Ask about any of the 8 projects, request Oscar’s resume, or paste a job description to evaluate fit.",
    };
  }

  for (const project of SPLIT_PROJECTS) {
    const labelMatch = input.includes(project.shortLabel.toLowerCase());
    const slugMatch = input.includes(project.slug.toLowerCase());
    const indexMatch =
      input.includes(`0${Number(project.index)}`) ||
      input.includes(`project ${Number(project.index)}`);
    const titleWords = project.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4);
    const titleMatch = titleWords.some((word) => input.includes(word));

    if (labelMatch || slugMatch || indexMatch || titleMatch) {
      return {
        text: project.replySummary,
        action: {
          label: `Open ${project.index} ${project.shortLabel}`,
          projectSlug: project.slug,
        },
      };
    }
  }

  if (
    /\b(jd|job description|fit|role|hiring|recruiter|principal|staff|lead|match)\b/.test(
      input,
    )
  ) {
    return {
      text: "Paste any job description right here. Oscar is strongest in Principal / Lead Product & Experience roles on small, high-trust teams—combining product direction, hands-on prototyping, 0-to-1 launches, and practical AI systems. US-based (Remote or Hybrid), open to full-time or focused advisory sprints.",
      action: {
        label: "See Full-time & Advisory",
        sectionId: "next-chapter",
      },
    };
  }

  if (/\b(resume|cv|career|timeline|background|history|experience)\b/.test(input)) {
    return {
      text: "Career snapshot: 10+ years taking complex products from 0 to 1. Currently Product Lead & Independent Advisor; previously Principal Product & Experience Lead unifying multi-tool platforms; earlier Senior Product Builder across strategy, UX, and hands-on shipping. Full PDF resume is ready on request via email.",
      action: {
        label: "Jump to About & Timeline",
        sectionId: "about",
      },
    };
  }

  if (/\b(ai|system|truth|wiki|workflow|methodology|how does he work|abstraction)\b/.test(input)) {
    return {
      text: "Oscar runs one living Record of Truth—structured context at the center so AI handles upkeep, synthesis, and prep while he keeps taste, framing, and final calls. Stand by your work: humans stay responsible for every ship.",
      action: {
        label: "Explore Capabilities",
        sectionId: "capabilities",
      },
    };
  }

  if (/\b(contact|email|reach|call|chat|advisory|sprint|book|hire)\b/.test(input)) {
    return {
      text: "Best way to reach Oscar is directly by email (hello@example.com) for full-time Principal/Lead conversations or focused 2-to-8 week advisory sprints.",
      action: {
        label: "Jump to Contact",
        sectionId: "next-chapter",
      },
    };
  }

  if (/\b(deep dive|projects|work|portfolio|case|best|flagship)\b/.test(input)) {
    return {
      text: "Start with the three flagships: 01 Unified Queue (six tools down to one, 2× faster daily reviews), 02 AI Guide (page-aware knowledge assistant), and 03 v1 Launch (shipped in 8 weeks with 14 design partners). Tap any pill above to inspect the split-editorial brief.",
      action: {
        label: "Open 01 Unified Queue",
        projectSlug: "meridian-workspace",
      },
    };
  }

  return {
    text: "I’m grounded in Oscar’s Record of Truth across all 8 shipped projects, his 10+ year career snapshot, and his AI-native product philosophy. Ask about a specific project (like Unified Queue or v1 Launch), paste a JD to check fit, or request his resume.",
  };
}
