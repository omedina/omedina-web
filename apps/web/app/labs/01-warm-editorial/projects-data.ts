export type CapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export interface CapabilityItem {
  id: CapabilityId;
  index: string;
  title: string;
  summary: string;
}

export type MockupKind = "before-after" | "ai-concierge" | "release-arc" | "archive-plate";

export interface ProjectItem {
  id: string;
  index: string;
  tier: "flagship" | "archive";
  year: string;
  category: string;
  title: string;
  role: string;
  summary: string;
  capabilities: CapabilityId[];
  mockupKind: MockupKind;
  placeholderNote: string;
  caseStudy: {
    context: string;
    owned: string[];
    outcome: string;
  };
  guidePrompt: string;
  guideReply: string;
}

/**
 * PLACEHOLDER CAPABILITIES — Edit to match Oscar's exact skills.
 */
export const CAPABILITIES: CapabilityItem[] = [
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
    summary: "Practical AI tools that save time.",
  },
  {
    id: "zero-to-one",
    index: "04",
    title: "0 to 1",
    summary: "Take an idea from sketch to launch.",
  },
];

/**
 * PLACEHOLDER PROJECTS (3 Flagship + 5 Archive = 8 Mockups)
 * Replace each entry with your real projects and outcomes.
 */
export const PROJECTS: ProjectItem[] = [
  {
    id: "meridian-workspace",
    index: "01",
    tier: "flagship",
    year: "2025",
    category: "Redesign",
    title: "Six tools down to one",
    role: "Lead Product & Design (Placeholder)",
    summary: "Replaced six disconnected tabs with one daily queue.",
    capabilities: ["product-direction", "hands-on-craft"],
    mockupKind: "before-after",
    placeholderNote: "Placeholder — swap with real project",
    caseStudy: {
      context:
        "Placeholder: Routine work was split across six tabs and spreadsheets.",
      owned: [
        "User interviews and workflow audit",
        "Working prototype tested with early teams",
        "Rollout plan with engineering",
      ],
      outcome:
        "Placeholder: [Add real result — e.g. cut review time by X%, fewer support tickets].",
    },
    guidePrompt: "What did Oscar do on Six tools down to one?",
    guideReply:
      "Placeholder project: turned a 6-tab workflow into one queue. Led interviews, built the prototype, and shipped with engineering.",
  },
  {
    id: "atelier-guide",
    index: "02",
    tier: "flagship",
    year: "2025",
    category: "AI Product",
    title: "Page-aware AI guide",
    role: "Product & Builder (Placeholder)",
    summary: "A hideable guide that knows what you’re viewing and links to real proof.",
    capabilities: ["ai-workflows", "hands-on-craft"],
    mockupKind: "ai-concierge",
    placeholderNote: "Placeholder — swap with real AI project",
    caseStudy: {
      context:
        "Placeholder: Standard chat widgets felt noisy and disconnected from the page.",
      owned: [
        "Interaction model and hideable UI",
        "Context-aware prompts and jump links",
        "Working prototype and answer testing",
      ],
      outcome:
        "Placeholder: [Add real result — e.g. faster answers, X% engagement].",
    },
    guidePrompt: "How did Oscar build the AI guide?",
    guideReply:
      "Placeholder project: kept it hidden by default, tied replies to sections on the page, and kept answers short.",
  },
  {
    id: "northstar-launch",
    index: "03",
    tier: "flagship",
    year: "2024",
    category: "0 to 1",
    title: "v1 shipped on time",
    role: "Founding Product Partner (Placeholder)",
    summary: "Trimmed a wide concept into one clean v1 and got it live.",
    capabilities: ["zero-to-one", "product-direction"],
    mockupKind: "release-arc",
    placeholderNote: "Placeholder — swap with real 0-to-1 project",
    caseStudy: {
      context:
        "Placeholder: Early idea had twenty possible features and a tight launch window.",
      owned: [
        "Cut scope to the single core loop",
        "Clickable prototype for early customer calls",
        "Weekly shipping cadence with the team",
      ],
      outcome:
        "Placeholder: [Add real result — e.g. launched in X weeks, X early customers].",
    },
    guidePrompt: "Tell me about the v1 launch project.",
    guideReply:
      "Placeholder project: trimmed an oversized concept to one core loop, prototyped early, and shipped v1 on schedule.",
  },
  {
    id: "clarity-sprint",
    index: "04",
    tier: "archive",
    year: "2025",
    category: "Advisory",
    title: "Two-week roadmap reset",
    role: "Advisor (Placeholder)",
    summary: "Turned three competing plans into one clear quarterly list.",
    capabilities: ["product-direction"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    caseStudy: {
      context: "Placeholder: Competing priorities across product, design, and engineering.",
      owned: [
        "Leadership working sessions",
        "One-page quarterly plan with clear owners",
      ],
      outcome: "Placeholder: [Add real result].",
    },
    guidePrompt: "What was the two-week roadmap reset?",
    guideReply: "Placeholder advisory sprint: aligned leadership on one clear quarterly plan.",
  },
  {
    id: "executive-briefing-suite",
    index: "05",
    tier: "archive",
    year: "2024",
    category: "Reporting",
    title: "Two-minute weekly briefs",
    role: "Product & UX (Placeholder)",
    summary: "Replaced raw spreadsheet exports with a clean weekly summary.",
    capabilities: ["hands-on-craft", "product-direction"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    caseStudy: {
      context: "Placeholder: Leadership spent hours reading raw tables before weekly reviews.",
      owned: [
        "Redesigned layout around decisions, not raw rows",
        "Tested drafts in live weekly meetings",
      ],
      outcome: "Placeholder: [Add real result].",
    },
    guidePrompt: "Tell me about the weekly briefs project.",
    guideReply: "Placeholder project: replaced raw spreadsheet exports with a two-minute visual brief.",
  },
  {
    id: "agentic-ops-playbook",
    index: "06",
    tier: "archive",
    year: "2025",
    category: "AI Systems",
    title: "Internal AI review workflow",
    role: "Systems & UX (Placeholder)",
    summary: "Reusable AI prep templates with human review built in.",
    capabilities: ["ai-workflows", "zero-to-one"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    caseStudy: {
      context: "Placeholder: Ad-hoc AI drafts were inconsistent and slow to clean up.",
      owned: [
        "Reusable templates and review checks",
        "Simple interface for non-technical teammates",
      ],
      outcome: "Placeholder: [Add real result].",
    },
    guidePrompt: "How does Oscar set up AI workflows?",
    guideReply: "Placeholder project: automate repetitive prep, keep humans on final calls.",
  },
  {
    id: "onboarding-renewal",
    index: "07",
    tier: "archive",
    year: "2024",
    category: "Onboarding",
    title: "Two-minute first run",
    role: "Product Lead (Placeholder)",
    summary: "Cut a 12-field setup form so new users saw value right away.",
    capabilities: ["hands-on-craft", "zero-to-one"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    caseStudy: {
      context: "Placeholder: New signups hit a long form before seeing the product.",
      owned: [
        "Drop-off audit and new two-step start",
        "Smart defaults so optional settings stay out of the way",
      ],
      outcome: "Placeholder: [Add real result].",
    },
    guidePrompt: "Tell me about the onboarding project.",
    guideReply: "Placeholder project: trimmed a 12-field setup form down to a two-minute start.",
  },
  {
    id: "multi-team-design-foundation",
    index: "08",
    tier: "archive",
    year: "2023",
    category: "Systems",
    title: "15-component UI kit",
    role: "Lead Partner (Placeholder)",
    summary: "Shared building blocks that kept three teams looking like one product.",
    capabilities: ["hands-on-craft", "product-direction"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    caseStudy: {
      context: "Placeholder: Squads were rebuilding buttons, tables, and spacing every sprint.",
      owned: [
        "15 core components built with engineering",
        "Short, practical docs teams actually used",
      ],
      outcome: "Placeholder: [Add real result].",
    },
    guidePrompt: "Tell me about the UI kit project.",
    guideReply: "Placeholder project: 15 solid building blocks so three teams shipped cohesive UI.",
  },
];
