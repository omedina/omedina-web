export type CapabilityId =
  | "product-direction"
  | "prototyping"
  | "ai-workflows"
  | "zero-to-one";

export interface NotebookProject {
  readonly slug: string;
  readonly index: string;
  readonly year: string;
  readonly title: string;
  readonly subtitle: string;
  readonly category: string;
  readonly role: string;
  readonly featured: boolean;
  readonly before: string;
  readonly after: string;
  readonly owned: readonly string[];
  readonly outcome: string;
  readonly contextIn: string;
  readonly learningsBack: string;
  readonly marginNote: string;
  readonly askPrompt: string;
  readonly aiAnswer: string;
}

export interface NotebookCapability {
  readonly id: CapabilityId;
  readonly index: string;
  readonly title: string;
  readonly summary: string;
  readonly detail: string;
}

export interface FieldAnnotation {
  readonly id: string;
  readonly code: string;
  readonly section: string;
  readonly title: string;
  readonly body: string;
  readonly askPrompt: string;
  readonly projectSlug?: string;
}

export interface CareerEntry {
  readonly period: string;
  readonly role: string;
  readonly focus: string;
  readonly note: string;
}

export interface ApprovedQuote {
  readonly id: string;
  readonly text: string;
  readonly author: string;
  readonly source: string;
  readonly marginCode: string;
  readonly marginTitle: string;
  readonly marginBody: string;
}

export interface NotebookReply {
  readonly answer: string;
  readonly citation?: string;
  readonly relatedSlug?: string;
  readonly relatedTitle?: string;
  readonly followUps: readonly string[];
}

