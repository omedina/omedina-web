"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  COASTAL_CAPABILITIES,
  COASTAL_PROJECTS,
  COASTAL_QUICK_PROMPTS,
  COASTAL_QUOTES,
  COASTAL_TIMELINE,
  getCoastalProjectBySlug,
  resolveCoastalReply,
  type CoastalProject,
} from "./data";
import styles from "./coastal-calm.module.css";

interface CoastalCalmExperienceProps {
  fontClassName: string;
}

interface ChatMessage {
  readonly id: string;
  readonly role: "assistant" | "user";
  readonly text: string;
  readonly projectSlug?: string;
  readonly sectionId?: string;
  readonly actionLabel?: string;
}

const INITIAL_MESSAGES: readonly ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    text: "Welcome. I’m Oscar’s Record of Truth—ask about any of the 8 projects, how he structures AI workflows, his background, or paste a job description to check fit.",
  },
];

export function CoastalCalmExperience({
  fontClassName,
}: CoastalCalmExperienceProps) {
  const [selectedProject, setSelectedProject] =
    useState<CoastalProject | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chatSheetOpen, setChatSheetOpen] = useState(false);
  const [launcherHidden, setLauncherHidden] = useState(false);

  const [messages, setMessages] = useState<readonly ChatMessage[]>(
    INITIAL_MESSAGES,
  );
  const [sheetInput, setSheetInput] = useState("");
  const [contactInput, setContactInput] = useState("");

  const sheetInputRef = useRef<HTMLInputElement | null>(null);
  const sheetThreadRef = useRef<HTMLDivElement | null>(null);
  const contactThreadRef = useRef<HTMLDivElement | null>(null);
  const messageCounterRef = useRef(1);

  const nextId = (prefix: string) => {
    messageCounterRef.current += 1;
    return `${prefix}-${messageCounterRef.current}`;
  };

  const sendQuestion = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const reply = resolveCoastalReply(trimmed);
    const userMessage: ChatMessage = {
      id: nextId("u"),
      role: "user",
      text: trimmed,
    };
    const assistantMessage: ChatMessage = {
      id: nextId("a"),
      role: "assistant",
      text: reply.text,
      ...(reply.projectSlug !== undefined
        ? { projectSlug: reply.projectSlug }
        : {}),
      ...(reply.sectionId !== undefined ? { sectionId: reply.sectionId } : {}),
      ...(reply.actionLabel !== undefined
        ? { actionLabel: reply.actionLabel }
        : {}),
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
  }, []);

  const openChatWithPrompt = useCallback(
    (prompt?: string) => {
      setSelectedProject(null);
      setDrawerOpen(false);
      setLauncherHidden(false);
      setChatSheetOpen(true);
      if (prompt) {
        sendQuestion(prompt);
      }
    },
    [sendQuestion],
  );

  const handleSheetSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!sheetInput.trim()) return;
    sendQuestion(sheetInput);
    setSheetInput("");
  };

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contactInput.trim()) return;
    sendQuestion(contactInput);
    setContactInput("");
  };

  const handleMessageAction = (message: ChatMessage) => {
    if (message.projectSlug) {
      const found = getCoastalProjectBySlug(message.projectSlug);
      if (found) {
        setChatSheetOpen(false);
        setSelectedProject(found);
      }
      return;
    }

    if (message.sectionId) {
      setChatSheetOpen(false);
      const target = document.getElementById(message.sectionId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  useEffect(() => {
    if (chatSheetOpen) {
      const timer = window.setTimeout(() => {
        sheetInputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [chatSheetOpen]);

  useEffect(() => {
    if (sheetThreadRef.current) {
      sheetThreadRef.current.scrollTop = sheetThreadRef.current.scrollHeight;
    }
    if (contactThreadRef.current) {
      contactThreadRef.current.scrollTop =
        contactThreadRef.current.scrollHeight;
    }
  }, [messages, chatSheetOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (selectedProject) {
        setSelectedProject(null);
      } else if (chatSheetOpen) {
        setChatSheetOpen(false);
      } else if (drawerOpen) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject, chatSheetOpen, drawerOpen]);

  return (
    <div className={`${styles.root} ${fontClassName}`}>
      {/* Subtle airy top bar */}
      <header className={styles.topBar}>
        <div className={styles.topBarInner}>
          <Link href="/labs" className={styles.backLink}>
            <span aria-hidden="true">←</span>
            <span>All Labs</span>
          </Link>

          <span className={styles.labTag}>05 · Coastal Calm</span>

          <button
            type="button"
            className={styles.projectsTrigger}
            onClick={() => setDrawerOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
          >
            <span>Projects</span>
            <span className={styles.projectsCount}>
              {COASTAL_PROJECTS.length}
            </span>
          </button>
        </div>
      </header>

      <main className={styles.main}>
        {/* HERO — Faithfully matching Oscar's approved BEFORE design */}
        <section className={styles.hero} aria-labelledby="coastal-hero-title">
          <div className={styles.heroMediaWrap}>
            <Image
              src="/images/coastal-portrait.jpg"
              alt="Oscar Medina standing beside a sunlit coastal window overlooking the ocean"
              fill
              priority
              sizes="100vw"
              className={styles.heroImage}
            />
            <div className={styles.heroTopVeil} aria-hidden="true" />
            <div className={styles.heroMistFade} aria-hidden="true" />

            <div className={styles.heroHeadlineWrap}>
              <h1 id="coastal-hero-title" className={styles.heroHeadline}>
                Clear direction,
                <br />
                unhurried craft.
              </h1>
            </div>
          </div>

          {/* Directly below the mist fade: floating frosted sea-glass cards + Ask Record of Truth bar */}
          <div className={styles.heroDock}>
            <div className={styles.cardRailHeader}>
              <span className={styles.cardRailHint}>Selected work</span>
              <button
                type="button"
                className={styles.allProjectsLink}
                onClick={() => setDrawerOpen(true)}
              >
                All 8 <span aria-hidden="true">→</span>
              </button>
            </div>

            <div
              className={styles.glassCardRail}
              role="region"
              aria-label="Featured projects"
            >
              {COASTAL_PROJECTS.map((project, idx) => (
                <button
                  key={project.slug}
                  type="button"
                  className={`${styles.glassCard} ${
                    idx === 0 ? styles.glassCardPrimary : styles.glassCardCompact
                  }`}
                  onClick={() => setSelectedProject(project)}
                >
                  <span className={styles.glassCardMeta}>
                    {project.index} · {project.category}
                  </span>
                  <span className={styles.glassCardLabel}>
                    {project.shortLabel}
                  </span>
                </button>
              ))}
            </div>

            {/* Translucent frosted sea-glass "Ask Record of Truth" bar with glowing cerulean beacon */}
            <button
              type="button"
              className={styles.askBar}
              onClick={() => openChatWithPrompt()}
              aria-label="Ask Record of Truth"
            >
              <span className={styles.askBarText}>Ask Record of Truth</span>
              <span className={styles.ceruleanBeacon} aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* HORIZON PAUSE 01 — David Epstein (Range) */}
        <section
          className={styles.horizonPause}
          aria-label="Quote by David Epstein"
        >
          <div className={styles.horizonRule} aria-hidden="true" />
          <blockquote className={styles.horizonQuote}>
            <p className={styles.horizonQuoteText}>{COASTAL_QUOTES[0].text}</p>
            <footer className={styles.horizonQuoteCite}>
              {COASTAL_QUOTES[0].author}
              {COASTAL_QUOTES[0].source ? (
                <cite className={styles.horizonQuoteSource}>
                  , {COASTAL_QUOTES[0].source}
                </cite>
              ) : null}
            </footer>
          </blockquote>
          <div className={styles.horizonRule} aria-hidden="true" />
        </section>

        {/* CAPABILITIES + AI ABSTRACTION THESIS */}
        <section
          id="capabilities"
          className={styles.section}
          aria-labelledby="capabilities-heading"
        >
          <div className={styles.sectionInner}>
            <p className={styles.eyebrow}>How I work</p>
            <h2 id="capabilities-heading" className={styles.thesisHeading}>
              The history of computing has been one of abstraction. AI is the
              next level.
            </h2>
            <p className={styles.sectionLead}>
              Clean structure gives AI clear context. That frees up time for
              taste, framing, and shipping work that actually holds up.
            </p>

            <div className={styles.capabilityGrid}>
              {COASTAL_CAPABILITIES.map((cap) => (
                <button
                  key={cap.id}
                  type="button"
                  className={styles.capabilityCard}
                  onClick={() => openChatWithPrompt(cap.prompt)}
                >
                  <span className={styles.capabilityIndex}>{cap.index}</span>
                  <h3 className={styles.capabilityTitle}>{cap.title}</h3>
                  <p className={styles.capabilitySummary}>{cap.summary}</p>
                  <span className={styles.capabilityAsk}>
                    Ask Record of Truth <span aria-hidden="true">→</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* HORIZON PAUSE 02 — Teddy Schoenfeld */}
        <section
          className={styles.horizonPause}
          aria-label="Quote by Teddy Schoenfeld"
        >
          <div className={styles.horizonRule} aria-hidden="true" />
          <blockquote className={styles.horizonQuote}>
            <p className={styles.horizonQuoteText}>{COASTAL_QUOTES[1].text}</p>
            <footer className={styles.horizonQuoteCite}>
              {COASTAL_QUOTES[1].author}
            </footer>
          </blockquote>
          <div className={styles.horizonRule} aria-hidden="true" />
        </section>

        {/* ABOUT + CAREER TIMELINE */}
        <section
          id="about"
          className={styles.section}
          aria-labelledby="about-heading"
        >
          <div className={styles.sectionInner}>
            <p className={styles.eyebrow}>About</p>
            <h2 id="about-heading" className={styles.sectionTitle}>
              Oscar Medina
            </h2>

            <div className={styles.aboutGrid}>
              <div className={styles.aboutProse}>
                <p>
                  I’ve spent 10+ years working in the space between product
                  direction, design, and engineering—taking tangled workflows
                  and early concepts and turning them into calm, working
                  software.
                </p>
                <p>
                  Behind every project sits a single living Record of Truth:
                  structured context that keeps teams aligned and lets AI handle
                  synthesis, upkeep, and prep without drifting from reality.
                </p>
                <p className={styles.aboutClosingLine}>
                  I use AI heavily, and I never blame it when something misses.
                  Stand by your work—humans stay responsible.
                </p>
              </div>

              <ol className={styles.timelineList}>
                {COASTAL_TIMELINE.map((entry) => (
                  <li key={entry.period} className={styles.timelineCard}>
                    <span className={styles.timelinePeriod}>
                      {entry.period}
                    </span>
                    <h3 className={styles.timelineRole}>{entry.role}</h3>
                    <p className={styles.timelineDetail}>{entry.detail}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* HORIZON PAUSE 03 — Sam Altman */}
        <section
          className={styles.horizonPause}
          aria-label="Quote by Sam Altman"
        >
          <div className={styles.horizonRule} aria-hidden="true" />
          <blockquote className={styles.horizonQuote}>
            <p className={styles.horizonQuoteText}>{COASTAL_QUOTES[2].text}</p>
            <footer className={styles.horizonQuoteCite}>
              {COASTAL_QUOTES[2].author}
            </footer>
          </blockquote>
          <div className={styles.horizonRule} aria-hidden="true" />
        </section>

        {/* FULL-TIME & ADVISORY */}
        <section
          id="looking-for"
          className={styles.section}
          aria-labelledby="looking-for-heading"
        >
          <div className={styles.sectionInner}>
            <p className={styles.eyebrow}>Working together</p>
            <h2 id="looking-for-heading" className={styles.sectionTitle}>
              Full-time &amp; Advisory
            </h2>

            <div className={styles.engagementGrid}>
              <article className={styles.engagementCard}>
                <span className={styles.engagementBadge}>Full-time</span>
                <h3 className={styles.engagementTitle}>
                  Senior / Lead / Principal roles
                </h3>
                <p className={styles.engagementBody}>
                  Small, high-trust teams where clear product direction,
                  hands-on prototyping, and practical AI systems directly move
                  the needle. US-based, remote or hybrid.
                </p>
                <ul className={styles.engagementList}>
                  <li>0-to-1 products &amp; messy workflow simplification</li>
                  <li>Direct partnership with founders &amp; engineering</li>
                  <li>High agency over layers of process</li>
                </ul>
              </article>

              <article className={styles.engagementCard}>
                <span className={styles.engagementBadge}>Advisory</span>
                <h3 className={styles.engagementTitle}>
                  Focused sprints &amp; AI setup
                </h3>
                <p className={styles.engagementBody}>
                  Short, outcome-oriented engagements to unblock a roadmap,
                  prototype a core loop, or set up a team’s Record of Truth AI
                  workflow.
                </p>
                <ul className={styles.engagementList}>
                  <li>Two-week roadmap &amp; scope resets</li>
                  <li>Clickable prototypes for customer validation</li>
                  <li>Practical internal AI review workflows</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* SUCCINCT #CONTACT WITH EMBEDDED RECORD OF TRUTH CHAT */}
        <section
          id="contact"
          className={styles.contactSection}
          aria-labelledby="contact-heading"
        >
          <div className={styles.sectionInner}>
            <div className={styles.contactHeader}>
              <div>
                <p className={styles.eyebrow}>Contact</p>
                <h2 id="contact-heading" className={styles.sectionTitle}>
                  Ask the Record of Truth, or say hello directly.
                </h2>
              </div>
              <a
                href="mailto:hello@example.com?subject=Hello%20Oscar"
                className={styles.emailButton}
              >
                Email Oscar <span aria-hidden="true">→</span>
              </a>
            </div>

            <div className={styles.embeddedChat}>
              <div className={styles.embeddedChatHeader}>
                <span className={styles.embeddedChatTitle}>
                  <span
                    className={styles.ceruleanBeaconSmall}
                    aria-hidden="true"
                  />
                  Record of Truth
                </span>
                <span className={styles.embeddedChatSubtitle}>
                  Projects · AI workflow · JD fit
                </span>
              </div>

              <div
                ref={contactThreadRef}
                className={styles.embeddedThread}
                aria-live="polite"
              >
                {messages.map((message) => (
                  <div
                    key={`contact-${message.id}`}
                    className={
                      message.role === "user"
                        ? styles.bubbleUser
                        : styles.bubbleAssistant
                    }
                  >
                    <p className={styles.bubbleText}>{message.text}</p>
                    {message.actionLabel ? (
                      <button
                        type="button"
                        className={styles.bubbleAction}
                        onClick={() => handleMessageAction(message)}
                      >
                        {message.actionLabel} <span aria-hidden="true">→</span>
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>

              <div className={styles.promptChips}>
                {COASTAL_QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className={styles.promptChip}
                    onClick={() => sendQuestion(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                className={styles.chatForm}
                onSubmit={handleContactSubmit}
              >
                <label htmlFor="contact-rot-input" className={styles.srOnly}>
                  Ask Record of Truth
                </label>
                <input
                  id="contact-rot-input"
                  type="text"
                  value={contactInput}
                  onChange={(event) => setContactInput(event.target.value)}
                  placeholder="Ask about a project, resume, or paste a job description…"
                  className={styles.chatInput}
                />
                <button type="submit" className={styles.chatSend}>
                  Ask
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER COLOPHON */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.colophon}>
            © 2026 Oscar Medina · Built with AI. Stood behind by a human.
          </p>
          {launcherHidden ? (
            <button
              type="button"
              className={styles.restoreGuideButton}
              onClick={() => setLauncherHidden(false)}
            >
              Show guide
            </button>
          ) : null}
        </div>
      </footer>

      {/* HIDEABLE FLOATING CHAT LAUNCHER */}
      {!launcherHidden && !chatSheetOpen ? (
        <div className={styles.floatingLauncherWrap}>
          <button
            type="button"
            className={styles.floatingLauncher}
            onClick={() => openChatWithPrompt()}
          >
            <span className={styles.ceruleanBeaconSmall} aria-hidden="true" />
            <span>Ask Record of Truth</span>
          </button>
          <button
            type="button"
            className={styles.floatingLauncherHide}
            onClick={() => setLauncherHidden(true)}
            aria-label="Hide Record of Truth guide"
            title="Hide guide"
          >
            ×
          </button>
        </div>
      ) : null}

      {/* SLIDE-OUT PROJECTS DRAWER (ALL 8 PROJECTS) */}
      {drawerOpen ? (
        <div
          className={styles.overlayBackdrop}
          onClick={() => setDrawerOpen(false)}
          role="presentation"
        >
          <aside
            className={styles.projectsDrawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="projects-drawer-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.drawerHeader}>
              <div>
                <p className={styles.eyebrow}>Record of Truth</p>
                <h2 id="projects-drawer-title" className={styles.drawerTitle}>
                  All 8 Projects
                </h2>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setDrawerOpen(false)}
                aria-label="Close projects drawer"
              >
                ×
              </button>
            </div>

            <div className={styles.drawerList}>
              {COASTAL_PROJECTS.map((project) => (
                <button
                  key={project.slug}
                  type="button"
                  className={styles.drawerItem}
                  onClick={() => {
                    setDrawerOpen(false);
                    setSelectedProject(project);
                  }}
                >
                  <div className={styles.drawerItemTop}>
                    <span className={styles.drawerItemIndex}>
                      {project.index} · {project.category}
                    </span>
                    <span className={styles.drawerItemYear}>
                      {project.year}
                    </span>
                  </div>
                  <span className={styles.drawerItemLabel}>
                    {project.shortLabel}
                  </span>
                  <span className={styles.drawerItemSummary}>
                    {project.summary}
                  </span>
                </button>
              ))}
            </div>
          </aside>
        </div>
      ) : null}

      {/* SERENE COASTAL PROJECT DETAIL MODAL */}
      {selectedProject ? (
        <div
          className={styles.overlayBackdrop}
          onClick={() => setSelectedProject(null)}
          role="presentation"
        >
          <div
            className={styles.projectModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.modalMeta}>
                  {selectedProject.index} · {selectedProject.category} ·{" "}
                  {selectedProject.year}
                </p>
                <h2 id="project-modal-title" className={styles.modalTitle}>
                  {selectedProject.shortLabel}
                </h2>
                <p className={styles.modalSubtitle}>
                  {selectedProject.title} — {selectedProject.role}
                </p>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
              >
                ×
              </button>
            </div>

            <div className={styles.modalBody}>
              <p className={styles.modalSummary}>{selectedProject.summary}</p>

              <div className={styles.modalComparison}>
                <div className={styles.modalBlock}>
                  <span className={styles.modalBlockLabel}>Before</span>
                  <p>{selectedProject.before}</p>
                </div>
                <div className={styles.modalBlock}>
                  <span className={styles.modalBlockLabel}>After</span>
                  <p>{selectedProject.after}</p>
                </div>
              </div>

              <div className={styles.modalOutcome}>
                <span className={styles.modalBlockLabel}>Outcome</span>
                <p>{selectedProject.outcome}</p>
              </div>

              <div className={styles.modalLoop}>
                <span className={styles.modalBlockLabel}>
                  Record of Truth Loop
                </span>
                <p>
                  <strong>Context in:</strong>{" "}
                  {selectedProject.recordLoop.contextIn}
                </p>
                <p>
                  <strong>Learnings back:</strong>{" "}
                  {selectedProject.recordLoop.learningsBack}
                </p>
              </div>
            </div>

            <div className={styles.modalActions}>
              <Link
                href={`/labs/01-warm-editorial/projects/${selectedProject.slug}`}
                className={styles.modalPrimaryAction}
              >
                Full case study <span aria-hidden="true">→</span>
              </Link>
              <button
                type="button"
                className={styles.modalSecondaryAction}
                onClick={() => openChatWithPrompt(selectedProject.aiPrompt)}
              >
                <span
                  className={styles.ceruleanBeaconSmall}
                  aria-hidden="true"
                />
                <span>Ask AI</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* LIVE RECORD OF TRUTH CHAT SHEET */}
      {chatSheetOpen ? (
        <div
          className={styles.overlayBackdrop}
          onClick={() => setChatSheetOpen(false)}
          role="presentation"
        >
          <div
            className={styles.chatSheet}
            role="dialog"
            aria-modal="true"
            aria-labelledby="chat-sheet-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.chatSheetHeader}>
              <div className={styles.chatSheetTitleWrap}>
                <span className={styles.ceruleanBeacon} aria-hidden="true" />
                <div>
                  <h2 id="chat-sheet-title" className={styles.chatSheetTitle}>
                    Ask Record of Truth
                  </h2>
                  <p className={styles.chatSheetSub}>
                    Grounded in Oscar’s 8 projects &amp; work history
                  </p>
                </div>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setChatSheetOpen(false)}
                aria-label="Close Record of Truth chat"
              >
                ×
              </button>
            </div>

            <div
              ref={sheetThreadRef}
              className={styles.sheetThread}
              aria-live="polite"
            >
              {messages.map((message) => (
                <div
                  key={`sheet-${message.id}`}
                  className={
                    message.role === "user"
                      ? styles.bubbleUser
                      : styles.bubbleAssistant
                  }
                >
                  <p className={styles.bubbleText}>{message.text}</p>
                  {message.actionLabel ? (
                    <button
                      type="button"
                      className={styles.bubbleAction}
                      onClick={() => handleMessageAction(message)}
                    >
                      {message.actionLabel} <span aria-hidden="true">→</span>
                    </button>
                  ) : null}
                </div>
              ))}
            </div>

            <div className={styles.promptChips}>
              {COASTAL_QUICK_PROMPTS.map((prompt) => (
                <button
                  key={`sheet-${prompt}`}
                  type="button"
                  className={styles.promptChip}
                  onClick={() => sendQuestion(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form className={styles.chatForm} onSubmit={handleSheetSubmit}>
              <label htmlFor="sheet-rot-input" className={styles.srOnly}>
                Ask Record of Truth
              </label>
              <input
                ref={sheetInputRef}
                id="sheet-rot-input"
                type="text"
                value={sheetInput}
                onChange={(event) => setSheetInput(event.target.value)}
                placeholder="Ask about a project, AI workflow, or paste a JD…"
                className={styles.chatInput}
              />
              <button type="submit" className={styles.chatSend}>
                Ask
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
