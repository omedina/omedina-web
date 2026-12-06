export interface ChatAction {
  label: string;
  projectId?: string;
  sectionId?: string;
}

export interface ChatMessage {
  id: string;
  role: "guide" | "visitor";
  text: string;
  action?: ChatAction;
}

export interface ChatPrompt {
  label: string;
  question: string;
}

export const INITIAL_GREETING =
  "Hello — I’m a preview guide for Oscar’s site. Ask me about full-time roles, consulting engagements, or how he works with teams.";

export const DEFAULT_CHAT_PROMPTS: ChatPrompt[] = [
  {
    label: "Full-time roles",
    question: "What kind of full-time roles is Oscar exploring?",
  },
  {
    label: "Consulting & advisory",
    question: "How does Oscar work with consulting or advisory clients?",
  },
  {
    label: "How Oscar works",
    question: "What is Oscar’s approach to product and leadership work?",
  },
  {
    label: "Get in touch",
    question: "What’s the best way to reach Oscar directly?",
  },
];

export function getMockReply(rawInput: string): string {
  const input = rawInput.trim().toLowerCase();

  if (
    /\b(role|roles|full[- ]?time|hiring|recruiter|job|position|resume|cv|career|background)\b/.test(
      input,
    )
  ) {
    return "Oscar is exploring full-time leadership and hands-on product roles with mission-driven teams that care about clarity, craft, and steady follow-through. If you’re hiring, he’s happy to share his full resume and walk through relevant work directly.";
  }

  if (
    /\b(consult|consulting|advis|client|freelance|contract|engagement|workshop|sprint|rate|pricing)\b/.test(
      input,
    )
  ) {
    return "For founders and growing teams, Oscar takes on select consulting and advisory engagements—from focused clarity sprints and workflow simplification to ongoing product direction. Scope is flexible based on what your team actually needs.";
  }

  if (
    /\b(contact|reach|email|talk|meet|call|schedule|available|availability|hello|hi|hey|chat)\b/.test(
      input,
    )
  ) {
    return "The simplest way to start a real conversation is a short note via the contact section at the bottom of the page. Oscar reads and replies to every message personally.";
  }

  if (
    /\b(work|approach|style|philosophy|process|story|stories|project|projects|experience|example|principles)\b/.test(
      input,
    )
  ) {
    return "Oscar starts by slowing down enough to understand the people on the other side of the work. He prefers plain language over jargon, cuts away unnecessary friction, and stays close to execution until the result works smoothly in the real world.";
  }

  return "Thanks for asking. This is a mock preview of Oscar’s guide while we refine the site’s look and feel—in the live version I’ll answer with details from his real stories and background. For now, feel free to explore the sections on the page or send him a note directly.";
}