export const NOTEBOOK_PROJECTS: readonly NotebookProject[] = [
  {
    slug: "meridian-workspace",
    index: "01",
    year: "2026",
    title: "Unified Queue",
    subtitle: "6 tools → 1 daily queue · 50% faster",
    category: "Product Redesign",
    role: "Lead Product & Design",
    featured: true,
    before:
      "Operators bounced across six disconnected tabs—inbox, CRM, spreadsheets, alerts, notes, and internal dashboards—losing context on every handoff.",
    after:
      "Collapsed all six surfaces into one calm, prioritized daily queue with inline context, keyboard triage, and clear next actions.",
    owned: [
      "Problem framing & workflow teardown",
      "Information architecture & queue scoring",
      "Interactive prototype & design system",
      "Rollout metrics & iteration loop",
    ],
    outcome:
      "50% faster daily triage and fewer dropped handoffs across operations.",
    contextIn:
      "Support logs, time-motion audits, and operator interviews captured in the Record of Truth.",
    learningsBack:
      "Queue prioritization heuristics and keyboard-first patterns reused across two adjacent teams.",
    marginNote:
      "Cutting surfaces beats adding features. Six tabs became one calm list.",
    askPrompt: "How did Unified Queue cut six tools down to one?",
    aiAnswer:
      "Unified Queue started by shadowing operators across six separate tabs and mapping every repeated copy-paste step. Instead of building another dashboard, Oscar collapsed intake, context, and action into a single prioritized daily queue—cutting triage time by ~50% while keeping human judgment on every call.",
  },
  {
    slug: "atelier-guide",
    index: "02",
    year: "2026",
    title: "AI Guide",
    subtitle: "Living wiki assistant · 3× repeat use",
    category: "AI Product",
    role: "Product Direction & Prototyping",
    featured: true,
    before:
      "Static docs went stale within weeks, and generic chatbots hallucinated answers disconnected from what the user was actually looking at.",
    after:
      "Built a hideable, page-aware guide grounded in a structured Record of Truth that cites real proof and links directly to source pages.",
    owned: [
      "Context architecture & retrieval boundaries",
      "Hideable UI & non-intrusive interaction model",
      "Evaluation rubric & citation verification",
      "Working frontend & prompt orchestration",
    ],
    outcome:
      "3× repeat weekly usage with verifiable citations and zero dead-end chat loops.",
    contextIn:
      "Structured living docs, product specs, and decision logs kept current in one repository.",
    learningsBack:
      "Clean structure beat clever prompting every time—became the template for all future AI surfaces.",
    marginNote:
      "Good AI stays quiet until invited, then answers with receipts.",
    askPrompt: "What made AI Guide reach 3× repeat use?",
    aiAnswer:
      "Two decisions drove 3× repeat use: first, grounding every reply in a clean, maintained Record of Truth so answers cite real work instead of guessing; second, making the interface hideable and context-aware so it helps without hijacking the page.",
  },
  {
    slug: "northstar-launch",
    index: "03",
    year: "2025",
    title: "v1 Launch",
    subtitle: "Sketch to live customers in 8 weeks",
    category: "0 to 1",
    role: "Founding Product & Design Lead",
    featured: true,
    before:
      "A sprawling 18-month vision deck with twelve competing features and zero live customer feedback.",
    after:
      "Trimmed the scope to one sharp core loop, prototyped in real code during week two, and shipped to paying customers in eight weeks.",
    owned: [
      "Scope triage & ruthless v1 cut list",
      "Working code prototype in week two",
      "Design-to-engineering delivery cadence",
      "Launch onboarding & customer feedback loop",
    ],
    outcome:
      "Live with real customers in 8 weeks, validating the core wedge before scaling the roadmap.",
    contextIn:
      "Customer discovery notes, pricing hypotheses, and technical constraints.",
    learningsBack:
      "Ship-early cadence and weekly decision memos adopted as the team's permanent operating rhythm.",
    marginNote:
      "A working prototype in week two settles debates that slides drag out for months.",
    askPrompt: "How did v1 Launch ship from sketch to customers in 8 weeks?",
    aiAnswer:
      "Oscar cut a bloated 12-feature deck down to a single end-to-end customer loop, built a clickable code prototype by week two, and ran weekly customer checkpoints. Shipping a narrow, dependable v1 beat waiting for an imaginary complete release.",
  },
  {
    slug: "clarity-sprint",
    index: "04",
    year: "2025",
    title: "Roadmap Reset",
    subtitle: "3 competing plans → 1 shared quarterly list",
    category: "Product Strategy",
    role: "Product Lead & Facilitator",
    featured: false,
    before:
      "Product, design, and engineering each maintained separate priority lists, causing weekly thrash and half-finished bets.",
    after:
      "Ran a two-week clarity sprint to align leadership around one ranked quarterly sequence with explicit trade-offs.",
    owned: [
      "Cross-functional alignment & trade-off framing",
      "Single-page quarterly operating brief",
      "Explicit 'not now' ledger to protect focus",
    ],
    outcome:
      "Team exited with one shared plan, calmer weeks, and higher ship rate.",
    contextIn:
      "Three conflicting roadmaps, customer escalations, and engineering capacity data.",
    learningsBack:
      "The explicit 'not now' ledger prevented scope creep for three consecutive quarters.",
    marginNote:
      "Strategy is mostly agreeing in writing on what you will not build this quarter.",
    askPrompt: "What happened during the Roadmap Reset?",
    aiAnswer:
      "Roadmap Reset replaced three conflicting departmental lists with one ranked quarterly sequence and an explicit 'not now' ledger. Making trade-offs visible in writing immediately cut weekly thrash.",
  },
  {
    slug: "executive-briefing-suite",
    index: "05",
    year: "2024",
    title: "Weekly Briefs",
    subtitle: "Raw spreadsheets → 1 calm Friday brief",
    category: "Systems & Reporting",
    role: "Product & Systems Designer",
    featured: false,
    before:
      "Leadership spent the first 25 minutes of every review decoding raw spreadsheet exports and arguing over definitions.",
    after:
      "Designed a crisp weekly narrative brief pairing key metrics with human-written takeaways and open decisions.",
    owned: [
      "Metric hierarchy & narrative layout",
      "Automated data prep with human editorial review",
      "Decision log integration",
    ],
    outcome:
      "Meetings shifted from decoding charts to making clear decisions.",
    contextIn:
      "Weekly KPI exports, squad updates, and open risk flags.",
    learningsBack:
      "Established the rule: numbers never travel without a one-line human interpretation.",
    marginNote:
      "Charts inform; a written takeaway forces clarity before the meeting starts.",
    askPrompt: "How did Weekly Briefs improve leadership reviews?",
    aiAnswer:
      "Weekly Briefs replaced dense spreadsheet dumps with a structured Friday summary pairing top-line metrics with short human-written takeaways and explicit decisions needed—reclaiming review time for actual choices.",
  },
  {
    slug: "agentic-ops-playbook",
    index: "06",
    year: "2025",
    title: "AI Ops",
    subtitle: "Reusable AI prep with human sign-off",
    category: "AI Workflows",
    role: "AI Systems & Workflow Lead",
    featured: false,
    before:
      "Every team member wrote ad-hoc prompts from scratch, producing inconsistent synthesis and unverified outputs.",
    after:
      "Created a shared library of structured prep templates with explicit human review gates before anything reaches customers.",
    owned: [
      "Structured context templates & review checklists",
      "Human-in-the-loop quality gates",
      "Team onboarding & adoption workshops",
    ],
    outcome:
      "Cut recurring prep time while holding a higher, repeatable quality bar.",
    contextIn:
      "Recurring synthesis tasks, voice guidelines, and team review standards.",
    learningsBack:
      "Codified Oscar's core rule: AI drafts and prepares; humans own the final call.",
    marginNote:
      "Offload the monotony, never the accountability.",
    askPrompt: "How does Oscar structure AI Ops workflows?",
    aiAnswer:
      "AI Ops turns ad-hoc prompting into repeatable, context-backed prep templates with mandatory human sign-off gates. AI handles gathering and synthesis; the team keeps taste, framing, and final accountability.",
  },
  {
    slug: "onboarding-renewal",
    index: "07",
    year: "2024",
    title: "Onboarding",
    subtitle: "12-field setup → day-one value",
    category: "Activation",
    role: "Lead Product Designer",
    featured: false,
    before:
      "New users hit a 12-field configuration wall before seeing a single screen of real product value.",
    after:
      "Deferred nine optional settings to smart defaults so users reached their first working outcome in under two minutes.",
    owned: [
      "Drop-off funnel analysis & field audit",
      "Progressive disclosure & smart defaults",
      "Interactive first-run prototype & A/B rollout",
    ],
    outcome:
      "More new users reached their first real win on day one with fewer support tickets.",
    contextIn:
      "Funnel drop-off telemetry and recorded first-run sessions.",
    learningsBack:
      "Smart defaults became a default product standard across all new setup flows.",
    marginNote:
      "Every form field before first value is a tax on curiosity.",
    askPrompt: "What changed in the Onboarding renewal?",
    aiAnswer:
      "Onboarding stripped a 12-field setup wall down to essentials with smart defaults, deferring configuration until after the user experienced their first real win on day one.",
  },
  {
    slug: "multi-team-design-foundation",
    index: "08",
    year: "2023",
    title: "UI Kit",
    subtitle: "Shared system across 3 product squads",
    category: "Design Systems",
    role: "Systems & Design Lead",
    featured: false,
    before:
      "Three product squads shipped slightly different tables, modals, and buttons—making one company feel like three tools.",
    after:
      "Shipped a lean, high-craft component foundation with clear tokens and pragmatic usage notes that squads actually adopted.",
    owned: [
      "Token architecture & typography scale",
      "Core accessible component primitives",
      "Pragmatic governance & office hours",
    ],
    outcome:
      "Products felt unified and squads shipped UI faster without reinventing basics.",
    contextIn:
      "UI audits across three codebases and recurring engineering friction points.",
    learningsBack:
      "Small, well-maintained foundations beat sprawling design-system wikis nobody reads.",
    marginNote:
      "A design system is judged by what teams happily use on a tight Friday deadline.",
    askPrompt: "How was the UI Kit adopted across three squads?",
    aiAnswer:
      "Instead of a heavyweight rulebook, the UI Kit focused on a lean set of accessible tokens and high-leverage primitives co-built with engineers—so three squads looked like one product while shipping faster.",
  },
] as const;

