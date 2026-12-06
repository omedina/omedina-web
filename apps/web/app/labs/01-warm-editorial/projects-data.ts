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

export interface MethodologyRule {
  index: string;
  title: string;
  body: string;
}

export type MockupKind =
  | "before-after"
  | "ai-concierge"
  | "release-arc"
  | "archive-plate";

export interface ProjectItem {
  id: string;
  index: string;
  tier: "flagship" | "archive";
  year: string;
  category: string;
  title: string;
  shortLabel: string;
  role: string;
  summary: string;
  capabilities: CapabilityId[];
  mockupKind: MockupKind;
  placeholderNote: string;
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
  guidePrompt: string;
  guideReply: string;
}

export const AI_METHODOLOGY: MethodologyRule[] = [
  {
    index: "01",
    title: "One record of truth",
    body: "Always-current docs live at the center. No stale files scattered across tabs.",
  },
  {
    index: "02",
    title: "Structure is context",
    body: "Clean structure beats clever prompts. Good context turns AI into a real thought partner.",
  },
  {
    index: "03",
    title: "Offload the monotony",
    body: "AI handles upkeep, synthesis, and prep. I keep taste, framing, and final calls.",
  },
  {
    index: "04",
    title: "Every project compounds",
    body: "Decisions and patterns flow back to the center so the next build starts ahead.",
  },
];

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
    summary: "Practical AI systems that save time.",
  },
  {
    id: "zero-to-one",
    index: "04",
    title: "0 to 1",
    summary: "Take an idea from sketch to launch.",
  },
];

/**
 * PLACEHOLDER PROJECTS (3 Flagship + 5 Archive = 8 Dedicated Pages)
 * Swap each entry with your real projects, visuals, and outcomes.
 */
export const PROJECTS: ProjectItem[] = [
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
    mockupKind: "before-after",
    placeholderNote: "Placeholder — swap with real project",
    hubLoop: {
      contextIn: "Pulled user-interview notes and recurring friction patterns from the hub.",
      learningsBack: "Fed back a reusable queue-and-drawer UX pattern for future builds.",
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
        "Sample result: Cut daily review time in half across 120+ staff and reduced routine support tickets. (Swap with your real metric.)",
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
    shortLabel: "AI Guide",
    role: "Product & Builder (Placeholder)",
    summary: "A hideable guide that knows what you’re viewing and links to real proof.",
    capabilities: ["ai-workflows", "hands-on-craft"],
    mockupKind: "ai-concierge",
    placeholderNote: "Placeholder — swap with real AI project",
    hubLoop: {
      contextIn: "Grounded directly in the central record of truth so answers stay accurate.",
      learningsBack: "Established voice rules and jump-link patterns reused across every site.",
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
        "Sample result: Visitors got tailored answers in seconds without cluttering the reading experience. (Swap with your real metric.)",
    },
    guidePrompt: "How did Oscar build the AI guide?",
    guideReply:
      "Placeholder project: kept it hidden by default, grounded it in structured context, and linked replies straight to real sections.",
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
    mockupKind: "release-arc",
    placeholderNote: "Placeholder — swap with real 0-to-1 project",
    hubLoop: {
      contextIn: "Started from a shared 0-to-1 scoping template and decision log in the hub.",
      learningsBack: "Captured weekly launch checklists and onboarding lessons back into the wiki.",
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
        "Sample result: Shipped in 8 weeks with 14 early design partners. (Swap with your real metric.)",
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
    shortLabel: "Roadmap Reset",
    role: "Advisor (Placeholder)",
    summary: "Turned three competing plans into one clear quarterly list.",
    capabilities: ["product-direction"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    hubLoop: {
      contextIn: "Synthesized stakeholder notes and prior roadmap attempts into one brief.",
      learningsBack: "Saved a repeatable 2-week alignment playbook to the central wiki.",
    },
    caseStudy: {
      before: "Product, design, and engineering were pulling toward three different quarterly goals.",
      after: "One plain-English quarterly plan with named owners and clear cut lines.",
      owned: [
        "Leadership working sessions",
        "One-page quarterly plan with clear owners",
      ],
      outcome: "Sample result: Team exited with one shared plan and calmer weeks.",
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
    shortLabel: "Weekly Briefs",
    role: "Product & UX (Placeholder)",
    summary: "Replaced raw spreadsheet exports with a clean weekly summary.",
    capabilities: ["hands-on-craft", "product-direction"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    hubLoop: {
      contextIn: "Pulled live project status directly from the central record of truth.",
      learningsBack: "Automated weekly synthesis so updates stayed current with zero manual copy-paste.",
    },
    caseStudy: {
      before: "Leadership spent hours reading raw tables before every weekly review.",
      after: "A scannable two-minute visual brief with takeaways up top and raw data one click away.",
      owned: [
        "Redesigned layout around decisions, not raw rows",
        "Tested drafts in live weekly meetings",
      ],
      outcome: "Sample result: Meetings shifted from decoding charts to making decisions.",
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
    shortLabel: "AI Ops",
    role: "Systems & UX (Placeholder)",
    summary: "Reusable AI prep templates with human review built in.",
    capabilities: ["ai-workflows", "zero-to-one"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    hubLoop: {
      contextIn: "Connected AI workflows directly to structured team docs instead of blank prompts.",
      learningsBack: "Turned working templates into shared living standards in the hub.",
    },
    caseStudy: {
      before: "Ad-hoc AI drafts produced uneven output that took longer to clean up than write from scratch.",
      after: "Structured templates grounded in shared context with crisp human review gates.",
      owned: [
        "Reusable templates and review checks",
        "Simple interface for non-technical teammates",
      ],
      outcome: "Sample result: Cut prep time while keeping the quality bar high.",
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
    shortLabel: "Onboarding",
    role: "Product Lead (Placeholder)",
    summary: "Cut a 12-field setup form so new users saw value right away.",
    capabilities: ["hands-on-craft", "zero-to-one"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    hubLoop: {
      contextIn: "Used activation drop-off notes from prior launches stored in the hub.",
      learningsBack: "Added first-run defaults checklist to the central knowledge base.",
    },
    caseStudy: {
      before: "New signups hit a 12-field configuration form before ever seeing the product.",
      after: "A two-step start with smart defaults so people experienced the product immediately.",
      owned: [
        "Drop-off audit and new two-step start",
        "Smart defaults so optional settings stay out of the way",
      ],
      outcome: "Sample result: More users reached their first real win on day one.",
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
    shortLabel: "UI Kit",
    role: "Lead Partner (Placeholder)",
    summary: "Shared building blocks that kept three teams looking like one product.",
    capabilities: ["hands-on-craft", "product-direction"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    hubLoop: {
      contextIn: "Cataloged recurring UI patterns across projects in the hub.",
      learningsBack: "Kept component docs synced automatically as squads shipped updates.",
    },
    caseStudy: {
      before: "Three product squads were rebuilding buttons, tables, and spacing from scratch every sprint.",
      after: "Fifteen solid, accessible building blocks with short docs teams actually read.",
      owned: [
        "15 core components built with engineering",
        "Short, practical docs teams actually used",
      ],
      outcome: "Sample result: Products felt unified and squads shipped faster.",
    },
    guidePrompt: "Tell me about the UI kit project.",
    guideReply: "Placeholder project: 15 solid building blocks so three teams shipped cohesive UI.",
  },
];

export function getProjectById(id: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.id === id);
}
