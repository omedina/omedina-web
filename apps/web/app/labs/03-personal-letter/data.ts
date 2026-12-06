export type LetterCapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export interface LetterCapability {
  readonly id: LetterCapabilityId;
  readonly index: string;
  readonly title: string;
  readonly summary: string;
}

export interface LetterProject {
  readonly slug: string;
  readonly index: string;
  readonly tier: "flagship" | "archive";
  readonly year: string;
  readonly category: string;
  readonly shortLabel: string;
  readonly title: string;
  readonly role: string;
  readonly summary: string;
  readonly capabilities: readonly LetterCapabilityId[];
  readonly before: string;
  readonly after: string;
  readonly owned: readonly string[];
  readonly outcome: string;
  readonly hubContextIn: string;
  readonly hubLearningsBack: string;
  readonly chatReply: string;
}

export interface LetterCareerNote {
  readonly period: string;
  readonly role: string;
  readonly detail: string;
}

export interface LetterEpigraph {
  readonly id: string;
  readonly quote: string;
  readonly author: string;
  readonly work?: string;
}

export interface LetterSuggestionPill {
  readonly label: string;
  readonly prompt: string;
}

export interface LetterChatAction {
  readonly label: string;
  readonly projectSlug?: string;
  readonly sectionId?: string;
}

export interface LetterChatReply {
  readonly text: string;
  readonly action?: LetterChatAction;
}

