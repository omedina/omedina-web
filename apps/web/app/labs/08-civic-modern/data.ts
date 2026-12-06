export type CivicCapabilityId =
  | "product-direction"
  | "prototyping"
  | "ai-workflows"
  | "zero-to-one";

export interface CivicCapability {
  readonly id: CivicCapabilityId;
  readonly index: string;
  readonly title: string;
  readonly summary: string;
}

export interface CivicMetric {
  readonly id: string;
  readonly value: string;
  readonly caption: string;
}

export interface CivicProject {
  readonly slug: string;
  readonly index: string;
  readonly year: string;
  readonly category: string;
  readonly shortLabel: string;
  readonly ledgerLine: string;
  readonly title: string;
  readonly role: string;
  readonly summary: string;
  readonly capabilities: readonly CivicCapabilityId[];
  readonly before: string;
  readonly after: string;
  readonly outcome: string;
  readonly recordLoop: {
    readonly contextIn: string;
    readonly learningsBack: string;
  };
  readonly aiPrompt: string;
  readonly aiReply: string;
}

export interface CivicCareerEntry {
  readonly period: string;
  readonly role: string;
  readonly detail: string;
}

export interface CivicQuote {
  readonly id: string;
  readonly chapter: string;
  readonly text: string;
  readonly author: string;
  readonly source?: string;
}

export interface CivicEngagementTrack {
  readonly id: "full-time" | "advisory";
  readonly index: string;
  readonly label: string;
  readonly headline: string;
  readonly summary: string;
  readonly bullets: readonly string[];
}

export interface CivicReply {
  readonly text: string;
  readonly projectSlug?: string;
  readonly sectionId?: string;
  readonly actionLabel?: string;
}

export const CIVIC_METRICS: readonly [CivicMetric, CivicMetric, CivicMetric] = [
  {
    id: "unified-tools",
    value: "6→1",
    caption: "Tools unified for 120+ staff",
  },
  {
    id: "v1-launch",
    value: "8 wks",
    caption: "Sketch to live v1 launch",
  },
  {
    id: "q1-shipped",
    value: "14→3",
    caption: "Initiatives shipped in Q1",
  },
] as const;

