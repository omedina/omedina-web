export type SalonCapabilityId =
  | "product-direction"
  | "prototyping"
  | "ai-workflows"
  | "zero-to-one";

export interface SalonCapability {
  readonly id: SalonCapabilityId;
  readonly index: string;
  readonly title: string;
  readonly summary: string;
}

export interface SalonProject {
  readonly slug: string;
  readonly index: string;
  readonly ring: "outer" | "inner";
  readonly baseAngleDeg: number;
  readonly year: string;
  readonly category: string;
  readonly shortLabel: string;
  readonly title: string;
  readonly role: string;
  readonly summary: string;
  readonly capabilities: readonly SalonCapabilityId[];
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

export interface SalonTimelineItem {
  readonly period: string;
  readonly role: string;
  readonly detail: string;
}

export interface SalonQuote {
  readonly id: "epstein" | "schoenfeld" | "altman";
  readonly text: string;
  readonly author: string;
  readonly source?: string;
}

export interface SalonReply {
  readonly text: string;
  readonly projectSlug?: string;
  readonly sectionId?: string;
  readonly actionLabel?: string;
}

export const SALON_CAPABILITIES: readonly SalonCapability[] = [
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

export const SALON_PROJECTS: readonly SalonProject[] = [
  {
    slug: "meridian-workspace",
    index: "01",
    ring: "outer",
    baseAngleDeg: 222,
    year: "2025",
    category: "Redesign",
    shortLabel: "Unified Queue",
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
        "Pulled user-interview notes and recurring friction patterns from the central record of truth.",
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
    ring: "outer",
    baseAngleDeg: 318,
    year: "2025",
    category: "AI Product",
    shortLabel: "AI Guide",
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
      "Visitors get tailored answers in seconds without cluttering the reading experience.",
    recordLoop: {
      contextIn:
        "Grounded directly in the central record of truth so answers stay accurate.",
      learningsBack:
        "Established voice rules and jump-link patterns reused across every site.",
    },
    aiPrompt: "How did Oscar build the AI Guide?",
    aiReply:
      "AI Guide was designed to stay quiet and hideable by default. Instead of generic chat, Oscar grounded it in a structured Record of Truth and wired replies directly to proof points and case studies.",
  },
  {
    slug: "northstar-launch",
    index: "03",
    ring: "outer",
    baseAngleDeg: 138,
    year: "2024",
    category: "0 to 1",
    shortLabel: "v1 Launch",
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
    ring: "outer",
    baseAngleDeg: 42,
    year: "2025",
    category: "Advisory",
    shortLabel: "Roadmap Reset",
    title: "Two-week roadmap reset",
    role: "Product Advisor",
    summary: "Turned three competing plans into one clear quarterly list.",
    capabilities: ["product-direction"],
    before:
      "Product, design, and engineering were pulling toward three different quarterly goals.",
    after:
      "One plain-English quarterly plan with named owners and clear cut lines.",
    outcome: "Team exited with one shared plan and calmer execution weeks.",
    recordLoop: {
      contextIn:
        "Synthesized stakeholder notes and prior roadmap attempts into one brief.",
      learningsBack:
        "Saved a repeatable 2-week alignment playbook to the central wiki.",
    },
    aiPrompt: "What was the Roadmap Reset sprint?",
    aiReply:
      "Roadmap Reset was a two-week advisory sprint that turned three competing department plans into one plain-English quarterly list with named owners and clear cut lines.",
  },
  {
    slug: "executive-briefing-suite",
    index: "05",
    ring: "inner",
    baseAngleDeg: 270,
    year: "2024",
    category: "Reporting",
    shortLabel: "Weekly Briefs",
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
        "Pulled live project status directly from the central record of truth.",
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
    ring: "inner",
    baseAngleDeg: 0,
    year: "2025",
    category: "AI Systems",
    shortLabel: "AI Ops",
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
    ring: "inner",
    baseAngleDeg: 90,
    year: "2024",
    category: "Onboarding",
    shortLabel: "Onboarding",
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
    ring: "inner",
    baseAngleDeg: 180,
    year: "2023",
    category: "Systems",
    shortLabel: "UI Kit",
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

export const SALON_TIMELINE: readonly SalonTimelineItem[] = [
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

export const SALON_QUOTES: readonly [SalonQuote, SalonQuote, SalonQuote] = [
  {
    id: "epstein",
    text: "“AI systems are like savants. They need stable structures and narrow worlds.”",
    author: "David Epstein",
    source: "Range",
  },
  {
    id: "schoenfeld",
    text: "“In a future where AI handles going deep, the humans who are best equipped to go wide—the generalists—will win.”",
    author: "Teddy Schoenfeld",
  },
  {
    id: "altman",
    text: "“Become high agency, get good at generating ideas, be very resilient, be very adaptable to a rapidly changing world. These are the skills that may matter the most.”",
    author: "Sam Altman",
  },
] as const;

export const SALON_PROMPT_SUGGESTIONS: readonly string[] = [
  "How does Record of Truth work?",
  "Tell me about Unified Queue",
  "Check fit for a Principal Product role",
  "Request Oscar’s resume",
] as const;

export function getSalonProjectBySlug(slug: string): SalonProject | undefined {
  return SALON_PROJECTS.find((project) => project.slug === slug);
}

/**
 * Pure deterministic reply resolver grounded in Oscar's Record of Truth.
 * Handles project deep dives, JD fit checks, resume requests, methodology, and availability.
 */
export function resolveSalonReply(rawInput: string): SalonReply {
  const trimmed = rawInput.trim();
  const input = trimmed.toLowerCase();

  if (!input) {
    return {
      text: "Ask about any of the 8 orbiting projects, Oscar’s Record of Truth architecture, his background, or paste a job description to check fit.",
    };
  }

  // 1. Direct project match
  for (const project of SALON_PROJECTS) {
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
        actionLabel: `Open ${project.shortLabel}`,
      };
    }
  }

  // 2. Job description / role fit evaluation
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
        text: "Strong alignment on high-agency 0-to-1 execution, product direction, and hands-on prototyping. Oscar thrives on small, high-trust teams simplifying complex workflows and integrating practical AI systems—and prefers shipping directly over layers of process. Email him the role link for a 15-minute intro.",
        sectionId: "looking-for",
        actionLabel: "View Full-time & Advisory",
      };
    }
    return {
      text: "Paste a job description here and I’ll map it against Oscar’s background. Quick summary: 10+ years taking complex products 0 to 1, strongest in Principal or Lead roles where he sets product direction, prototypes hands-on, and builds practical AI systems.",
      sectionId: "looking-for",
      actionLabel: "See what he’s looking for",
    };
  }

