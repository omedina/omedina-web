export type ArchivalCapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export type PlateVariant =
  | "queue"
  | "guide"
  | "launch"
  | "roadmap"
  | "briefs"
  | "ops"
  | "onboarding"
  | "uikit";

export interface ArchivalCapability {
  readonly id: ArchivalCapabilityId;
  readonly index: string;
  readonly title: string;
  readonly summary: string;
}

export interface ArchivalProject {
  readonly slug: string;
  readonly index: string;
  readonly year: string;
  readonly category: string;
  readonly shortLabel: string;
  readonly title: string;
  readonly role: string;
  readonly summary: string;
  readonly capabilities: readonly ArchivalCapabilityId[];
  readonly plateVariant: PlateVariant;
  readonly before: string;
  readonly after: string;
  readonly owned: readonly string[];
  readonly outcome: string;
  readonly recordOfTruth: {
    readonly contextIn: string;
    readonly learningsBack: string;
  };
  readonly queryPrompt: string;
  readonly queryReply: string;
}

export interface CareerLedgerEntry {
  readonly period: string;
  readonly role: string;
  readonly detail: string;
}

export interface ArchivalQuote {
  readonly id: string;
  readonly text: string;
  readonly author: string;
  readonly source?: string;
}

export interface ArchiveReply {
  readonly text: string;
  readonly action?: {
    readonly label: string;
    readonly projectSlug?: string;
    readonly sectionId?: string;
  };
}

