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
  evidenceNote: string;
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
  outcomeHeadline: string;
  capabilities: CapabilityId[];
  mockupKind: MockupKind;
  placeholderNote: string;
  caseStudy: {
    context: string;
    owned: string[];
    decisions: string[];
    outcome: string;
  };
  guidePrompt: string;
  guideReply: string;
}

/**
 * PLACEHOLDER CAPABILITIES — Edit to match Oscar's exact work.
 */
export const CAPABILITIES: CapabilityItem[] = [
  {
    id: "product-direction",
    index: "01",
    title: "Product direction",
    summary: "Cut the noise. Pick the right thing to build next.",
    evidenceNote: "Redesigns & roadmap sprints",
  },
  {
    id: "hands-on-craft",
    index: "02",
    title: "Prototyping",
    summary: "Put real software in front of people early.",
    evidenceNote: "Working builds over slide decks",
  },
  {
    id: "ai-workflows",
    index: "03",
    title: "AI workflows",
    summary: "Use AI where it saves real time. Skip the theater.",
    evidenceNote: "Guides & practical internal tools",
  },
  {
    id: "zero-to-one",
    index: "04",
    title: "0 to 1 shipping",
    summary: "Take a rough idea from first sketch to real users.",
    evidenceNote: "Scoping, building & launch",
  },
];

/**
 * PLACEHOLDER PROJECTS (3 Flagship + 5 Archive = 8 Mockups)
 * Swap these with your real projects whenever you're ready.
 */
