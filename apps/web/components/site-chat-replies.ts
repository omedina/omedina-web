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
  "Hi — I’m Oscar’s living Record of Truth. Every project he builds ties back here. Ask me for deeper project stories, grab his resume, or paste a job description to see if he’s a fit.";

export const DEFAULT_CHAT_PROMPTS: ChatPrompt[] = [
  {
    label: "Check JD fit",
    question: "Can I paste a job description to see if Oscar is a good fit?",
  },
  {
    label: "Get resume",
    question: "Can you share Oscar’s resume?",
  },
  {
    label: "Deep dive a project",
    question: "Tell me a deeper story behind one of Oscar’s projects.",
  },
  {
    label: "Advisory sprints",
    question: "How does Oscar work with advisory clients?",
  },
];

export function getMockReply(rawInput: string): string {
  const input = rawInput.trim().toLowerCase();

  if (
    input.length > 140 ||
    /\b(job description|jd|fit|requirements|qualifications|responsibilities|paste)\b/.test(
      input,
    )
  ) {
    return "Drop any job link or description right here. In the live version, I compare the role against Oscar’s full Record of Truth—highlighting exact project matches, leadership scope, and any honest gaps in seconds.";
  }

  if (/\b(resume|cv|pdf|download)\b/.test(input)) {
    return "Sample summary from Oscar’s Record of Truth: 10+ years leading product direction, hands-on prototyping, and practical AI systems (0-to-1 launches & multi-team redesigns). In the live build, I’ll hand you his tailored PDF resume directly here.";
  }

  if (
    /\b(role|roles|full[- ]?time|hiring|recruiter|job|position|career|background)\b/.test(
      input,
    )
  ) {
    return "Oscar is looking for a full-time senior or lead role on a small, high-trust team where he can set direction and still build hands-on. Paste the JD here or ask for his resume anytime.";
  }

  if (
    /\b(consult|consulting|advis|client|freelance|contract|engagement|workshop|sprint|rate|pricing)\b/.test(
      input,
    )
  ) {
    return "For founders and small teams, Oscar takes on short sprints or ongoing advisory around 0-to-1 builds, workflow redesigns, and practical AI systems.";
  }

  if (
    /\b(contact|reach|email|talk|meet|call|schedule|available|availability|hello|hi|hey|chat)\b/.test(
      input,
    )
  ) {
    return "You can email Oscar directly from the closing band, or stay right here—I’m built on his living Record of Truth and can answer detailed questions about his work first.";
  }

  if (
    /\b(work|approach|style|philosophy|process|story|stories|project|projects|experience|example|principles|deep)\b/.test(
      input,
    )
  ) {
    return "Oscar keeps one living Record of Truth at the center of everything he builds—so AI handles the upkeep and every project compounds. Tap any project in the orbit diagram or ask me about Unified Queue, AI Guide, or v1 Launch.";
  }

  return "Good question. This is a mock preview of Oscar’s Record of Truth guide—once live, I’ll pull deep details from his real wiki, share his resume, and evaluate job descriptions directly.";
}