export const ARCHIVAL_CAPABILITIES: readonly ArchivalCapability[] = [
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

export const ARCHIVAL_PROJECTS: readonly ArchivalProject[] = [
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
    plateVariant: "queue",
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
    recordOfTruth: {
      contextIn:
        "Pulled user-interview notes and recurring friction patterns from the central hub.",
      learningsBack:
        "Fed back a reusable queue-and-drawer UX pattern for future builds.",
    },
    queryPrompt: "What did Oscar do on Unified Queue?",
    queryReply:
      "Unified Queue (Plate 01) consolidated a 6-tool operations workflow into one prioritized daily queue with a decision drawer—cutting review time in half across 120+ staff.",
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
      "A hideable guide that knows what you’re viewing and links to real proof.",
    capabilities: ["ai-workflows", "hands-on-craft"],
    plateVariant: "guide",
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
      "Visitors received tailored answers in seconds without cluttering the reading experience.",
    recordOfTruth: {
      contextIn:
        "Grounded directly in the central record of truth so answers stay accurate.",
      learningsBack:
        "Established voice rules and jump-link patterns reused across every site.",
    },
    queryPrompt: "How did Oscar build the AI Guide?",
    queryReply:
      "AI Guide (Plate 02) kept the assistant hideable by default, grounded every reply in structured context from the Record of Truth, and linked straight to real proof.",
  },
  {
    slug: "northstar-launch",
    index: "03",
    year: "2024",
    category: "0 to 1",
    shortLabel: "v1 Launch",
    title: "v1 shipped on time",
    role: "Founding Product Partner",
    summary: "Trimmed a wide concept into one clean v1 and got it live.",
    capabilities: ["zero-to-one", "product-direction"],
    plateVariant: "launch",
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
    recordOfTruth: {
      contextIn:
        "Started from a shared 0-to-1 scoping template and decision log in the hub.",
      learningsBack:
        "Captured weekly launch checklists and onboarding lessons back into the wiki.",
    },
    queryPrompt: "Tell me about the v1 Launch project.",
    queryReply:
      "v1 Launch (Plate 03) trimmed a 20-feature concept down to one core loop, got a working prototype into customer hands by week 2, and shipped in 8 weeks with 14 design partners.",
  },
  {
    slug: "clarity-sprint",
    index: "04",
    year: "2025",
    category: "Advisory",
    shortLabel: "Roadmap Reset",
    title: "Two-week roadmap reset",
    role: "Product Advisor",
    summary: "Turned three competing plans into one clear quarterly list.",
    capabilities: ["product-direction"],
    plateVariant: "roadmap",
    before:
      "Product, design, and engineering were pulling toward three different quarterly goals.",
    after:
      "One plain-English quarterly plan with named owners and clear cut lines.",
    owned: [
      "Leadership working sessions",
      "One-page quarterly plan with clear owners",
    ],
    outcome: "Leadership exited with one shared plan and calmer execution weeks.",
    recordOfTruth: {
      contextIn:
        "Synthesized stakeholder notes and prior roadmap attempts into one brief.",
      learningsBack:
        "Saved a repeatable 2-week alignment playbook to the central wiki.",
    },
    queryPrompt: "What was the Roadmap Reset?",
    queryReply:
      "Roadmap Reset (Plate 04) was a two-week advisory sprint that aligned product, design, and engineering around one plain-English quarterly plan with clear owners and cut lines.",
  },
  {
    slug: "executive-briefing-suite",
    index: "05",
    year: "2024",
    category: "Reporting",
    shortLabel: "Weekly Briefs",
    title: "Two-minute weekly briefs",
    role: "Product & UX",
    summary: "Replaced raw spreadsheet exports with a clean weekly summary.",
    capabilities: ["hands-on-craft", "product-direction"],
    plateVariant: "briefs",
    before:
      "Leadership spent hours reading raw tables before every weekly review.",
    after:
      "A scannable two-minute visual brief with takeaways up top and raw data one click away.",
    owned: [
      "Redesigned layout around decisions, not raw rows",
      "Tested drafts in live weekly meetings",
    ],
    outcome: "Weekly meetings shifted from decoding charts to making decisions.",
    recordOfTruth: {
      contextIn:
        "Pulled live project status directly from the central record of truth.",
      learningsBack:
        "Automated weekly synthesis so updates stayed current with zero manual copy-paste.",
    },
    queryPrompt: "Tell me about Weekly Briefs.",
    queryReply:
      "Weekly Briefs (Plate 05) replaced dense spreadsheet exports with a two-minute decision brief—putting takeaways up top with raw data one click away.",
  },
  {
    slug: "agentic-ops-playbook",
    index: "06",
    year: "2025",
    category: "AI Systems",
    shortLabel: "AI Ops",
    title: "Internal AI review workflow",
    role: "Systems & UX",
    summary: "Reusable AI prep templates with human review built in.",
    capabilities: ["ai-workflows", "zero-to-one"],
    plateVariant: "ops",
    before:
      "Ad-hoc AI drafts produced uneven output that took longer to clean up than write from scratch.",
    after:
      "Structured templates grounded in shared context with crisp human review gates.",
    owned: [
      "Reusable templates and review checks",
      "Simple interface for non-technical teammates",
    ],
    outcome:
      "Cut prep time significantly while keeping the human quality bar high.",
    recordOfTruth: {
      contextIn:
        "Connected AI workflows directly to structured team docs instead of blank prompts.",
      learningsBack:
        "Turned working templates into shared living standards in the hub.",
    },
    queryPrompt: "How does Oscar set up AI Ops workflows?",
    queryReply:
      "AI Ops (Plate 06) replaces ad-hoc prompting with structured templates grounded in living team docs and explicit human review gates—automating prep while humans own final calls.",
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
      "Cut a 12-field setup form so new users saw value right away.",
    capabilities: ["hands-on-craft", "zero-to-one"],
    plateVariant: "onboarding",
    before:
      "New signups hit a 12-field configuration form before ever seeing the product.",
    after:
      "A two-step start with smart defaults so people experienced the product immediately.",
    owned: [
      "Drop-off audit and new two-step start",
      "Smart defaults so optional settings stay out of the way",
    ],
    outcome: "More new signups reached their first real win on day one.",
    recordOfTruth: {
      contextIn:
        "Used activation drop-off notes from prior launches stored in the hub.",
      learningsBack:
        "Added a first-run defaults checklist to the central knowledge base.",
    },
    queryPrompt: "Tell me about the Onboarding project.",
    queryReply:
      "Onboarding (Plate 07) replaced a 12-field setup wall with a two-step start and smart defaults so new users experienced value within two minutes.",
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
      "Shared building blocks that kept three teams looking like one product.",
    capabilities: ["hands-on-craft", "product-direction"],
    plateVariant: "uikit",
    before:
      "Three product squads were rebuilding buttons, tables, and spacing from scratch every sprint.",
    after:
      "Fifteen solid, accessible building blocks with short docs teams actually read.",
    owned: [
      "15 core components built with engineering",
      "Short, practical docs teams actually used",
    ],
    outcome: "Products felt unified and squads shipped noticeably faster.",
    recordOfTruth: {
      contextIn:
        "Cataloged recurring UI patterns across projects in the hub.",
      learningsBack:
        "Kept component docs synced automatically as squads shipped updates.",
    },
    queryPrompt: "Tell me about the UI Kit project.",
    queryReply:
      "UI Kit (Plate 08) established 15 solid, accessible building blocks with concise documentation so three product squads shipped as one cohesive product.",
  },
] as const;