export const NOTEBOOK_CAPABILITIES: readonly NotebookCapability[] = [
  {
    id: "product-direction",
    index: "01",
    title: "Product direction",
    summary: "Decide what to build. Cut the rest.",
    detail:
      "Turn ambiguous opportunity spaces into crisp problem frames, ranked trade-offs, and a clear wedge worth shipping.",
  },
  {
    id: "prototyping",
    index: "02",
    title: "Prototyping",
    summary: "Build working software early.",
    detail:
      "Move past static slides into real interactive prototypes so teams and customers can react to truth, not theory.",
  },
  {
    id: "ai-workflows",
    index: "03",
    title: "AI workflows",
    summary: "Practical AI systems that save time.",
    detail:
      "Design context-first Records of Truth and human-verified AI loops that compound across every release.",
  },
  {
    id: "zero-to-one",
    index: "04",
    title: "0 to 1",
    summary: "Take an idea from sketch to launch.",
    detail:
      "Bridge strategy, hands-on design, and front-end craft to get durable v1 products into real users’ hands.",
  },
] as const;

export const APPROVED_QUOTES: readonly [
  ApprovedQuote,
  ApprovedQuote,
  ApprovedQuote,
] = [
  {
    id: "epstein",
    text: "“AI systems are like savants. They need stable structures and narrow worlds.”",
    author: "David Epstein",
    source: "Range: Why Generalists Triumph in a Specialized World (2019)",
    marginCode: "N-01",
    marginTitle: "Why structure comes first",
    marginBody:
      "A clean Record of Truth gives AI a stable world to reason inside—so every project starts with context instead of blank prompts.",
  },
  {
    id: "schoenfeld",
    text: "“In a future where AI handles going deep, the humans who are best equipped to go wide—the generalists—will win.”",
    author: "Teddy Schoenfeld",
    source: "Generalists Will Win the Future (2026)",
    marginCode: "N-04",
    marginTitle: "Going wide on purpose",
    marginBody:
      "AI accelerates narrow execution. The durable human edge is connecting strategy, craft, systems, and customer reality.",
  },
  {
    id: "altman",
    text: "“Become high agency, get good at generating ideas, be very resilient, be very adaptable to a rapidly changing world. These are the skills that may matter the most.”",
    author: "Sam Altman",
    source: "On high agency & adaptability",
    marginCode: "N-06",
    marginTitle: "Human ownership",
    marginBody:
      "Tools shift every six months. High agency, taste, and standing behind what ships never depreciate.",
  },
] as const;

