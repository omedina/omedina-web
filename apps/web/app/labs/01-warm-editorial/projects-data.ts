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
 * PLACEHOLDER CAPABILITIES — Edit to match Oscar's exact strengths.
 * Clicking any capability on the page filters and highlights matching projects below.
 */
export const CAPABILITIES: CapabilityItem[] = [
  {
    id: "product-direction",
    index: "01",
    title: "Product Direction & Clarity",
    summary:
      "Turning messy, multi-stakeholder ambiguity into a crisp roadmap everyone can rally around.",
    evidenceNote: "Proven across flagship redesigns & advisory sprints",
  },
  {
    id: "hands-on-craft",
    index: "02",
    title: "Hands-On Craft & Prototyping",
    summary:
      "Building real, testable experiences early—so teams react to tangible software, not abstract decks.",
    evidenceNote: "Interactive prototypes, UX architecture & polish",
  },
  {
    id: "ai-workflows",
    index: "03",
    title: "AI-Native Workflows & Systems",
    summary:
      "Designing calm, trustworthy AI integrations that feel helpful and human—never noisy or gimmicky.",
    evidenceNote: "Contextual guides, agentic workflows & human-in-the-loop UX",
  },
  {
    id: "zero-to-one",
    index: "04",
    title: "Zero-to-One Execution",
    summary:
      "Taking a rough idea from first customer conversation to a calm, dependable product in the wild.",
    evidenceNote: "Discovery, scoping, shipping & team rhythm",
  },
];

/**
 * PLACEHOLDER PROJECTS (3 Flagship + 5 Archive = 8 Mockups)
 * Replace each entry with Oscar's real projects, screenshots, and outcomes.
 * The two-tier structure scales smoothly to 15+ projects without visual clutter.
 */
