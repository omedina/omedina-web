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
  getLetterProjectBySlug,
  LETTER_CAPABILITIES,
  LETTER_CAREER_NOTES,
  LETTER_EPIGRAPHS,
  LETTER_PROJECTS,
  LETTER_SUGGESTIONS,
  resolveLetterReply,
  type LetterCapabilityId,
  type LetterChatAction,
  type LetterProject,
} from "./data";
import styles from "./personal-letter.module.css";

interface PersonalLetterExperienceProps {
  fontClassName: string;
}

interface ChatMessage {
  readonly id: number;
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly action?: LetterChatAction;
}

export function PersonalLetterExperience({
  fontClassName,
}: PersonalLetterExperienceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [drawerDraft, setDrawerDraft] = useState("");
  const [selectedCapability, setSelectedCapability] =
    useState<LetterCapabilityId | null>(null);
  const [activeProject, setActiveProject] = useState<LetterProject | null>(
    null,
  );
  const [isMainCardVisible, setIsMainCardVisible] = useState(true);
  const [isLauncherDismissed, setIsLauncherDismissed] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const mainCardRef = useRef<HTMLElement | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const drawerThreadEndRef = useRef<HTMLDivElement | null>(null);
  const nextIdRef = useRef(1);

  // Auto-hide floating chat launcher while the centerpiece Record of Truth card is visible
  useEffect(() => {
    const target = mainCardRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          setIsMainCardVisible(entry.isIntersecting);
          if (entry.isIntersecting) {
            setIsDrawerOpen(false);
          }
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  // Scroll message threads gently when new messages arrive
  useEffect(() => {
    if (messages.length === 0) return;
    threadEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
    if (isDrawerOpen) {
      drawerThreadEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [messages, isDrawerOpen]);

  // Escape closes active modal or floating drawer
  useEffect(() => {
    if (!activeProject && !isDrawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (activeProject) {
          setActiveProject(null);
        } else if (isDrawerOpen) {
          setIsDrawerOpen(false);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeProject, isDrawerOpen]);

  const sendMessage = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const reply = resolveLetterReply(trimmed);
    const userId = nextIdRef.current++;
    const botId = nextIdRef.current++;

    setMessages((prev) => [
      ...prev,
      { id: userId, role: "user", text: trimmed },
      {
        id: botId,
        role: "assistant",
        text: reply.text,
        ...(reply.action ? { action: reply.action } : {}),
      },
    ]);
  }, []);

  const handleMainSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    sendMessage(draft);
    setDraft("");
  };

  const handleDrawerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!drawerDraft.trim()) return;
    sendMessage(drawerDraft);
    setDrawerDraft("");
  };

  const handleChatAction = useCallback((action: LetterChatAction) => {
    if (action.projectSlug) {
      const found = getLetterProjectBySlug(action.projectSlug);
      if (found) {
        setIsDrawerOpen(false);
        setActiveProject(found);
      }
      return;
    }
    if (action.sectionId) {
      setIsDrawerOpen(false);
      document
        .getElementById(action.sectionId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleAskAboutProject = useCallback(
    (project: LetterProject) => {
      setActiveProject(null);
      sendMessage(`Tell me about ${project.shortLabel}.`);
      mainCardRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    },
    [sendMessage],
  );

  const visibleProjects = selectedCapability
    ? LETTER_PROJECTS.filter((project) =>
        project.capabilities.includes(selectedCapability),
      )
    : LETTER_PROJECTS;

  const epsteinQuote = LETTER_EPIGRAPHS[0];
  const schoenfeldQuote = LETTER_EPIGRAPHS[1];
  const altmanQuote = LETTER_EPIGRAPHS[2];

  const showFloatingLauncher = !isMainCardVisible && !isLauncherDismissed;

  return (
    <div className={`${styles.page} ${fontClassName}`}>
      <div className={styles.column}>
        {/* Top Header matching BEFORE */}
        <header className={styles.header}>
          <div className={styles.identity}>
            <div className={styles.avatarRing}>
              <Image
                src="/images/placeholder-portrait.jpg"
                alt="Portrait of Oscar Medina"
                width={44}
                height={44}
                priority
                className={styles.avatarImage}
              />
            </div>
            <div className={styles.identityText}>
              <span className={styles.name}>Oscar Medina</span>
              <span className={styles.dotSep} aria-hidden="true">
                &middot;
              </span>
              <span className={styles.location}>San Francisco</span>
            </div>
          </div>

          <div className={styles.headerMeta}>
            <span className={styles.status}>
              <span className={styles.statusDot} aria-hidden="true" />
              Available
            </span>
            <Link href="/labs" className={styles.backLink}>
              &larr; All Labs
            </Link>
          </div>
        </header>

        <main>
          {/* Intimate Letter Hero matching BEFORE */}
          <section className={styles.hero} aria-label="Introduction">
            <h1 className={styles.heroGreeting}>Hi, I’m Oscar.</h1>
            <p className={styles.heroParagraph}>
              I pair product direction with structured AI systems. Everything
              runs on one living Record of Truth.
            </p>
            <p className={styles.heroClosing}>Stand by your work.</p>
          </section>

          {/* Centerpiece: Frosted-Linen Record of Truth Card with Cobalt Ambient Glow */}
          <section
            ref={mainCardRef}
            className={styles.truthCard}
            aria-label="Record of Truth interactive assistant"
          >
            <div className={styles.truthHeader}>
              <h2 className={styles.truthTitle}>Record of Truth</h2>
              {messages.length > 0 && (
                <button
                  type="button"
                  className={styles.clearButton}
                  onClick={() => setMessages([])}
                >
                  Clear
                </button>
              )}
            </div>

            <div
              className={styles.pillGrid}
              role="group"
              aria-label="Quick prompts"
            >
              {LETTER_SUGGESTIONS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className={styles.pill}
                  onClick={() => sendMessage(item.prompt)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {messages.length > 0 && (
              <div
                className={styles.thread}
                aria-live="polite"
                aria-label="Conversation"
              >
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={
                      message.role === "user"
                        ? styles.bubbleUser
                        : styles.bubbleAssistant
                    }
                  >
                    <p className={styles.bubbleText}>{message.text}</p>
                    {message.action && (
                      <button
                        type="button"
                        className={styles.actionChip}
                        onClick={() => handleChatAction(message.action!)}
                      >
                        {message.action.label} &rarr;
                      </button>
                    )}
                  </div>
                ))}
                <div ref={threadEndRef} />
              </div>
            )}

            <form className={styles.inputForm} onSubmit={handleMainSubmit}>
              <input
                type="text"
                className={styles.inputField}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Chat input..."
                aria-label="Ask Oscar’s Record of Truth"
              />
              <button
                type="submit"
                className={styles.sendButton}
                aria-label="Send message"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              </button>
            </form>
          </section>

          {/* Epigraph 1: David Epstein, Range */}
          {epsteinQuote && (
            <figure className={styles.epigraph}>
              <blockquote className={styles.epigraphQuote}>
                “{epsteinQuote.quote}”
              </blockquote>
              <figcaption className={styles.epigraphCite}>
                &mdash; {epsteinQuote.author}
                {epsteinQuote.work ? (
                  <>
                    , <em>{epsteinQuote.work}</em>
                  </>
                ) : null}
              </figcaption>
            </figure>
          )}

          {/* Abstraction Thesis & Interactive Project Ledger */}
          <section id="ledger" className={styles.section}>
            <p className={styles.kicker}>01 &middot; Selected Work</p>
            <h2 className={styles.thesisHeading}>
              The history of computing has been one of abstraction.{" "}
              <span className={styles.thesisItalic}>AI is the next level.</span>
            </h2>
            <p className={styles.sectionLead}>
              Every project below pulls context from the same living Record of
              Truth—and feeds learnings back when it ships. Select any entry to
              read the notes.
            </p>

            <div
              className={styles.filterRow}
              role="group"
              aria-label="Filter projects by capability"
            >
              <button
                type="button"
                aria-pressed={selectedCapability === null}
                className={`${styles.filterPill} ${
                  selectedCapability === null ? styles.filterPillActive : ""
                }`}
                onClick={() => setSelectedCapability(null)}
              >
                All ({LETTER_PROJECTS.length})
              </button>
              {LETTER_CAPABILITIES.map((cap) => {
                const isActive = selectedCapability === cap.id;
                return (
                  <button
                    key={cap.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`${styles.filterPill} ${
                      isActive ? styles.filterPillActive : ""
                    }`}
                    onClick={() =>
                      setSelectedCapability(isActive ? null : cap.id)
                    }
                  >
                    {cap.title}
                  </button>
                );
              })}
            </div>

            <ol className={styles.ledgerList}>
              {visibleProjects.map((project) => (
                <li key={project.slug} className={styles.ledgerItem}>
                  <button
                    type="button"
                    className={styles.ledgerButton}
                    onClick={() => setActiveProject(project)}
                  >
                    <div className={styles.ledgerTop}>
                      <div className={styles.ledgerTitleGroup}>
                        <span className={styles.ledgerIndex}>
                          {project.index}
                        </span>
                        <span className={styles.ledgerShort}>
                          {project.shortLabel}
                        </span>
                        <span className={styles.ledgerMetaSep} aria-hidden="true">
                          /
                        </span>
                        <span className={styles.ledgerTitle}>
                          {project.title}
                        </span>
                      </div>
                      <span className={styles.ledgerYear}>
                        {project.year} &middot; {project.category}
                      </span>
                    </div>
                    <div className={styles.ledgerBottom}>
                      <p className={styles.ledgerSummary}>{project.summary}</p>
                      <span className={styles.ledgerOpenHint} aria-hidden="true">
                        Notes &rarr;
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ol>
          </section>

          {/* Epigraph 2: Teddy Schoenfeld */}
          {schoenfeldQuote && (
            <figure className={styles.epigraph}>
              <blockquote className={styles.epigraphQuote}>
                “{schoenfeldQuote.quote}”
              </blockquote>
              <figcaption className={styles.epigraphCite}>
                &mdash; {schoenfeldQuote.author}
              </figcaption>
            </figure>
          )}

          {/* Brief About Bio & Career Notes */}
          <section id="about" className={styles.section}>
            <p className={styles.kicker}>02 &middot; About</p>
            <h2 className={styles.sectionHeading}>A brief note on how I work</h2>

            <div className={styles.letterBody}>
              <p>
                I’ve spent the last decade helping teams turn messy, open-ended
                problems into calm software people actually enjoy using. Most of
                my best work sits in the overlap between product direction,
                hands-on prototyping, and engineering.
              </p>
              <p>
                I use AI heavily, and I never blame it when something misses.
                Stand by your work—humans stay responsible.
              </p>
            </div>

            <dl className={styles.careerList} aria-label="Career notes">
              {LETTER_CAREER_NOTES.map((note) => (
                <div key={note.period} className={styles.careerRow}>
                  <dt className={styles.careerPeriod}>{note.period}</dt>
                  <dd className={styles.careerContent}>
                    <span className={styles.careerRole}>{note.role}</span>
                    <p className={styles.careerDetail}>{note.detail}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Epigraph 3: Sam Altman */}
          {altmanQuote && (
            <figure className={styles.epigraph}>
              <blockquote className={styles.epigraphQuote}>
                “{altmanQuote.quote}”
              </blockquote>
              <figcaption className={styles.epigraphCite}>
                &mdash; {altmanQuote.author}
              </figcaption>
            </figure>
          )}

          {/* Full-time & Advisory P.S. Note + Quiet Email CTA */}
          <section id="postscript" className={styles.postscript}>
            <p className={styles.psLabel}>P.S.</p>
            <div className={styles.psBody}>
              <p>
                <strong>Full-time:</strong> Open to Senior, Principal, or Lead
                roles on small, high-trust teams where I can set product
                direction, prototype hands-on, and ship without layers of
                politics.
              </p>
              <p>
                <strong>Advisory:</strong> Also taking on focused sprints for
                0-to-1 builds, workflow redesigns, or setting up practical AI
                systems for your team.
              </p>
              <div className={styles.psActions}>
                <a
                  href="mailto:hello@example.com"
                  className={styles.emailLink}
                >
                  Email Oscar &rarr;
                </a>
                <span className={styles.psMeta}>
                  San Francisco &middot; Remote or Hybrid
                </span>
              </div>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <span>
            &copy; 2026 Oscar Medina &middot; Built with AI. Stood behind by a
            human.
          </span>
        </footer>
      </div>

      {/* Stationery Project Detail Modal */}
      {activeProject && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setActiveProject(null)}
        >
          <article
            className={styles.modalSheet}
            role="dialog"
            aria-modal="true"
            aria-labelledby="letter-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.modalKicker}>
                  {activeProject.index} &middot; {activeProject.shortLabel}{" "}
                  &middot; {activeProject.year} &middot;{" "}
                  {activeProject.category}
                </p>
                <h2 id="letter-modal-title" className={styles.modalTitle}>
                  {activeProject.title}
                </h2>
                <p className={styles.modalRole}>{activeProject.role}</p>
              </div>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setActiveProject(null)}
                aria-label="Close project notes"
              >
                &times;
              </button>
            </header>

            <div className={styles.modalBody}>
              <div className={styles.modalBlock}>
                <h3 className={styles.modalSubheading}>Before</h3>
                <p>{activeProject.before}</p>
              </div>
              <div className={styles.modalBlock}>
                <h3 className={styles.modalSubheading}>After</h3>
                <p>{activeProject.after}</p>
              </div>
              <div className={styles.modalBlock}>
                <h3 className={styles.modalSubheading}>What I owned</h3>
                <ul className={styles.modalList}>
                  {activeProject.owned.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className={styles.modalBlock}>
                <h3 className={styles.modalSubheading}>
                  Record of Truth loop
                </h3>
                <p>
                  <strong>In:</strong> {activeProject.hubContextIn}
                </p>
                <p>
                  <strong>Back:</strong> {activeProject.hubLearningsBack}
                </p>
              </div>
              <div className={styles.modalOutcome}>
                <span className={styles.modalSubheading}>Outcome</span>
                <p>{activeProject.outcome}</p>
              </div>
            </div>

            <footer className={styles.modalFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${activeProject.slug}`}
                className={styles.modalPrimaryLink}
              >
                Open full case study &rarr;
              </Link>
              <button
                type="button"
                className={styles.modalSecondaryBtn}
                onClick={() => handleAskAboutProject(activeProject)}
              >
                Ask Record of Truth
              </button>
            </footer>
          </article>
        </div>
      )}

      {/* Hideable Floating Chat Launcher (auto-hidden while main card is visible) */}
      {showFloatingLauncher && (
        <div className={styles.floatingDock}>
          {isDrawerOpen ? (
            <section
              className={styles.floatingDrawer}
              role="dialog"
              aria-modal="false"
              aria-label="Record of Truth quick chat"
            >
              <header className={styles.floatingHeader}>
                <span className={styles.floatingTitle}>Record of Truth</span>
                <div className={styles.floatingControls}>
                  <button
                    type="button"
                    className={styles.floatingTextBtn}
                    onClick={() => {
                      setIsDrawerOpen(false);
                      mainCardRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                      });
                    }}
                  >
                    Top
                  </button>
                  <button
                    type="button"
                    className={styles.floatingIconBtn}
                    onClick={() => setIsDrawerOpen(false)}
                    aria-label="Minimize chat"
                  >
                    &times;
                  </button>
                </div>
              </header>

              <div className={styles.floatingThread} aria-live="polite">
                {messages.length === 0 ? (
                  <p className={styles.floatingEmpty}>
                    Ask about any of Oscar’s 8 projects, request his resume, or
                    paste a job description to check fit.
                  </p>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={
                        message.role === "user"
                          ? styles.bubbleUser
                          : styles.bubbleAssistant
                      }
                    >
                      <p className={styles.bubbleText}>{message.text}</p>
                      {message.action && (
                        <button
                          type="button"
                          className={styles.actionChip}
                          onClick={() => handleChatAction(message.action!)}
                        >
                          {message.action.label} &rarr;
                        </button>
                      )}
                    </div>
                  ))
                )}
                <div ref={drawerThreadEndRef} />
              </div>

              <form
                className={styles.floatingForm}
                onSubmit={handleDrawerSubmit}
              >
                <input
                  type="text"
                  className={styles.floatingInput}
                  value={drawerDraft}
                  onChange={(event) => setDrawerDraft(event.target.value)}
                  placeholder="Ask Record of Truth..."
                  aria-label="Ask Oscar’s Record of Truth"
                />
                <button
                  type="submit"
                  className={styles.floatingSend}
                  aria-label="Send message"
                >
                  &rarr;
                </button>
              </form>
            </section>
          ) : (
            <div className={styles.launcherPillWrap}>
              <button
                type="button"
                className={styles.launcherButton}
                onClick={() => setIsDrawerOpen(true)}
              >
                <span className={styles.launcherDot} aria-hidden="true" />
                Record of Truth
              </button>
              <button
                type="button"
                className={styles.launcherDismiss}
                onClick={() => setIsLauncherDismissed(true)}
                aria-label="Hide chat launcher"
                title="Hide launcher"
              >
                &times;
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
