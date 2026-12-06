"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  APPROVED_QUOTES,
  CAREER_TIMELINE,
  FIELD_NOTES,
  NOTEBOOK_CAPABILITIES,
  NOTEBOOK_PROJECTS,
  STARTER_PROMPTS,
  resolveNotebookReply,
  type NotebookProject,
} from "./data";
import styles from "./studio-notebook.module.css";

interface ChatMessage {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly citation?: string | undefined;
  readonly relatedSlug?: string | undefined;
  readonly relatedTitle?: string | undefined;
}

interface StudioNotebookExperienceProps {
  readonly fontClassName: string;
}

const INITIAL_MESSAGES: readonly ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    text: "Welcome to Fieldbook 09. Ask about any of the 8 shipped entries, the Record of Truth workflow, Oscar’s capabilities, or availability for full-time and advisory work.",
    citation: "Fieldbook 09 · Record of Truth",
  },
];

export function StudioNotebookExperience({
  fontClassName,
}: StudioNotebookExperienceProps) {
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [activeProject, setActiveProject] = useState<NotebookProject | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);

  const [messages, setMessages] = useState<readonly ChatMessage[]>(INITIAL_MESSAGES);
  const [heroInput, setHeroInput] = useState("");
  const [contactInput, setContactInput] = useState("");
  const [floatingInput, setFloatingInput] = useState("");

  const [floatingOpen, setFloatingOpen] = useState(false);
  const [floatingDismissed, setFloatingDismissed] = useState(false);
  const [contactInView, setContactInView] = useState(false);

  const contactSectionRef = useRef<HTMLElement | null>(null);
  const contactMessagesRef = useRef<HTMLDivElement | null>(null);
  const floatingMessagesRef = useRef<HTMLDivElement | null>(null);

  const visibleProjects = showAllProjects
    ? NOTEBOOK_PROJECTS
    : NOTEBOOK_PROJECTS.filter((project) => project.featured);

  const epsteinQuote = APPROVED_QUOTES[0];
  const schoenfeldQuote = APPROVED_QUOTES[1];
  const altmanQuote = APPROVED_QUOTES[2];

  const submitQuestion = useCallback(
    (rawText: string, options?: { openFloating?: boolean; scrollToContact?: boolean }) => {
      const cleaned = rawText.trim();
      if (!cleaned) return;

      const reply = resolveNotebookReply(cleaned);
      const stamp = Date.now();

      setMessages((prev) => [
        ...prev,
        { id: `u-${stamp}`, role: "user", text: cleaned },
        {
          id: `a-${stamp + 1}`,
          role: "assistant",
          text: reply.answer,
          citation: reply.citation,
          relatedSlug: reply.relatedSlug,
          relatedTitle: reply.relatedTitle,
        },
      ]);

      if (options?.scrollToContact && contactSectionRef.current) {
        setFloatingOpen(false);
        contactSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (options?.openFloating) {
        setFloatingDismissed(false);
        setFloatingOpen(true);
      }
    },
    []
  );

  useEffect(() => {
    const node = contactSectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setContactInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          setFloatingOpen(false);
        }
      },
      { threshold: 0.18 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (activeProject) {
        setActiveProject(null);
      } else if (notesOpen) {
        setNotesOpen(false);
      } else if (floatingOpen) {
        setFloatingOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProject, notesOpen, floatingOpen]);

  useEffect(() => {
    if (contactMessagesRef.current) {
      contactMessagesRef.current.scrollTop = contactMessagesRef.current.scrollHeight;
    }
    if (floatingMessagesRef.current) {
      floatingMessagesRef.current.scrollTop = floatingMessagesRef.current.scrollHeight;
    }
  }, [messages, floatingOpen]);

  const handleHeroSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = heroInput.trim();
    if (!trimmed) {
      setFloatingDismissed(false);
      setFloatingOpen(true);
      return;
    }
    submitQuestion(trimmed, { openFloating: true });
    setHeroInput("");
  };

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contactInput.trim()) return;
    submitQuestion(contactInput);
    setContactInput("");
  };

  const handleFloatingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!floatingInput.trim()) return;
    submitQuestion(floatingInput);
    setFloatingInput("");
  };

  const handleAskFromModal = (project: NotebookProject) => {
    setActiveProject(null);
    submitQuestion(project.askPrompt, { scrollToContact: true });
  };

  const handleAskFromNote = (prompt: string) => {
    setNotesOpen(false);
    submitQuestion(prompt, { scrollToContact: true });
  };

  const showFloatingLauncher = !contactInView && !floatingDismissed;

  return (
    <div className={`${styles.root} ${fontClassName}`}>
      {/* Fieldbook Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.headerLeft}>
            <Link href="/labs" className={styles.backLink}>
              ← All Labs
            </Link>
            <span className={styles.headerDivider} aria-hidden="true">
              /
            </span>
            <span className={styles.fieldbookTag}>FIELDBOOK 09 · OSCAR MEDINA</span>
          </div>

          <div className={styles.headerRight}>
            <a href="#record-of-truth" className={styles.truthNavLink}>
              RECORD OF TRUTH
            </a>
            <button
              type="button"
              className={styles.notesTrigger}
              onClick={() => setNotesOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={notesOpen}
            >
              <span className={styles.notesDot} aria-hidden="true" />
              Notes · {FIELD_NOTES.length}
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {/* Above-the-Fold Hero: Split-Plate Editorial Header + Fieldbook Index */}
        <section className={styles.hero} aria-labelledby="fieldbook-hero-title">
          <div className={styles.splitPlates}>
            <div className={styles.platePrimary}>
              <Image
                src="/images/studio-workspace.jpg"
                alt="Sunlit travertine studio desk with open fieldbook notebook and fountain pen"
                fill
                priority
                sizes="(max-width: 768px) 60vw, 460px"
                className={styles.plateImage}
              />
              <span className={styles.studioStamp}>STUDIO · 2026</span>
            </div>

            <div className={styles.plateSecondary}>
              <Image
                src="/images/placeholder-portrait.jpg"
                alt="Candid studio portrait of Oscar Medina"
                fill
                priority
                sizes="(max-width: 768px) 38vw, 290px"
                className={styles.platePortrait}
              />
            </div>
          </div>

          <h1 id="fieldbook-hero-title" className={styles.heroHeadline}>
            Working notes from{" "}
            <em className={styles.heroHeadlineAccent}>10 years of shipping.</em>
          </h1>

          {/* Year-Stamped Chronological Fieldbook Index */}
          <ol className={styles.indexList} aria-label="Chronological fieldbook index">
            {visibleProjects.map((project) => (
              <li key={project.slug} className={styles.indexItem}>
                <button
                  type="button"
                  className={styles.indexRowButton}
                  onClick={() => setActiveProject(project)}
                  aria-label={`Open fieldbook entry ${project.title}, ${project.year}`}
                >
                  <span className={styles.indexYear}>{project.year}</span>
                  <span className={styles.indexBody}>
                    <span className={styles.indexTitle}>{project.title}</span>
                    <span className={styles.indexSubtitle}>{project.subtitle}</span>
                  </span>
                  <span className={styles.indexArrow} aria-hidden="true">
                    →
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div className={styles.indexToggleWrap}>
            <span className={styles.indexCount}>
              Showing {visibleProjects.length} of {NOTEBOOK_PROJECTS.length} entries
            </span>
            <button
              type="button"
              className={styles.indexToggleButton}
              onClick={() => setShowAllProjects((prev) => !prev)}
            >
              {showAllProjects
                ? "Show flagship 3 ↑"
                : `Show all ${NOTEBOOK_PROJECTS.length} entries ↓`}
            </button>
          </div>

          {/* Pine-bordered accountability principle */}
          <p className={styles.principleBar}>
            Stand by your work — humans stay responsible.
          </p>

          {/* Tactile Dark-Pine AI Bar */}
          <form
            className={styles.heroAskForm}
            onSubmit={handleHeroSubmit}
            aria-label="Ask Oscar’s AI from the fieldbook header"
          >
            <input
              type="text"
              value={heroInput}
              onChange={(event) => setHeroInput(event.target.value)}
              placeholder="Jot a question for Oscar’s AI…"
              className={styles.heroAskInput}
              aria-label="Jot a question for Oscar’s AI"
            />
            <button
              type="submit"
              className={styles.heroAskSubmit}
              aria-label="Submit question to Oscar’s AI"
            >
              →
            </button>
          </form>
        </section>

        {/* Section 01: Record of Truth + David Epstein Quote */}
        <section
          id="record-of-truth"
          className={styles.section}
          aria-labelledby="record-of-truth-heading"
        >
          <div className={styles.sectionGrid}>
            <div className={styles.sectionMain}>
              <p className={styles.sectionEyebrow}>01 · Record of Truth</p>
              <h2 id="record-of-truth-heading" className={styles.sectionHeading}>
                One living center, so every build starts ahead.
              </h2>
              <p className={styles.sectionLead}>
                Instead of scattering specs across stale tabs and starting every prompt from
                blank paper, every project draws from—and feeds back into—one maintained
                Record of Truth. Structure does the heavy lifting; humans make the calls.
              </p>

              <blockquote className={styles.quoteBlock}>
                <p className={styles.quoteText}>{epsteinQuote.text}</p>
                <footer className={styles.quoteAttribution}>
                  <span className={styles.quoteAuthor}>{epsteinQuote.author}</span> ·{" "}
                  {epsteinQuote.source}
                </footer>
              </blockquote>
            </div>

            <aside className={styles.marginAside} aria-label="Margin note N-01">
              <span className={styles.marginCode}>{epsteinQuote.marginCode}</span>
              <h3 className={styles.marginTitle}>{epsteinQuote.marginTitle}</h3>
              <p className={styles.marginBody}>{epsteinQuote.marginBody}</p>
            </aside>
          </div>
        </section>

        {/* Section 02: Abstraction Thesis, 4 Capabilities & Teddy Schoenfeld Quote */}
        <section className={styles.section} aria-labelledby="capabilities-heading">
          <div className={styles.sectionGrid}>
            <div className={styles.sectionMain}>
              <p className={styles.sectionEyebrow}>02 · Capabilities</p>
              <h2 id="capabilities-heading" className={styles.sectionHeading}>
                The history of computing has been one of abstraction. AI is the next level.
              </h2>
              <p className={styles.sectionLead}>
                AI handles going deep on demand. The durable craft is going wide—framing the
                problem cleanly, prototyping in real software early, and owning the system
                through launch.
              </p>

              <div className={styles.capabilitiesGrid}>
                {NOTEBOOK_CAPABILITIES.map((cap) => (
                  <article key={cap.id} className={styles.capabilityCard}>
                    <span className={styles.capabilityIndex}>{cap.index}</span>
                    <h3 className={styles.capabilityTitle}>{cap.title}</h3>
                    <p className={styles.capabilitySummary}>{cap.summary}</p>
                    <p className={styles.capabilityDetail}>{cap.detail}</p>
                  </article>
                ))}
              </div>

              <blockquote className={styles.quoteBlock}>
                <p className={styles.quoteText}>{schoenfeldQuote.text}</p>
                <footer className={styles.quoteAttribution}>
                  <span className={styles.quoteAuthor}>{schoenfeldQuote.author}</span> ·{" "}
                  {schoenfeldQuote.source}
                </footer>
              </blockquote>
            </div>

            <aside className={styles.marginAside} aria-label="Margin note N-04">
              <span className={styles.marginCode}>{schoenfeldQuote.marginCode}</span>
              <h3 className={styles.marginTitle}>{schoenfeldQuote.marginTitle}</h3>
              <p className={styles.marginBody}>{schoenfeldQuote.marginBody}</p>
            </aside>
          </div>
        </section>

        {/* Section 03: About Bio, Career Timeline & Sam Altman Quote */}
        <section className={styles.section} aria-labelledby="about-heading">
          <div className={styles.sectionGrid}>
            <div className={styles.sectionMain}>
              <p className={styles.sectionEyebrow}>03 · About &amp; Field Log</p>
              <h2 id="about-heading" className={styles.sectionHeading}>
                Ten years of product direction, hands-on craft, and shipping.
              </h2>

              <div className={styles.bioStack}>
                <p className={styles.bioParagraph}>
                  I’m Oscar Medina—a generalist product and design leader who works close to
                  the metal. Over the last decade I’ve helped teams cut sprawling roadmaps
                  down to a sharp wedge, unify fragmented workflows into calm daily tools,
                  and ship working v1 software in weeks instead of quarters.
                </p>
                <p className={styles.bioClosing}>
                  I use AI heavily, and I never blame it when something misses. Stand by your
                  work—humans stay responsible.
                </p>
              </div>

              <ol className={styles.timelineList} aria-label="Career timeline">
                {CAREER_TIMELINE.map((item) => (
                  <li key={item.period} className={styles.timelineItem}>
                    <span className={styles.timelinePeriod}>{item.period}</span>
                    <div>
                      <h3 className={styles.timelineRole}>{item.role}</h3>
                      <p className={styles.timelineFocus}>{item.focus}</p>
                      <p className={styles.timelineNote}>{item.note}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <blockquote className={styles.quoteBlock}>
                <p className={styles.quoteText}>{altmanQuote.text}</p>
                <footer className={styles.quoteAttribution}>
                  <span className={styles.quoteAuthor}>{altmanQuote.author}</span> ·{" "}
                  {altmanQuote.source}
                </footer>
              </blockquote>
            </div>

            <aside className={styles.marginAside} aria-label="Margin note N-06">
              <span className={styles.marginCode}>{altmanQuote.marginCode}</span>
              <h3 className={styles.marginTitle}>{altmanQuote.marginTitle}</h3>
              <p className={styles.marginBody}>{altmanQuote.marginBody}</p>
            </aside>
          </div>
        </section>

        {/* Section 04: Full-time & Advisory */}
        <section className={styles.section} aria-labelledby="engagement-heading">
          <div className={styles.sectionGrid}>
            <div className={styles.sectionMain}>
              <p className={styles.sectionEyebrow}>04 · Working Together</p>
              <h2 id="engagement-heading" className={styles.sectionHeading}>
                Full-time &amp; Advisory
              </h2>

              <div className={styles.engagementGrid}>
                <article className={styles.engagementCard}>
                  <span className={styles.engagementTag}>Full-time</span>
                  <h3 className={styles.engagementTitle}>
                    Staff / Principal Product &amp; Design Lead
                  </h3>
                  <p className={styles.engagementBody}>
                    Joining high-agency 0→1 or AI-native teams that value clear product
                    taste, working prototypes over decks, and direct ownership from framing
                    through live release.
                  </p>
                </article>

                <article className={styles.engagementCard}>
                  <span className={styles.engagementTag}>Advisory</span>
                  <h3 className={styles.engagementTitle}>
                    Focused Product &amp; AI Workflow Sprints
                  </h3>
                  <p className={styles.engagementBody}>
                    Partnering with founders and product leaders to reset cluttered roadmaps,
                    build a working v1 prototype, or establish a clean Record of Truth AI
                    workflow.
                  </p>
                </article>
              </div>
            </div>

            <aside className={styles.marginAside} aria-label="Margin note N-08">
              <span className={styles.marginCode}>N-08</span>
              <h3 className={styles.marginTitle}>Small teams, real stakes</h3>
              <p className={styles.marginBody}>
                Best fit: teams that ship weekly, write plainly, and want a leader who still
                opens the editor.
              </p>
            </aside>
          </div>
        </section>

        {/* Section 05: #contact Embedded Record of Truth Chat */}
        <section
          id="contact"
          ref={contactSectionRef}
          className={styles.section}
          aria-labelledby="contact-heading"
        >
          <div className={styles.sectionGrid}>
            <div className={styles.sectionMain}>
              <p className={styles.sectionEyebrow}>05 · Contact &amp; Live Record</p>
              <div className={styles.contactCard}>
                <div className={styles.contactHeader}>
                  <div>
                    <h2 id="contact-heading" className={styles.contactTitle}>
                      Ask the Record of Truth—or write directly.
                    </h2>
                    <p className={styles.contactSub}>
                      Grounded in Fieldbook 09’s 8 entries and working notes.
                    </p>
                  </div>
                  <a href="mailto:oscar@omedina.com" className={styles.emailCta}>
                    Email Oscar →
                  </a>
                </div>

                <div
                  ref={contactMessagesRef}
                  className={styles.chatMessages}
                  aria-live="polite"
                >
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={
                        msg.role === "user" ? styles.msgUser : styles.msgAssistant
                      }
                    >
                      <div>{msg.text}</div>
                      {msg.role === "assistant" && (msg.citation || msg.relatedSlug) && (
                        <div className={styles.msgCitation}>
                          {msg.citation && <span>{msg.citation}</span>}
                          {msg.relatedSlug && (
                            <Link
                              href={`/labs/01-warm-editorial/projects/${msg.relatedSlug}`}
                              className={styles.msgCaseLink}
                            >
                              Open {msg.relatedTitle ?? "case study"} →
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className={styles.starterRow} aria-label="Suggested questions">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      className={styles.starterChip}
                      onClick={() => submitQuestion(prompt)}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                <form className={styles.chatForm} onSubmit={handleContactSubmit}>
                  <input
                    type="text"
                    value={contactInput}
                    onChange={(event) => setContactInput(event.target.value)}
                    placeholder="Ask about a project, AI workflow, or availability…"
                    className={styles.chatInput}
                    aria-label="Ask Oscar’s Record of Truth AI"
                  />
                  <button type="submit" className={styles.chatSubmit}>
                    Ask →
                  </button>
                </form>
              </div>
            </div>

            <aside className={styles.marginAside} aria-label="Direct contact note">
              <span className={styles.marginCode}>DIRECT</span>
              <h3 className={styles.marginTitle}>Human on the other end</h3>
              <p className={styles.marginBody}>
                The AI helps you scan ten years of notes quickly. Emails go straight to
                Oscar.
              </p>
            </aside>
          </div>
        </section>
      </main>

      {/* Footer Colophon */}
      <footer className={styles.footer}>
        <span>© 2026 Oscar Medina · Built with AI. Stood behind by a human.</span>
        <Link href="/labs" className={styles.footerLink}>
          ← Back to Design Labs
        </Link>
      </footer>

      {/* Tactile Fieldbook Detail Modal */}
      {activeProject && (
        <div
          className={styles.backdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setActiveProject(null);
            }
          }}
        >
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.modalMeta}>
                  ENTRY {activeProject.index} · {activeProject.year} ·{" "}
                  {activeProject.category}
                </p>
                <h2 id="project-modal-title" className={styles.modalTitle}>
                  {activeProject.title}
                </h2>
                <p className={styles.modalSubtitle}>{activeProject.subtitle}</p>
              </div>
              <button
                type="button"
                className={styles.iconCloseButton}
                onClick={() => setActiveProject(null)}
                aria-label="Close project detail"
              >
                ×
              </button>
            </div>

            <div className={styles.modalGrid}>
              <div className={styles.modalBlock}>
                <span className={styles.modalLabel}>Before</span>
                <p className={styles.modalText}>{activeProject.before}</p>
              </div>
              <div className={styles.modalBlock}>
                <span className={styles.modalLabel}>After</span>
                <p className={styles.modalText}>{activeProject.after}</p>
              </div>
            </div>

            <div className={styles.modalGrid}>
              <div className={styles.modalBlock}>
                <span className={styles.modalLabel}>Owned ({activeProject.role})</span>
                <ul className={styles.ownedList}>
                  {activeProject.owned.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className={styles.modalBlock}>
                <span className={styles.modalLabel}>Outcome &amp; Record Loop</span>
                <p className={styles.modalText}>{activeProject.outcome}</p>
                <p className={styles.modalText} style={{ marginTop: "0.55rem" }}>
                  <strong>Compounded:</strong> {activeProject.learningsBack}
                </p>
              </div>
            </div>

            <div className={styles.modalActions}>
              <Link
                href={`/labs/01-warm-editorial/projects/${activeProject.slug}`}
                className={styles.modalPrimaryLink}
              >
                Open full case study →
              </Link>
              <button
                type="button"
                className={styles.modalSecondaryButton}
                onClick={() => handleAskFromModal(activeProject)}
              >
                Ask AI about {activeProject.title} →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-out Notes · 8 Drawer */}
      {notesOpen && (
        <div
          className={styles.drawerBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="notes-drawer-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setNotesOpen(false);
            }
          }}
        >
          <div className={styles.drawer}>
            <div className={styles.drawerHeader}>
              <div>
                <h2 id="notes-drawer-title" className={styles.drawerTitle}>
                  Fieldbook Margin Notes
                </h2>
                <p className={styles.drawerSub}>
                  {FIELD_NOTES.length} working annotations · Record of Truth
                </p>
              </div>
              <button
                type="button"
                className={styles.iconCloseButton}
                onClick={() => setNotesOpen(false)}
                aria-label="Close margin notes drawer"
              >
                ×
              </button>
            </div>

            <ol className={styles.notesList}>
              {FIELD_NOTES.map((note) => (
                <li key={note.id} className={styles.noteCard}>
                  <div className={styles.noteCardHeader}>
                    <span>{note.code}</span>
                    <span>{note.section}</span>
                  </div>
                  <h3 className={styles.noteCardTitle}>{note.title}</h3>
                  <p className={styles.noteCardBody}>{note.body}</p>
                  <button
                    type="button"
                    className={styles.noteAskLink}
                    onClick={() => handleAskFromNote(note.askPrompt)}
                  >
                    Ask AI about this note →
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* Hideable Floating Chat Launcher (auto-hidden when #contact is visible) */}
      {showFloatingLauncher && (
        <div className={styles.floatingWrap}>
          {floatingOpen && (
            <div
              className={styles.floatingSheet}
              role="dialog"
              aria-label="Oscar’s Fieldbook AI"
            >
              <div className={styles.floatingSheetHeader}>
                <span>Fieldbook AI · Record of Truth</span>
                <button
                  type="button"
                  className={styles.iconCloseButton}
                  onClick={() => setFloatingOpen(false)}
                  aria-label="Close floating AI sheet"
                >
                  ×
                </button>
              </div>

              <div
                ref={floatingMessagesRef}
                className={styles.floatingMessages}
                aria-live="polite"
              >
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={
                      msg.role === "user" ? styles.msgUser : styles.msgAssistant
                    }
                  >
                    <div>{msg.text}</div>
                    {msg.role === "assistant" && msg.relatedSlug && (
                      <div className={styles.msgCitation}>
                        <Link
                          href={`/labs/01-warm-editorial/projects/${msg.relatedSlug}`}
                          className={styles.msgCaseLink}
                        >
                          Open {msg.relatedTitle ?? "case study"} →
                        </Link>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <form className={styles.chatForm} onSubmit={handleFloatingSubmit}>
                <input
                  type="text"
                  value={floatingInput}
                  onChange={(event) => setFloatingInput(event.target.value)}
                  placeholder="Ask Oscar’s AI…"
                  className={styles.chatInput}
                  aria-label="Ask Oscar’s AI"
                />
                <button type="submit" className={styles.chatSubmit}>
                  →
                </button>
              </form>
            </div>
          )}

          <div className={styles.floatingPill}>
            <button
              type="button"
              className={styles.floatingOpenButton}
              onClick={() => setFloatingOpen((prev) => !prev)}
              aria-expanded={floatingOpen}
            >
              <span className={styles.floatingPulse} aria-hidden="true" />
              {floatingOpen ? "Hide AI" : "Ask Fieldbook AI"}
            </button>
            <button
              type="button"
              className={styles.floatingDismissButton}
              onClick={() => {
                setFloatingOpen(false);
                setFloatingDismissed(true);
              }}
              aria-label="Dismiss floating AI launcher"
              title="Hide floating AI button"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