export const CAREER_TIMELINE: readonly CareerEntry[] = [
  {
    period: "2024 – 2026",
    role: "Independent Product & AI Systems Lead",
    focus: "0→1 products, Record of Truth workflows & advisory",
    note: "Partnering with founders and product teams to cut scope, prototype in code, and ship practical AI systems.",
  },
  {
    period: "2021 – 2024",
    role: "Staff / Lead Product Designer & Builder",
    focus: "Multi-team workflows, design foundations & activation",
    note: "Unified fragmented operator tools into calm daily workflows and led shared UI foundations across squads.",
  },
  {
    period: "2018 – 2021",
    role: "Senior Product Designer",
    focus: "Core SaaS workflows & 0→1 launches",
    note: "Owned end-to-end discovery through launch across web apps, reporting suites, and onboarding renewals.",
  },
  {
    period: "2016 – 2018",
    role: "Product Designer & Frontend Craft",
    focus: "Interactive prototypes, editorial web & UI engineering",
    note: "Built a foundation in typography, responsive systems, and shipping directly in production code.",
  },
] as const;

export const FIELD_NOTES: readonly FieldAnnotation[] = [
  {
    id: "note-01",
    code: "N-01",
    section: "Record of Truth",
    title: "Structure beats clever prompts",
    body: "Always-current docs live at the center. Clean structure turns AI into a dependable thought partner instead of a slot machine.",
    askPrompt: "How does the Record of Truth work in practice?",
  },
  {
    id: "note-02",
    code: "N-02",
    section: "Unified Queue",
    title: "Six tabs down to one",
    body: "The fastest UX win is almost always subtraction—collapsing six scattered surfaces into one prioritized daily queue.",
    askPrompt: "How did Unified Queue cut six tools down to one?",
    projectSlug: "meridian-workspace",
  },
  {
    id: "note-03",
    code: "N-03",
    section: "AI Guide",
    title: "Quiet until invited",
    body: "Good AI interfaces stay hideable, read the context you are already in, and point back to verifiable proof.",
    askPrompt: "What made AI Guide reach 3× repeat use?",
    projectSlug: "atelier-guide",
  },
  {
    id: "note-04",
    code: "N-04",
    section: "Capabilities",
    title: "Generalists go wide",
    body: "When AI handles narrow depth, the leverage moves to framing the right problem and owning the whole system.",
    askPrompt: "What are Oscar's core capabilities?",
  },
  {
    id: "note-05",
    code: "N-05",
    section: "v1 Launch",
    title: "Working software in week two",
    body: "Real interactive software settles product debates faster than a forty-slide deck ever will.",
    askPrompt: "How did v1 Launch ship from sketch to customers in 8 weeks?",
    projectSlug: "northstar-launch",
  },
  {
    id: "note-06",
    code: "N-06",
    section: "Accountability",
    title: "Stand by your work",
    body: "I use AI heavily, and I never blame it when something misses. Stand by your work—humans stay responsible.",
    askPrompt: "What is Oscar's philosophy on AI and human accountability?",
  },
  {
    id: "note-07",
    code: "N-07",
    section: "Systems",
    title: "Every project compounds",
    body: "Decisions, patterns, and field notes flow back into the center so the next build never starts from zero.",
    askPrompt: "How do learnings compound across projects?",
  },
  {
    id: "note-08",
    code: "N-08",
    section: "Availability",
    title: "Full-time & Advisory",
    body: "Open to Staff/Principal product & design roles and select founder advisory engagements in 2026.",
    askPrompt: "Is Oscar open to full-time roles or advisory work?",
  },
] as const;