export const CAREER_LEDGER: readonly CareerLedgerEntry[] = [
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

export const ARCHIVAL_QUOTES = {
  epstein: {
    id: "epstein",
    text: "AI systems are like savants. They need stable structures and narrow worlds.",
    author: "David Epstein",
    source: "Range",
  },
  schoenfeld: {
    id: "schoenfeld",
    text: "In a future where AI handles going deep, the humans who are best equipped to go wide—the generalists—will win.",
    author: "Teddy Schoenfeld",
  },
  altman: {
    id: "altman",
    text: "Become high agency, get good at generating ideas, be very resilient, be very adaptable to a rapidly changing world. These are the skills that may matter the most.",
    author: "Sam Altman",
  },
} as const satisfies Record<string, ArchivalQuote>;

export const ARCHIVE_QUICK_PROMPTS: readonly {
  readonly label: string;
  readonly prompt: string;
}[] = [
  {
    label: "Check JD fit",
    prompt: "Can I paste a job description to see if Oscar is a good fit?",
  },
  {
    label: "Get resume",
    prompt: "Can you share Oscar’s resume?",
  },
  {
    label: "How Oscar uses AI",
    prompt: "How does Oscar use AI in his work?",
  },
  {
    label: "Unified Queue",
    prompt: "What did Oscar do on Unified Queue?",
  },
] as const;

export function resolveArchiveReply(rawInput: string): ArchiveReply {
  const input = rawInput.trim().toLowerCase();

  if (!input) {
    return {
      text: "Ask about any of the 8 exhibition plates, Oscar’s Record of Truth architecture, advisory sprints, or paste a job description to check fit.",
    };
  }

  for (const project of ARCHIVAL_PROJECTS) {
    const shortMatch = input.includes(project.shortLabel.toLowerCase());
    const slugMatch = input.includes(project.slug);
    const plateMatch =
      input.includes(`plate ${project.index}`) ||
      input.includes(`0${Number(project.index)}`);
    const significantTitleWords = project.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 4);
    const titleMatch = significantTitleWords.some((w) => input.includes(w));

    if (shortMatch || slugMatch || plateMatch || titleMatch) {
      return {
        text: project.queryReply,
        action: {
          label: `Open Plate ${project.index} →`,
          projectSlug: project.slug,
        },
      };
    }
  }

  if (/\b(resume|cv|pdf|background sheet)\b/.test(input)) {
    return {
      text: "Oscar’s resume is ready on request—10+ years taking complex products from 0 to 1 across strategy, prototyping, and AI systems. Email hello@example.com for the PDF or ask for a tailored summary right here.",
      action: {
        label: "Jump to Career Ledger",
        sectionId: "about",
      },
    };
  }

  if (/\b(jd|job description|fit|role|hiring|recruiter|full-time|full time)\b/.test(input)) {
    return {
      text: "Paste the role or team context here. Oscar is looking for Senior, Principal, or Lead roles on small, high-trust teams where he can set product direction, prototype hands-on, and ship without layers of politics.",
      action: {
        label: "See Full-time & Advisory",
        sectionId: "engagement",
      },
    };
  }

  if (/\b(advisory|consult|sprint|contract|freelance)\b/.test(input)) {
    return {
      text: "Oscar takes focused advisory sprints for 0-to-1 builds, workflow redesigns (like Unified Queue or Roadmap Reset), and setting up practical AI workflows grounded in a Record of Truth.",
      action: {
        label: "See Engagement Lanes",
        sectionId: "engagement",
      },
    };
  }

  if (/\b(ai|record of truth|abstraction|workflow|wiki|llm|agent)\b/.test(input)) {
    return {
      text: "Oscar treats AI as the next layer of computing abstraction: keep one always-current Record of Truth at the center so AI has clean structure, automate repetitive prep, and keep humans accountable for taste, framing, and final calls.",
      action: {
        label: "Jump to Practice",
        sectionId: "practice",
      },
    };
  }

  if (/\b(about|bio|who|experience|history|career|oscar)\b/.test(input)) {
    return {
      text: "Oscar Medina is a hands-on product generalist who works in the space between product direction, design, and engineering. He uses AI heavily and stands behind every detail—humans stay responsible.",
      action: {
        label: "Read Monograph",
        sectionId: "about",
      },
    };
  }

  if (/\b(contact|email|call|intro|meet|talk)\b/.test(input)) {
    return {
      text: "Reach Oscar directly at hello@example.com for a 15-minute intro call—US-based (Remote or Hybrid), open to full-time roles or focused advisory sprints.",
      action: {
        label: "Go to Contact",
        sectionId: "contact",
      },
    };
  }

  return {
    text: "I’m grounded in Oscar’s Record of Truth—covering all 8 archived projects (01 Unified Queue through 08 UI Kit), his product & AI workflow practice, career ledger, and full-time/advisory availability. Ask about any plate or paste a role to check fit.",
  };
}