export const PROJECTS: ProjectItem[] = [
  {
    id: "meridian-workspace",
    index: "01",
    tier: "flagship",
    year: "2025",
    category: "Redesign",
    title: "Six tools down to one daily flow",
    role: "Lead Product & Design (Placeholder)",
    summary:
      "People were bouncing across six tabs just to finish one daily review. We cut it down to a single queue.",
    outcomeHeadline: "Faster daily reviews. Less training. Fewer support tickets.",
    capabilities: ["product-direction", "hands-on-craft"],
    mockupKind: "before-after",
    placeholderNote: "Placeholder project — swap with real case study",
    caseStudy: {
      context:
        "Placeholder: Routine work was spread across six disconnected tabs and spreadsheets. New hires took weeks to get comfortable.",
      owned: [
        "Talked to users and mapped what they actually did every morning",
        "Built a working prototype and tested it with early teams",
        "Worked with engineering to roll it out without breaking habits",
      ],
      decisions: [
        "Replaced six tabs with one priority queue and a quick detail drawer",
        "Removed settings nobody touched and picked sensible defaults",
        "Rewrote status labels in plain English",
      ],
      outcome:
        "Placeholder: Teams switched to the new queue as their daily home screen and stopped filing routine support tickets. (Replace with real results.)",
    },
    guidePrompt: "What did Oscar do on the Six tools down to one project?",
    guideReply:
      "In this placeholder project, Oscar turned a 6-tab workflow into one clean queue. He ran the interviews, built the prototype, and shipped the rollout with engineering.",
  },
  {
    id: "atelier-guide",
    index: "02",
    tier: "flagship",
    year: "2025",
    category: "AI Product",
    title: "A guide that stays out of the way",
    role: "Product & Builder (Placeholder)",
    summary:
      "Instead of a noisy chat pop-up, we built a quiet guide that knows what you’re reading and points to real answers.",
    outcomeHeadline: "Quick answers without cluttering the page.",
    capabilities: ["ai-workflows", "hands-on-craft"],
    mockupKind: "ai-concierge",
    placeholderNote: "Placeholder project — swap with real AI project",
    caseStudy: {
      context:
        "Placeholder: Visitors wanted fast answers across long pages, but standard chat widgets felt pushy and generic.",
      owned: [
        "Set the voice, limits, and fallback behavior",
        "Designed inline triggers and direct jump links inside replies",
        "Built the prototype and tested answer quality",
      ],
      decisions: [
        "Kept it collapsed by default so reading stays calm",
        "Linked every reply back to real sections on the page",
        "Cut long AI paragraphs down to two or three direct sentences",
      ],
      outcome:
        "Placeholder: People got straight answers in seconds without losing their place. (Replace with real results.)",
    },
    guidePrompt: "How did Oscar build the AI guide?",
    guideReply:
      "He kept it hidden by default, tied replies to real sections on the page, and cut out the usual AI fluff.",
  },
  {
    id: "northstar-launch",
    index: "03",
    tier: "flagship",
    year: "2024",
    category: "0 to 1",
    title: "First version, shipped on time",
    role: "Founding Product Partner (Placeholder)",
    summary:
      "Helped a small team narrow a wide idea into one clean v1 and get it into real hands.",
    outcomeHeadline: "Shipped v1 on schedule with a clear weekly rhythm.",
    capabilities: ["zero-to-one", "product-direction"],
    mockupKind: "release-arc",
    placeholderNote: "Placeholder project — swap with real 0-to-1 project",
    caseStudy: {
      context:
        "Placeholder: An early concept had twenty possible features and a tight window to prove people wanted it.",
      owned: [
        "Trimmed scope down to the one loop users cared about most",
        "Built the clickable v1 prototype for early customer calls",
        "Set up a simple weekly review-and-ship cadence",
      ],
      decisions: [
        "Pushed admin tools to v2 so the core product felt sharp on day one",
        "Kept onboarding under two minutes",
        "Shipped small weekly updates instead of one risky launch",
      ],
      outcome:
        "Placeholder: Clean v1 launch on time, with real feedback guiding v2. (Replace with real results.)",
    },
    guidePrompt: "Tell me about the 0 to 1 launch project.",
    guideReply:
      "Oscar helped cut an oversized v1 down to one core loop, prototyped it early, and got the team shipping every week.",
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
    outcomeHeadline: "One plan everyone understood.",
    capabilities: ["product-direction"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real advisory work",
    caseStudy: {
      context: "Placeholder: Priorities were pulling product, design, and engineering in different directions.",
      owned: [
        "Ran working sessions with leadership",
        "Wrote a one-page plan anyone on the team could read in two minutes",
      ],
      decisions: [
        "Cut low-impact projects so the main bets could actually finish",
        "Named a single owner for every workstream",
      ],
      outcome: "Placeholder: Team exited with one shared plan and calmer weeks.",
    },
    guidePrompt: "What was the two-week roadmap reset?",
    guideReply: "A short advisory sprint to align leadership and trim a bloated roadmap down to what matters.",
  },
  {
    id: "executive-briefing-suite",
    index: "05",
    tier: "archive",
    year: "2024",
    category: "Reporting",
    title: "Cleaner weekly leadership briefs",
    role: "Product & UX (Placeholder)",
    summary: "Replaced raw spreadsheet exports with a two-minute visual brief.",
    outcomeHeadline: "Faster reviews, less prep work.",
    capabilities: ["hands-on-craft", "product-direction"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    caseStudy: {
      context: "Placeholder: Leadership spent hours reading raw tables before weekly meetings.",
      owned: [
        "Reworked the layout around decisions instead of raw numbers",
        "Tested interactive drafts in real weekly reviews",
      ],
      decisions: [
        "Put plain-English takeaways at the top",
        "Moved raw tables behind an optional click",
      ],
      outcome: "Placeholder: Meetings focused on decisions instead of decoding charts.",
    },
    guidePrompt: "Tell me about the weekly briefs project.",
    guideReply: "Replaced dense spreadsheet exports with a clean two-minute brief built for quick decisions.",
  },
  {
    id: "agentic-ops-playbook",
    index: "06",
    tier: "archive",
    year: "2025",
    category: "AI Systems",
    title: "Practical AI review workflow",
    role: "Systems & UX (Placeholder)",
    summary: "Simple internal setup for using AI on research and drafts without losing quality.",
    outcomeHeadline: "Faster drafts, human taste intact.",
    capabilities: ["ai-workflows", "zero-to-one"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real AI project",
    caseStudy: {
      context: "Placeholder: Ad-hoc AI tools were creating uneven drafts that took longer to fix than write.",
      owned: [
        "Built reusable templates and quick human review checks",
        "Made the workflow easy for non-technical teammates to run",
      ],
      decisions: [
        "Kept humans in charge of final copy and external decisions",
        "Automated only the repetitive prep work",
      ],
      outcome: "Placeholder: Cut prep time while keeping the quality bar high.",
    },
    guidePrompt: "How does Oscar set up AI workflows?",
    guideReply: "Automate the repetitive prep, keep humans in charge of taste and final calls.",
  },
  {
    id: "onboarding-renewal",
    index: "07",
    tier: "archive",
    year: "2024",
    category: "Onboarding",
    title: "Faster first five minutes",
    role: "Product Lead (Placeholder)",
    summary: "Cut a long setup form so new users saw value right away.",
    outcomeHeadline: "Cleaner start, less drop-off.",
    capabilities: ["hands-on-craft", "zero-to-one"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    caseStudy: {
      context: "Placeholder: New signups hit a 12-field form before ever seeing the product.",
      owned: [
        "Mapped drop-off points and rewrote the first-run flow",
        "Prototyped a two-step start with smart defaults",
      ],
      decisions: [
        "Moved optional settings out of signup",
        "Let people try the product before configuring anything",
      ],
      outcome: "Placeholder: More people reached their first real win on day one.",
    },
    guidePrompt: "Tell me about the onboarding project.",
    guideReply: "Trimmed a bloated setup flow so new users could actually try the product in under two minutes.",
  },
  {
    id: "multi-team-design-foundation",
    index: "08",
    tier: "archive",
    year: "2023",
    category: "Systems",
    title: "Lightweight shared UI kit",
    role: "Lead Partner (Placeholder)",
    summary: "Fifteen solid building blocks that kept three teams looking like one product.",
    outcomeHeadline: "Consistent UI without heavy process.",
    capabilities: ["hands-on-craft", "product-direction"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive slot — swap with real project",
    caseStudy: {
      context: "Placeholder: Different teams were rebuilding buttons, tables, and spacing from scratch every sprint.",
      owned: [
        "Defined type, spacing, and 15 core components with engineering",
        "Kept the docs short enough that people actually read them",
      ],
      decisions: [
        "Skipped rare edge-case components until a team truly needed them",
        "Baked accessibility into the defaults",
      ],
      outcome: "Placeholder: Products felt unified and squads shipped faster.",
    },
    guidePrompt: "Tell me about the UI kit project.",
    guideReply: "Built a lean 15-component foundation so multiple teams shipped cohesive work without red tape.",
  },
];