export const PROJECTS: ProjectItem[] = [
  {
    id: "meridian-workspace",
    index: "01",
    tier: "flagship",
    year: "2025",
    category: "Product Direction · Redesign",
    title: "Unifying a fragmented 6-tool workflow into one calm daily workspace",
    role: "Lead Product & Experience Partner (Placeholder)",
    summary:
      "Teams were bouncing across six disconnected tabs to finish one daily review. We stripped away redundant steps and rebuilt the experience around a single clear queue.",
    outcomeHeadline: "Outcome: Simpler daily rhythm, faster onboarding & higher adoption",
    capabilities: ["product-direction", "hands-on-craft"],
    mockupKind: "before-after",
    placeholderNote: "Interactive mockup — replace with real project details & visuals",
    caseStudy: {
      context:
        "Placeholder context: Customers loved the underlying data, but completing a routine task required jumping between six separate screens and spreadsheets. Support tickets were rising and new hires took weeks to feel confident.",
      owned: [
        "Led customer interviews and mapped every real-world decision point",
        "Prototyped and tested the unified workspace flow with early adopters",
        "Partnered directly with engineering to sequence a calm, zero-disruption rollout",
      ],
      decisions: [
        "Replaced six legacy tabs with one prioritized daily agenda and contextual side drawer",
        "Removed low-signal configuration switches in favor of sensible defaults",
        "Introduced plain-language status labels so non-technical stakeholders could act immediately",
      ],
      outcome:
        "Placeholder outcome: Teams adopted the unified flow as their daily home screen, new-member ramp time dropped noticeably, and support friction fell. (Swap in your real verified outcomes here.)",
    },
    guidePrompt: "Tell me more about Oscar’s role on the Unified Daily Workspace project.",
    guideReply:
      "On this flagship mockup (Unified Daily Workspace), Oscar led the shift from a fragmented 6-tab process to a single calm daily flow—owning discovery, hands-on prototyping, and rollout sequencing. You can toggle the Before/After mockup right on the page or open the full case study.",
  },
  {
    id: "atelier-guide",
    index: "02",
    tier: "flagship",
    year: "2025",
    category: "AI-Native Experience",
    title: "Designing a quiet, page-aware AI guide that feels like a thoughtful colleague",
    role: "Product Architect & Hands-On Builder (Placeholder)",
    summary:
      "Instead of bolting on a generic chat box, we embedded an editorial concierge that understands what the user is viewing and offers concise, verifiable next steps.",
    outcomeHeadline: "Outcome: Higher trust, zero chat fatigue & faster answers",
    capabilities: ["ai-workflows", "hands-on-craft"],
    mockupKind: "ai-concierge",
    placeholderNote: "Interactive mockup — replace with real AI project details",
    caseStudy: {
      context:
        "Placeholder context: Users wanted quick answers across dense documentation and case history, but standard AI chat widgets felt noisy, generic, and disconnected from the page.",
      owned: [
        "Defined the conversational voice, trust boundaries, and fallback behavior",
        "Designed contextual triggers and structured action cards inside replies",
        "Built the interactive prototype and evaluation checklist for answer quality",
      ],
      decisions: [
        "Kept the guide hideable by default so reading and browsing remain calm",
        "Paired every answer with a direct action link back to source evidence on the page",
        "Eliminated vague filler copy in favor of brief, grounded responses",
      ],
      outcome:
        "Placeholder outcome: Visitors got tailored answers in seconds while staying oriented on the page. (Swap in your real verified AI project outcomes here.)",
    },
    guidePrompt: "How did Oscar design the AI Concierge experience?",
    guideReply:
      "The AI Concierge mockup highlights Oscar’s approach to AI-native UX: keep it calm, hideable, and deeply grounded in what the user is actually looking at—pairing brief answers with direct links to real evidence rather than walls of generated text.",
  },
  {
    id: "northstar-launch",
    index: "03",
    tier: "flagship",
    year: "2024",
    category: "Zero-to-One Product",
    title: "Taking a new customer platform from rough sketch to real-world launch",
    role: "Founding Product Lead / Advisor (Placeholder)",
    summary:
      "Partnered with a small founding team to turn an early vision into a focused first release—balancing crisp taste with pragmatic shipping cadence.",
    outcomeHeadline: "Outcome: Focused v1 launch & repeatable team cadence",
    capabilities: ["zero-to-one", "product-direction"],
    mockupKind: "release-arc",
    placeholderNote: "Interactive mockup — replace with real 0-to-1 launch details",
    caseStudy: {
      context:
        "Placeholder context: An ambitious early concept had dozens of possible directions and a tight timeline to validate real customer demand.",
      owned: [
        "Narrowed scope to the single highest-value customer loop for v1",
        "Created the narrative, visual direction, and clickable prototype for early partners",
        "Established a calm weekly build-review-ship rhythm with the core team",
      ],
      decisions: [
        "Deferred secondary admin features until the core user journey proved sticky",
        "Invested early in clear onboarding and human copy to earn first-visit trust",
        "Shipped small weekly milestones instead of waiting for a risky big-bang reveal",
      ],
      outcome:
        "Placeholder outcome: Shipped a focused, trustworthy v1 on schedule and gave the team a clear playbook for post-launch iteration. (Swap in your real launch story here.)",
    },
    guidePrompt: "Walk me through the Zero-to-One Customer Platform launch.",
    guideReply:
      "In the Zero-to-One Launch mockup, Oscar helped narrow a broad vision down to one sharp v1 loop—moving from customer discovery to clickable prototype to a steady weekly shipping cadence.",
  },
  {
    id: "clarity-sprint",
    index: "04",
    tier: "archive",
    year: "2025",
    category: "Advisory Sprint",
    title: "Quarterly Roadmap & Positioning Clarity Sprint",
    role: "Advisor (Placeholder)",
    summary:
      "Two-week leadership alignment sprint that turned competing priorities into one shared quarterly narrative.",
    outcomeHeadline: "Aligned leadership & simplified quarterly priorities",
    capabilities: ["product-direction"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive placeholder — fill in with real advisory project",
    caseStudy: {
      context:
        "Placeholder context: A growing team had strong talent across functions, but priorities were pulling in three directions.",
      owned: [
        "Facilitated executive working sessions and stakeholder interviews",
        "Synthesized a clear one-page strategy brief and decision principles",
      ],
      decisions: [
        "Cut low-leverage initiatives so the team could finish what mattered most",
        "Established clear ownership boundaries between product, design, and delivery",
      ],
      outcome:
        "Placeholder outcome: Leadership exited with a single shared plan and calmer weekly execution.",
    },
    guidePrompt: "What happened in the Advisory Clarity Sprint?",
    guideReply:
      "The Advisory Clarity Sprint is a template slot for Oscar’s short, high-leverage consulting engagements—focused on aligning leadership and cutting roadmap noise.",
  },
  {
    id: "executive-briefing-suite",
    index: "05",
    tier: "archive",
    year: "2024",
    category: "Information Design",
    title: "Calm Executive Reporting & Narrative Briefs",
    role: "Product & UX Lead (Placeholder)",
    summary:
      "Replaced dense spreadsheet exports with scannable editorial briefings built for busy decision-makers.",
    outcomeHeadline: "Faster stakeholder reviews with less prep overhead",
    capabilities: ["hands-on-craft", "product-direction"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive placeholder — fill in with real project",
    caseStudy: {
      context:
        "Placeholder context: Leadership spent hours decoding raw tables before every weekly review.",
      owned: [
        "Redesigned the reporting hierarchy around decisions rather than raw metrics",
        "Built interactive layout prototypes and validated them in live reviews",
      ],
      decisions: [
        "Surfaced plain-language takeaways above detailed drill-downs",
        "Standardized visual hierarchy so every brief read effortlessly in 2 minutes",
      ],
      outcome:
        "Placeholder outcome: Weekly reviews shifted from deciphering numbers to making clear decisions.",
    },
    guidePrompt: "Tell me about the Executive Reporting project.",
    guideReply:
      "This archive slot represents Oscar’s information-design work—turning dense operational data into calm, scannable executive narratives.",
  },
  {
    id: "agentic-ops-playbook",
    index: "06",
    tier: "archive",
    year: "2025",
    category: "AI Systems",
    title: "Human-in-the-Loop AI Review Workflow",
    role: "Systems & Experience Lead (Placeholder)",
    summary:
      "Structured how a small team uses AI assistants safely for research, drafting, and quality checks.",
    outcomeHeadline: "Repeatable AI-assisted velocity without sacrificing taste",
    capabilities: ["ai-workflows", "zero-to-one"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive placeholder — fill in with real AI workflow project",
    caseStudy: {
      context:
        "Placeholder context: Ad-hoc AI usage produced inconsistent quality and extra cleanup work.",
      owned: [
        "Designed clear review gates and reusable prompt/workflow templates",
        "Built lightweight tooling so non-technical teammates could run workflows reliably",
      ],
      decisions: [
        "Kept humans in charge of final taste, voice, and external communication",
        "Documented what to automate vs. what always deserves human craft",
      ],
      outcome:
        "Placeholder outcome: Faster turnaround on routine synthesis while keeping quality bar high.",
    },
    guidePrompt: "How does Oscar approach AI workflows for teams?",
    guideReply:
      "Oscar builds human-in-the-loop AI workflows that speed up synthesis and iteration while keeping human judgment, taste, and accountability firmly in control.",
  },
  {
    id: "onboarding-renewal",
    index: "07",
    tier: "archive",
    year: "2024",
    category: "Experience Craft",
    title: "First-Visit Onboarding & Activation Renewal",
    role: "Product Lead (Placeholder)",
    summary:
      "Reimagined the first five minutes of a customer’s journey so value felt immediate and welcoming.",
    outcomeHeadline: "Warmer first impression & smoother self-serve setup",
    capabilities: ["hands-on-craft", "zero-to-one"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive placeholder — fill in with real onboarding project",
    caseStudy: {
      context:
        "Placeholder context: New visitors faced a long setup form before ever seeing what the product could do.",
      owned: [
        "Audited drop-off moments and rewrote the entire first-run narrative",
        "Prototyped progressive setup steps that let people experience value immediately",
      ],
      decisions: [
        "Moved optional settings out of the first screen",
        "Replaced technical jargon with friendly, plain-English guidance",
      ],
      outcome:
        "Placeholder outcome: More visitors reached their first meaningful moment without needing hand-holding.",
    },
    guidePrompt: "Tell me about the Onboarding Renewal project.",
    guideReply:
      "This archive slot showcases onboarding and activation craft—removing friction in the first five minutes so people feel welcomed and oriented right away.",
  },
  {
    id: "multi-team-design-foundation",
    index: "08",
    tier: "archive",
    year: "2023",
    category: "Design Systems",
    title: "Shared Visual Language & Component Foundation",
    role: "Lead Partner (Placeholder)",
    summary:
      "Established a lightweight, humane design system that helped multiple product squads ship cohesively.",
    outcomeHeadline: "Cohesive customer experience & faster cross-team delivery",
    capabilities: ["hands-on-craft", "product-direction"],
    mockupKind: "archive-plate",
    placeholderNote: "Archive placeholder — fill in with real systems project",
    caseStudy: {
      context:
        "Placeholder context: Separate squads were reinventing buttons, forms, and layouts every sprint.",
      owned: [
        "Partnered with designers and engineers to codify typography, spacing, and patterns",
        "Kept documentation concise and practical so teams actually used it",
      ],
      decisions: [
        "Prioritized 15 high-leverage core patterns over an over-engineered library",
        "Paired every pattern with clear usage guidance and accessibility defaults",
      ],
      outcome:
        "Placeholder outcome: Products felt like one unified family and teams spent more time solving customer problems.",
    },
    guidePrompt: "Tell me about Oscar’s design systems work.",
    guideReply:
      "This archive slot highlights Oscar’s systems thinking—creating lightweight, practical foundations that unify product quality without slowing teams down.",
  },
];