export const STARTER_PROMPTS: readonly string[] = [
  "How did Unified Queue cut six tools to one?",
  "What is the Record of Truth workflow?",
  "Is Oscar open to full-time or advisory work?",
  "What is Oscar’s philosophy on AI?",
] as const;

export function resolveNotebookReply(rawInput: string): NotebookReply {
  const query = rawInput.trim().toLowerCase();

  if (!query) {
    return {
      answer:
        "Ask about any of the 8 field entries, Oscar’s Record of Truth workflow, his product capabilities, or availability for full-time and advisory work.",
      citation: "Fieldbook 09 · Index",
      followUps: [
        "How did Unified Queue cut six tools to one?",
        "What is the Record of Truth workflow?",
        "Is Oscar open to full-time or advisory work?",
      ],
    };
  }

  for (const project of NOTEBOOK_PROJECTS) {
    const titleLower = project.title.toLowerCase();
    const slugLower = project.slug.toLowerCase();
    const categoryLower = project.category.toLowerCase();
    if (
      query.includes(titleLower) ||
      query.includes(slugLower) ||
      (project.slug === "meridian-workspace" &&
        (query.includes("six tools") || query.includes("queue") || query.includes("meridian"))) ||
      (project.slug === "atelier-guide" &&
        (query.includes("wiki") || query.includes("guide") || query.includes("atelier"))) ||
      (project.slug === "northstar-launch" &&
        (query.includes("8 weeks") || query.includes("v1") || query.includes("northstar"))) ||
      (project.slug === "clarity-sprint" &&
        (query.includes("roadmap") || query.includes("sprint"))) ||
      (project.slug === "executive-briefing-suite" &&
        (query.includes("brief") || query.includes("spreadsheet"))) ||
      (project.slug === "agentic-ops-playbook" &&
        (query.includes("ai ops") || query.includes("playbook"))) ||
      (project.slug === "onboarding-renewal" && query.includes("onboarding")) ||
      (project.slug === "multi-team-design-foundation" &&
        (query.includes("ui kit") || query.includes("design system") || categoryLower === query))
    ) {
      return {
        answer: project.aiAnswer,
        citation: `Entry ${project.index} · ${project.title} (${project.year})`,
        relatedSlug: project.slug,
        relatedTitle: project.title,
        followUps: [
          "What is the Record of Truth workflow?",
          "What are Oscar’s core capabilities?",
          "Is Oscar open to full-time or advisory work?",
        ],
      };
    }
  }

  if (
    query.includes("record of truth") ||
    query.includes("context") ||
    query.includes("compound") ||
    query.includes("epstein") ||
    query.includes("savant")
  ) {
    return {
      answer:
        "Oscar’s Record of Truth is a single, maintained hub of product specs, decisions, and learnings. As David Epstein notes, AI systems need stable structures and narrow worlds—so keeping context clean at the center makes every AI-assisted build sharper and lets learnings compound across projects.",
      citation: "Note N-01 · Record of Truth",
      relatedSlug: "atelier-guide",
      relatedTitle: "AI Guide",
      followUps: [
        "What made AI Guide reach 3× repeat use?",
        "What is Oscar’s philosophy on AI?",
        "How did v1 Launch ship in 8 weeks?",
      ],
    };
  }

  if (
    query.includes("philosophy") ||
    query.includes("accountab") ||
    query.includes("blame") ||
    query.includes("abstract") ||
    query.includes("responsible") ||
    query.includes("stand by")
  ) {
    return {
      answer:
        "“The history of computing has been one of abstraction. AI is the next level.” Oscar uses AI heavily for synthesis, prep, and rapid prototyping—and never blames it when something misses. Stand by your work—humans stay responsible.",
      citation: "Note N-06 · Accountability",
      followUps: [
        "What is the Record of Truth workflow?",
        "How does Oscar structure AI Ops workflows?",
        "Is Oscar open to full-time or advisory work?",
      ],
    };
  }

  if (
    query.includes("hire") ||
    query.includes("full-time") ||
    query.includes("full time") ||
    query.includes("advis") ||
    query.includes("available") ||
    query.includes("contact") ||
    query.includes("email") ||
    query.includes("work together") ||
    query.includes("role")
  ) {
    return {
      answer:
        "Oscar is open to two tracks: Full-time Staff/Principal Product & Design leadership on high-agency 0→1 or AI-native teams, and focused Advisory engagements helping founders sharpen product direction, ship working prototypes, and establish practical AI workflows. Reach him directly via Email Oscar below.",
      citation: "Note N-08 · Full-time & Advisory",
      followUps: [
        "What are Oscar’s core capabilities?",
        "How did v1 Launch ship in 8 weeks?",
        "How did Unified Queue cut six tools to one?",
      ],
    };
  }

  if (
    query.includes("capabilit") ||
    query.includes("skill") ||
    query.includes("what does oscar do") ||
    query.includes("generalist") ||
    query.includes("prototyp")
  ) {
    return {
      answer:
        "Oscar works across four connected capabilities: (01) Product direction—deciding what to build and cutting the rest; (02) Prototyping—building working software early; (03) AI workflows—practical systems grounded in a Record of Truth; and (04) 0 to 1—taking ideas from sketch to live customers.",
      citation: "Note N-04 · Capabilities",
      followUps: [
        "How did v1 Launch ship in 8 weeks?",
        "How did Unified Queue cut six tools to one?",
        "Is Oscar open to full-time or advisory work?",
      ],
    };
  }

  if (
    query.includes("experience") ||
    query.includes("background") ||
    query.includes("career") ||
    query.includes("years") ||
    query.includes("about") ||
    query.includes("timeline")
  ) {
    return {
      answer:
        "Oscar brings 10 years of shipping across product direction, hands-on design, systems architecture, and working frontend code—from 0→1 launches in 8 weeks to unifying multi-squad platforms and designing AI-native workflows.",
      citation: "Fieldbook 09 · Career Timeline (2016–2026)",
      followUps: [
        "What are Oscar’s core capabilities?",
        "How did Unified Queue cut six tools to one?",
        "Is Oscar open to full-time or advisory work?",
      ],
    };
  }

  return {
    answer:
      "Fieldbook 09 documents 10 years of Oscar Medina’s shipped work—including Unified Queue (6 tools → 1), AI Guide (3× repeat use), and v1 Launch (sketch to live in 8 weeks)—all anchored in a living Record of Truth. Try asking about a specific project, his AI philosophy, or full-time & advisory availability.",
    citation: "Fieldbook 09 · Record of Truth",
    followUps: [
      "How did Unified Queue cut six tools to one?",
      "What is Oscar’s philosophy on AI?",
      "Is Oscar open to full-time or advisory work?",
    ],
  };
}