export const CIVIC_CAPABILITIES: readonly CivicCapability[] = [
  {
    id: "product-direction",
    index: "01",
    title: "Product direction",
    summary: "Decide what to build. Cut the rest.",
  },
  {
    id: "prototyping",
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

export const CIVIC_PROJECTS: readonly CivicProject[] = [
  {
    slug: "meridian-workspace",
    index: "01",
    year: "2025",
    category: "Redesign",
    shortLabel: "Unified Queue",
    ledgerLine: "Cut daily review time in half across ops",
    title: "Six tools down to one",
    role: "Lead Product & Design",
    summary: "Replaced six disconnected tabs with one daily queue.",
    capabilities: ["product-direction", "prototyping"],
    before:
      "Routine daily reviews were spread across six tabs, spreadsheets, and Slack threads. New hires took weeks to learn the steps.",
    after:
      "One prioritized daily queue with plain-English statuses and a quick side drawer. Everything needed for a decision sits in one place.",
    outcome:
      "Cut daily review time in half across 120+ staff and reduced routine support tickets.",
    recordLoop: {
      contextIn:
        "Pulled user-interview notes and recurring friction patterns from the central Record of Truth.",
      learningsBack:
        "Fed back a reusable queue-and-drawer UX pattern for future builds.",
    },
    aiPrompt: "Tell me the story behind Unified Queue.",
    aiReply:
      "Unified Queue replaced a 6-tab operations workflow with one prioritized daily queue and side drawer. Oscar led user interviews, built the working prototype early, and shipped with engineering—cutting daily review time in half across 120+ staff.",
  },
  {
    slug: "atelier-guide",
    index: "02",
    year: "2025",
    category: "AI Product",
    shortLabel: "AI Guide",
    ledgerLine: "Source-backed Record of Truth · 3× use",
    title: "Page-aware AI guide",
    role: "Product & Builder",
    summary:
      "A hideable guide that knows what you’re viewing and links to real proof.",
    capabilities: ["ai-workflows", "prototyping"],
    before:
      "Standard chat pop-ups interrupted readers, gave vague generic replies, and had no awareness of the page.",
    after:
      "A quiet, hideable guide tied directly to structured page context—short answers paired with one-click links to real evidence.",
    outcome:
      "Visitors get tailored answers in seconds without cluttering the reading experience, driving 3× repeat use.",
    recordLoop: {
      contextIn:
        "Grounded directly in the central Record of Truth so answers stay accurate.",
      learningsBack:
        "Established voice rules and jump-link patterns reused across every site.",
    },
    aiPrompt: "How did Oscar build the AI Guide?",
    aiReply:
      "AI Guide was designed to stay quiet and hideable by default. Instead of generic chat, Oscar grounded it in a structured Record of Truth and wired replies directly to proof points and case studies—driving 3× repeat use.",
  },
  {
    slug: "northstar-launch",
    index: "03",
    year: "2024",
    category: "0 to 1",
    shortLabel: "v1 Launch",
    ledgerLine: "Shipped in 8 weeks with 14 early design partners",
    title: "v1 shipped on time",
    role: "Founding Product Partner",
    summary: "Trimmed a wide concept into one clean v1 and got it live.",
    capabilities: ["zero-to-one", "product-direction"],
    before:
      "An early idea had twenty possible features, shifting specs, and a tight window to prove customer demand.",
    after:
      "A focused v1 built around one core user loop—prototyped in week 2 and shipped on schedule with weekly updates.",
    outcome: "Shipped in 8 weeks with 14 early design partners.",
    recordLoop: {
      contextIn:
        "Started from a shared 0-to-1 scoping template and decision log in the hub.",
      learningsBack:
        "Captured weekly launch checklists and onboarding lessons back into the wiki.",
    },
    aiPrompt: "Tell me about the v1 Launch project.",
    aiReply:
      "For v1 Launch, Oscar cut an oversized 20-feature concept down to one core user loop, put a clickable prototype in front of customers by week 2, and shipped v1 in 8 weeks with 14 early design partners.",
  },
  {
    slug: "clarity-sprint",
    index: "04",
    year: "2025",
    category: "Advisory",
    shortLabel: "Roadmap Reset",
    ledgerLine: "Turned 14 competing asks into 3 shipped Q1 priorities",
    title: "Two-week roadmap reset",
    role: "Product Advisor",
    summary: "Turned three competing plans into one clear quarterly list.",
    capabilities: ["product-direction"],
    before:
      "Product, design, and engineering were pulling toward three different quarterly goals across fourteen overlapping initiatives.",
    after:
      "One plain-English quarterly plan with named owners, clear cut lines, and three focused ships.",
    outcome:
      "Team exited with one shared plan, 14→3 initiatives shipped in Q1, and calmer execution weeks.",
    recordLoop: {
      contextIn:
        "Synthesized stakeholder notes and prior roadmap attempts into one brief.",
      learningsBack:
        "Saved a repeatable 2-week alignment playbook to the central wiki.",
    },
    aiPrompt: "What happened in the Roadmap Reset sprint?",
    aiReply:
      "Roadmap Reset was a two-week advisory sprint that turned three competing department plans into one plain-English quarterly list—narrowing 14 competing asks to 3 shipped Q1 initiatives with named owners.",
  },
  {
    slug: "executive-briefing-suite",
    index: "05",
    year: "2024",
    category: "Reporting",
    shortLabel: "Weekly Briefs",
    ledgerLine: "Replaced raw spreadsheet exports with a 2-minute brief",
    title: "Two-minute weekly briefs",
    role: "Product & UX",
    summary: "Replaced raw spreadsheet exports with a clean weekly summary.",
    capabilities: ["prototyping", "product-direction"],
    before:
      "Leadership spent hours reading raw tables before every weekly review.",
    after:
      "A scannable two-minute visual brief with takeaways up top and raw data one click away.",
    outcome: "Meetings shifted from decoding charts to making decisions.",
    recordLoop: {
      contextIn:
        "Pulled live project status directly from the central Record of Truth.",
      learningsBack:
        "Automated weekly synthesis so updates stayed current with zero manual copy-paste.",
    },
    aiPrompt: "Tell me about Weekly Briefs.",
    aiReply:
      "Weekly Briefs replaced sprawling spreadsheet exports with a two-minute visual brief organized around decisions—shifting leadership reviews from decoding tables to making calls.",
  },
  {
    slug: "agentic-ops-playbook",
    index: "06",
    year: "2025",
    category: "AI Systems",
    shortLabel: "AI Ops",
    ledgerLine: "Reusable AI prep templates with human review gates",
    title: "Internal AI review workflow",
    role: "Systems & UX",
    summary: "Reusable AI prep templates with human review built in.",
    capabilities: ["ai-workflows", "zero-to-one"],
    before:
      "Ad-hoc AI drafts produced uneven output that took longer to clean up than write from scratch.",
    after:
      "Structured templates grounded in shared context with crisp human review gates.",
    outcome: "Cut prep time significantly while keeping the quality bar high.",
    recordLoop: {
      contextIn:
        "Connected AI workflows directly to structured team docs instead of blank prompts.",
      learningsBack:
        "Turned working templates into shared living standards in the hub.",
    },
    aiPrompt: "How does Oscar set up AI Ops workflows?",
    aiReply:
      "In AI Ops, Oscar replaced ad-hoc prompting with structured prep templates grounded in shared team docs, keeping humans firmly on final judgment and review gates.",
  },
  {
    slug: "onboarding-renewal",
    index: "07",
    year: "2024",
    category: "Onboarding",
    shortLabel: "Onboarding",
    ledgerLine: "Cut a 12-field setup wall to a 2-minute first win",
    title: "Two-minute first run",
    role: "Product Lead",
    summary: "Cut a 12-field setup form so new users saw value right away.",
    capabilities: ["prototyping", "zero-to-one"],
    before:
      "New signups hit a 12-field configuration form before ever seeing the product.",
    after:
      "A two-step start with smart defaults so people experienced the product immediately.",
    outcome: "More new users reached their first real win on day one.",
    recordLoop: {
      contextIn:
        "Used activation drop-off notes from prior launches stored in the hub.",
      learningsBack:
        "Added a first-run defaults checklist to the central knowledge base.",
    },
    aiPrompt: "Tell me about the Onboarding project.",
    aiReply:
      "Onboarding trimmed a 12-field setup wall down to a two-step start with smart defaults, letting new users experience real product value in under two minutes.",
  },
  {
    slug: "multi-team-design-foundation",
    index: "08",
    year: "2023",
    category: "Systems",
    shortLabel: "UI Kit",
    ledgerLine: "15 shared building blocks unifying three product squads",
    title: "15-component UI kit",
    role: "Lead Partner",
    summary:
      "Shared building blocks that kept three teams looking like one product.",
    capabilities: ["prototyping", "product-direction"],
    before:
      "Three product squads were rebuilding buttons, tables, and spacing from scratch every sprint.",
    after:
      "Fifteen solid, accessible building blocks with short docs teams actually read.",
    outcome: "Products felt unified and squads shipped noticeably faster.",
    recordLoop: {
      contextIn:
        "Cataloged recurring UI patterns across projects in the hub.",
      learningsBack:
        "Kept component docs synced automatically as squads shipped updates.",
    },
    aiPrompt: "Tell me about the UI Kit project.",
    aiReply:
      "UI Kit aligned three product squads around 15 accessible, well-documented building blocks so multiple teams shipped software that felt like one calm product.",
  },
] as const;

export const CIVIC_CAREER_RECORD: readonly CivicCareerEntry[] = [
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

export const CIVIC_QUOTES: readonly [CivicQuote, CivicQuote, CivicQuote] = [
  {
    id: "epstein",
    chapter: "I · STRUCTURE",
    text: "“AI systems are like savants. They need stable structures and narrow worlds.”",
    author: "David Epstein",
    source: "Range",
  },
  {
    id: "schoenfeld",
    chapter: "II · RANGE",
    text: "“In a future where AI handles going deep, the humans who are best equipped to go wide—the generalists—will win.”",
    author: "Teddy Schoenfeld",
  },
  {
    id: "altman",
    chapter: "III · AGENCY",
    text: "“Become high agency, get good at generating ideas, be very resilient, be very adaptable to a rapidly changing world.”",
    author: "Sam Altman",
  },
] as const;

export const CIVIC_ENGAGEMENT_TRACKS: readonly [
  CivicEngagementTrack,
  CivicEngagementTrack,
] = [
  {
    id: "full-time",
    index: "01",
    label: "FULL-TIME",
    headline: "Principal or Lead Product roles",
    summary:
      "Small, high-trust teams where product direction, hands-on prototyping, and shipping live close together.",
    bullets: [
      "US-based · Remote or Hybrid",
      "0-to-1 product bets and platform simplifications",
      "Practical AI systems grounded in real operations",
    ],
  },
  {
    id: "advisory",
    index: "02",
    label: "ADVISORY",
    headline: "Focused 2–8 week sprints",
    summary:
      "High-leverage engagements with clear deliverables, working software, and zero theater.",
    bullets: [
      "Two-week roadmap resets and scope cuts",
      "Clickable prototypes and v1 launch acceleration",
      "Internal AI review workflows & Record of Truth setups",
    ],
  },
] as const;

export const CIVIC_QUICK_PROMPTS: readonly string[] = [
  "Check fit for a Principal Product JD",
  "Summarize Oscar’s resume & career",
  "How does the Record of Truth work?",
  "Deep dive: Unified Queue",
] as const;

export function getCivicProjectBySlug(slug: string): CivicProject | undefined {
  return CIVIC_PROJECTS.find((project) => project.slug === slug);
}

/**
 * Pure deterministic reply resolver grounded in Oscar's Record of Truth.
 * Handles JD fit checks, resume inquiries, project deep dives, and AI methodology.
 */
export function resolveCivicReply(rawInput: string): CivicReply {
  const trimmed = rawInput.trim();
  const input = trimmed.toLowerCase();

  if (!input) {
    return {
      text: "Ask about any of the 8 dossiers, Oscar’s Record of Truth methodology, his career record, or paste a job description to check fit.",
    };
  }

  // 1. Project-specific deep dives
  for (const project of CIVIC_PROJECTS) {
    const shortMatch = input.includes(project.shortLabel.toLowerCase());
    const slugMatch = input.includes(project.slug.toLowerCase());
    const titleKeywords = project.title
      .toLowerCase()
      .split(/\s+/)
      .filter((word) => word.length > 4);
    const titleMatch = titleKeywords.some((word) => input.includes(word));

    if (shortMatch || slugMatch || titleMatch) {
      return {
        text: project.aiReply,
        projectSlug: project.slug,
        actionLabel: `Open ${project.shortLabel} dossier`,
      };
    }
  }

  // 2. Job Description / Role Fit check
  const looksLikePastedJd =
    trimmed.length > 180 &&
    /\b(responsibilities|requirements|qualifications|role|team|experience|product)\b/.test(
      input,
    );
  if (
    looksLikePastedJd ||
    /\b(jd|job description|good fit|role fit|fit for|hiring|principal|staff|head of product|lead role)\b/.test(
      input,
    )
  ) {
    if (looksLikePastedJd) {
      return {
        text: "Strong alignment on high-agency 0-to-1 execution, product direction, and hands-on prototyping. Oscar thrives in small, high-trust teams simplifying complex workflows and shipping practical AI systems—preferring direct execution over layers of process. Email him the role link for a 15-minute intro.",
        sectionId: "looking-for",
        actionLabel: "View Full-time & Advisory",
      };
    }
    return {
      text: "Paste a job description here and I’ll evaluate fit against Oscar’s Record of Truth. Quick summary: 10+ years taking complex products 0 to 1, strongest in Principal/Lead roles combining product direction, working prototypes, and practical AI systems.",
      sectionId: "looking-for",
      actionLabel: "View role criteria",
    };
  }

  // 3. Resume / Career / Background
  if (
    /\b(resume|cv|background|career|timeline|bio|about|experience|history)\b/.test(
      input,
    )
  ) {
    return {
      text: "Oscar has 10+ years operating at the intersection of product direction, design, and engineering—currently Product Lead & Independent Advisor, previously Principal Product & Experience Lead shipping 0-to-1 platforms (6→1 tools unified, 8-week v1 launch, 14→3 Q1 ships). Email hello@example.com for his PDF resume.",
      sectionId: "about",
      actionLabel: "Read career record",
    };
  }

  // 4. Methodology / Record of Truth / AI accountability
  if (
    /\b(record of truth|wiki|method|methodology|process|how does|ai|abstraction|structure|system|philosophy|stand by|responsible|blame)\b/.test(
      input,
    )
  ) {
    return {
      text: "Oscar runs a single living Record of Truth behind his work: stable structure gives AI clear context, AI handles synthesis and upkeep, and every shipped project feeds patterns back to the center. He uses AI heavily and never blames it when something misses—humans stay responsible.",
      sectionId: "capabilities",
      actionLabel: "Inspect capabilities",
    };
  }

  // 5. Advisory / Full-time / Contact
  if (
    /\b(advisory|consult|sprint|full-time|full time|contact|email|call|intro|available|availability)\b/.test(
      input,
    )
  ) {
    return {
      text: "Oscar is US-based (Remote or Hybrid) and open to both Full-time Principal/Lead roles on small, high-trust teams and focused 2–8 week Advisory sprints (0-to-1 builds, roadmap resets, or practical AI setups). Reach him directly at hello@example.com.",
      sectionId: "contact",
      actionLabel: "Go to Contact",
    };
  }

  // 6. General projects / portfolio
  if (
    /\b(project|projects|work|portfolio|case study|dossier|dossiers|deep dive|shipped)\b/.test(
      input,
    )
  ) {
    return {
      text: "There are 8 documented dossiers in the Record of Truth—led by Unified Queue (6→1 tools for 120+ staff), AI Guide (source-backed, 3× repeat use), and v1 Launch (8 weeks to live v1 with 14 partners). Ask about any dossier by name or open the ledger.",
      projectSlug: "meridian-workspace",
      actionLabel: "Open Unified Queue",
    };
  }

  return {
    text: "I’m Oscar’s Record of Truth—grounded in his 8 dossiers, capabilities, and career record. Try asking for a project deep dive (like Unified Queue or v1 Launch), his resume, how he structures AI workflows, or paste a job description to check fit.",
  };
}
