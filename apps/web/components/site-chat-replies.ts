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
  "Hi. Ask me about Oscar’s work, full-time roles, or advisory. (Mock preview for now.)";

export const DEFAULT_CHAT_PROMPTS: ChatPrompt[] = [
  {
    label: "Full-time roles",
    question: "What kind of full-time role is Oscar looking for?",
  },
  {
    label: "Advisory",
    question: "How does Oscar work with consulting clients?",
  },
  {
    label: "How he works",
    question: "What’s Oscar’s approach to building products?",
  },
  {
    label: "Contact",
    question: "How do I reach Oscar?",
  },
];

export function getMockReply(rawInput: string): string {
  const input = rawInput.trim().toLowerCase();

  if (
    /\b(role|roles|full[- ]?time|hiring|recruiter|job|position|resume|cv|career|background)\b/.test(
      input,
    )
  ) {
    return "Oscar is looking for a full-time senior or lead role with a team that cares about good work and ships cleanly. Ask and he’ll send over his resume and walk through real projects.";
  }

  if (
    /\b(consult|consulting|advis|client|freelance|contract|engagement|workshop|sprint|rate|pricing)\b/.test(
      input,
    )
  ) {
    return "For founders and small teams, Oscar takes on short sprints or ongoing advisory around product direction, workflow cleanup, and practical AI tooling.";
  }

  if (
    /\b(contact|reach|email|talk|meet|call|schedule|available|availability|hello|hi|hey|chat)\b/.test(
      input,
    )
  ) {
    return "Best way is a short email from the contact section at the bottom of the page.";
  }

  if (
    /\b(work|approach|style|philosophy|process|story|stories|project|projects|experience|example|principles)\b/.test(
      input,
    )
  ) {
    return "Oscar keeps things simple: cut what doesn’t matter, build a working version early, and finish cleanly without drama.";
  }

  return "Good question. This is a mock preview while we build out the site. Once live, I’ll pull from Oscar’s real projects. For now, take a look around or send him a quick email.";
}