export const LETTER_CAPABILITIES: readonly LetterCapability[] = [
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

export const LETTER_PROJECTS: readonly LetterProject[] = [
  {
    slug: "meridian-workspace",
    index: "01",
    tier: "flagship",
    year: "2025",
    category: "Redesign",
    shortLabel: "Unified Queue",
    title: "Six tools down to one",
    role: "Lead Product & Design",
    summary: "Replaced six disconnected tabs with one daily queue.",
    capabilities: ["product-direction", "hands-on-craft"],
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
    hubContextIn:
      "Pulled user-interview notes and recurring friction patterns from the Record of Truth.",
    hubLearningsBack:
      "Fed back a reusable queue-and-drawer UX pattern for future builds.",
    chatReply:
      "Unified Queue (Six tools down to one) collapsed a 6-tab operations workflow into a single prioritized daily queue with a side drawer. Oscar led user interviews, built the working prototype, and shipped with engineering—cutting daily review time in half across 120+ staff.",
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
      "A hideable guide that knows what you’re viewing and links to real proof.",
    capabilities: ["ai-workflows", "hands-on-craft"],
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
    hubContextIn:
      "Grounded directly in the central Record of Truth so answers stay accurate.",
    hubLearningsBack:
      "Established voice rules and jump-link patterns reused across every site.",
    chatReply:
      "AI Guide is a quiet, page-aware conversational layer grounded directly in a structured Record of Truth. Instead of interrupting readers with generic pop-ups, it stays hideable and pairs concise answers with direct links to real proof.",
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
    summary: "Trimmed a wide concept into one clean v1 and got it live.",
    capabilities: ["zero-to-one", "product-direction"],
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
    hubContextIn:
      "Started from a shared 0-to-1 scoping template and decision log in the hub.",
    hubLearningsBack:
      "Captured weekly launch checklists and onboarding lessons back into the wiki.",
    chatReply:
      "v1 Launch trimmed a sprawling 20-feature concept down to one core user loop, put a clickable prototype in front of customers in week 2, and shipped v1 in 8 weeks with 14 early design partners.",
  },
  {
    slug: "clarity-sprint",
    index: "04",
    tier: "archive",
    year: "2025",
    category: "Advisory",
    shortLabel: "Roadmap Reset",
    title: "Two-week roadmap reset",
    role: "Advisor",
    summary: "Turned three competing plans into one clear quarterly list.",
    capabilities: ["product-direction"],
    before:
      "Product, design, and engineering were pulling toward three different quarterly goals.",
    after:
      "One plain-English quarterly plan with named owners and clear cut lines.",
    owned: [
      "Leadership working sessions",
      "One-page quarterly plan with clear owners",
    ],
    outcome: "Team exited with one shared plan and calmer weeks.",
    hubContextIn:
      "Synthesized stakeholder notes and prior roadmap attempts into one brief.",
    hubLearningsBack:
      "Saved a repeatable 2-week alignment playbook to the central wiki.",
    chatReply:
      "Roadmap Reset was a focused two-week advisory sprint that aligned product, design, and engineering around one plain-English quarterly plan with named owners and explicit cut lines.",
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
    summary: "Replaced raw spreadsheet exports with a clean weekly summary.",
    capabilities: ["hands-on-craft", "product-direction"],
    before:
      "Leadership spent hours reading raw tables before every weekly review.",
    after:
      "A scannable two-minute visual brief with takeaways up top and raw data one click away.",
    owned: [
      "Redesigned layout around decisions, not raw rows",
      "Tested drafts in live weekly meetings",
    ],
    outcome: "Meetings shifted from decoding charts to making decisions.",
    hubContextIn:
      "Pulled live project status directly from the central Record of Truth.",
    hubLearningsBack:
      "Automated weekly synthesis so updates stayed current with zero manual copy-paste.",
    chatReply:
      "Weekly Briefs replaced dense spreadsheet exports with a two-minute visual brief structured around leadership decisions, keeping raw underlying tables one click away.",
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
    summary: "Reusable AI prep templates with human review built in.",
    capabilities: ["ai-workflows", "zero-to-one"],
    before:
      "Ad-hoc AI drafts produced uneven output that took longer to clean up than write from scratch.",
    after:
      "Structured templates grounded in shared context with crisp human review gates.",
    owned: [
      "Reusable templates and review checks",
      "Simple interface for non-technical teammates",
    ],
    outcome: "Cut prep time while keeping the quality bar high.",
    hubContextIn:
      "Connected AI workflows directly to structured team docs instead of blank prompts.",
    hubLearningsBack:
      "Turned working templates into shared living standards in the hub.",
    chatReply:
      "AI Ops replaced inconsistent ad-hoc prompting with structured prep templates grounded in shared team docs and explicit human review gates—saving time while keeping humans accountable for final calls.",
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
    summary: "Cut a 12-field setup form so new users saw value right away.",
    capabilities: ["hands-on-craft", "zero-to-one"],
    before:
      "New signups hit a 12-field configuration form before ever seeing the product.",
    after:
      "A two-step start with smart defaults so people experienced the product immediately.",
    owned: [
      "Drop-off audit and new two-step start",
      "Smart defaults so optional settings stay out of the way",
    ],
    outcome: "More users reached their first real win on day one.",
    hubContextIn:
      "Used activation drop-off notes from prior launches stored in the hub.",
    hubLearningsBack:
      "Added first-run defaults checklist to the central knowledge base.",
    chatReply:
      "Onboarding stripped a 12-field setup wall down to a two-step start with smart defaults, getting new users to their first real win within two minutes.",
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
    summary:
      "Shared building blocks that kept three teams looking like one product.",
    capabilities: ["hands-on-craft", "product-direction"],
    before:
      "Three product squads were rebuilding buttons, tables, and spacing from scratch every sprint.",
    after:
      "Fifteen solid, accessible building blocks with short docs teams actually read.",
    owned: [
      "15 core components built with engineering",
      "Short, practical docs teams actually used",
    ],
    outcome: "Products felt unified and squads shipped faster.",
    hubContextIn: "Cataloged recurring UI patterns across projects in the hub.",
    hubLearningsBack:
      "Kept component docs synced automatically as squads shipped updates.",
    chatReply:
      "UI Kit gave three product squads 15 solid, accessible building blocks with concise documentation—eliminating duplicate sprint work and making the suite feel like one coherent product.",
  },
] as const;

export const LETTER_CAREER_NOTES: readonly LetterCareerNote[] = [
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

export const LETTER_EPIGRAPHS: readonly LetterEpigraph[] = [
  {
    id: "epstein",
    quote:
      "AI systems are like savants. They need stable structures and narrow worlds.",
    author: "David Epstein",
    work: "Range",
  },
  {
    id: "schoenfeld",
    quote:
      "In a future where AI handles going deep, the humans who are best equipped to go wide—the generalists—will win.",
    author: "Teddy Schoenfeld",
  },
  {
    id: "altman",
    quote:
      "Become high agency, get good at generating ideas, be very resilient, be very adaptable to a rapidly changing world.",
    author: "Sam Altman",
  },
] as const;

export const LETTER_SUGGESTIONS: readonly LetterSuggestionPill[] = [
  {
    label: "Check JD fit",
    prompt: "Can I paste a job description to see if Oscar is a good fit?",
  },
  {
    label: "Get resume",
    prompt: "Can you share Oscar’s resume and background summary?",
  },
  {
    label: "Unified Queue",
    prompt: "Tell me about Unified Queue.",
  },
  {
    label: "AI Guide",
    prompt: "How did Oscar build the AI Guide?",
  },
  {
    label: "v1 Launch",
    prompt: "Tell me about the v1 Launch project.",
  },
  {
    label: "All 8 projects",
    prompt: "Give me an overview of all 8 projects.",
  },
] as const;

export function getLetterProjectBySlug(
  slug: string,
): LetterProject | undefined {
  return LETTER_PROJECTS.find((project) => project.slug === slug);
}

export function resolveLetterReply(rawInput: string): LetterChatReply {
  const trimmed = rawInput.trim();
  const input = trimmed.toLowerCase();

  if (!input) {
    return {
      text: "Ask about any of Oscar’s 8 projects, request his resume, or paste a job description to check fit.",
    };
  }

  // 1. Direct match on any of the 8 projects
  for (const project of LETTER_PROJECTS) {
    const shortLower = project.shortLabel.toLowerCase();
    const titleWords = project.title
      .toLowerCase()
      .split(/\s+/)
      .filter((word) => word.length > 4);
    const matchedTitleWord = titleWords.some((word) => input.includes(word));

    if (
      input.includes(project.slug) ||
      input.includes(shortLower) ||
      matchedTitleWord
    ) {
      return {
        text: project.chatReply,
        action: {
          label: `Open ${project.shortLabel} notes`,
          projectSlug: project.slug,
        },
      };
    }
  }

  // 2. All projects / portfolio overview
  if (
    /\b(all 8|eight|all projects|project list|portfolio|ledger|work)\b/.test(
      input,
    )
  ) {
    const names = LETTER_PROJECTS.map(
      (p) => `${p.index} ${p.shortLabel}`,
    ).join(" · ");
    return {
      text: `All 8 projects run on one living Record of Truth: ${names}. Tap any row in the ledger below to inspect the before/after story and open the full case study.`,
      action: {
        label: "Jump to project ledger",
        sectionId: "ledger",
      },
    };
  }

  // 3. JD fit check (either asking to check or pasting an actual JD)
  if (
    /\b(jd|job description|fit|role|hiring|position|responsibilities|qualifications|principal|staff|lead)\b/.test(
      input,
    ) ||
    trimmed.length > 140
  ) {
    if (trimmed.length > 120) {
      return {
        text: "Strong alignment on the generalist product + hands-on execution axis. Oscar thrives in Senior, Principal, or Founding Lead roles where setting product direction, prototyping early, and building practical AI workflows sit together—without heavy layers of politics. Want to follow up directly?",
        action: {
          label: "Jump to P.S. & email",
          sectionId: "postscript",
        },
      };
    }
    return {
      text: "Paste a job description or summarize the role right here. I’ll map it honestly against Oscar’s strengths—product direction, hands-on prototyping, 0-to-1 shipping, and practical AI systems—and flag any gaps too.",
      action: {
        label: "See what Oscar’s looking for",
        sectionId: "postscript",
      },
    };
  }

  // 4. Resume / CV
  if (/\b(resume|cv|pdf|credentials|history|timeline)\b/.test(input)) {
    return {
      text: "Oscar Medina (San Francisco · Remote/Hybrid) — 10+ years taking complex products from 0 to 1 across Product Direction, Prototyping, and AI Workflows. Highlights: cut daily review time in half across 120+ staff (Unified Queue) and shipped an AI-assisted v1 in 8 weeks with 14 design partners. Full PDF resume is ready via email.",
      action: {
        label: "Read About & career notes",
        sectionId: "about",
      },
    };
  }

  // 5. About / Bio / Philosophy
  if (
    /\b(about|bio|who|background|stand by|philosophy|record of truth|ai|system)\b/.test(
      input,
    )
  ) {
    return {
      text: "Oscar pairs product direction with structured AI systems built on one living Record of Truth—so every project compounds instead of starting from scratch. He uses AI heavily and never blames it when something misses: humans stay responsible.",
      action: {
        label: "Jump to About",
        sectionId: "about",
      },
    };
  }

  // 6. Contact / Availability / Advisory
  if (
    /\b(contact|email|reach|available|availability|advisory|sprint|consult|full-time|san francisco)\b/.test(
      input,
    )
  ) {
    return {
      text: "Oscar is based in San Francisco and currently available for full-time Senior/Lead roles or focused advisory sprints (0-to-1 builds, workflow redesigns, and practical AI systems). Reach him directly at hello@example.com.",
      action: {
        label: "Jump to P.S. & email",
        sectionId: "postscript",
      },
    };
  }

  // 7. Grounded fallback
  return {
    text: "I’m grounded in Oscar’s Record of Truth. Try asking about Unified Queue, AI Guide, v1 Launch, all 8 projects, his resume, or paste a job description to check fit.",
    action: {
      label: "Browse all 8 projects",
      sectionId: "ledger",
    },
  };
}