  // 3. Resume / career / bio
  if (
    /\b(resume|cv|background|career|timeline|bio|about|experience|history)\b/.test(
      input,
    )
  ) {
    return {
      text: "Oscar has 10+ years working between product direction, design, and engineering—currently Product Lead & Independent Advisor, previously Principal Product & Experience Lead shipping 0-to-1 platforms. Email hello@example.com for his latest PDF resume.",
      sectionId: "about",
      actionLabel: "Jump to About",
    };
  }

  // 4. Record of Truth / AI methodology / abstraction
  if (
    /\b(record of truth|truth|wiki|method|methodology|process|how does|ai|abstraction|structure|system|philosophy|orrery)\b/.test(
      input,
    )
  ) {
    return {
      text: "Oscar anchors every project to a single living Record of Truth: stable structure gives AI clear context, AI handles synthesis and upkeep, and every shipped build feeds reusable patterns back to the center. He uses AI heavily and never blames it when something misses—humans stay responsible.",
      sectionId: "capabilities",
      actionLabel: "Explore capabilities",
    };
  }

  // 5. Advisory / full-time / contact
  if (
    /\b(advisory|consult|sprint|full-time|full time|contact|email|call|intro|available|availability)\b/.test(
      input,
    )
  ) {
    return {
      text: "Oscar is US-based (Remote or Hybrid) and open to both Full-time Senior/Lead roles on small, high-trust teams and focused Advisory sprints (0-to-1 builds, workflow redesigns, or practical AI setups). Reach him directly at hello@example.com.",
      sectionId: "contact",
      actionLabel: "Go to Contact",
    };
  }

  // 6. General portfolio / projects
  if (
    /\b(project|projects|work|portfolio|case study|deep dive|shipped)\b/.test(
      input,
    )
  ) {
    return {
      text: "Eight projects orbit the Record of Truth—led by Unified Queue (6 tools down to 1), AI Guide (page-aware guide), v1 Launch (shipped in 8 weeks with 14 design partners), and Roadmap Reset (two-week alignment sprint). Click any star in the orrery or ask about one by name.",
      projectSlug: "meridian-workspace",
      actionLabel: "Inspect Unified Queue",
    };
  }

  return {
    text: "I’m Oscar’s Record of Truth—grounded in his eight shipped projects, capabilities, and career history. Ask for a project deep dive (such as Unified Queue or v1 Launch), his resume, how he structures AI systems, or paste a job description to check fit.",
  };
}
