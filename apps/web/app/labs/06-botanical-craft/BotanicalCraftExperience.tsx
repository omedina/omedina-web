"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  BOTANICAL_CAPABILITIES,
  BOTANICAL_PROJECTS,
  BOTANICAL_QUOTES,
  BOTANICAL_TIMELINE,
  QUICK_PROMPTS,
  getBotanicalProjectBySlug,
  resolveBotanicalReply,
  type BotanicalProject,
  type BotanicalReply,
} from "./data";
import styles from "./botanical-craft.module.css";

interface BotanicalCraftExperienceProps {
  readonly fontClassName: string;
}

interface ChatMessage {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly projectSlug?: string | undefined;
  readonly sectionId?: string | undefined;
  readonly actionLabel?: string | undefined;
}

const INITIAL_CONTACT_MESSAGES: readonly ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    text: "Ask anything about Oscar’s 8 projects, how he structures his Record of Truth, or paste a job description to check fit.",
  },
];

export function BotanicalCraftExperience({
  fontClassName,
}: BotanicalCraftExperienceProps) {
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [selectedProject, setSelectedProject] =
    useState<BotanicalProject | null>(null);
  const [projectsDrawerOpen, setProjectsDrawerOpen] = useState(false);

  // Inline hero drawer Record of Truth input & response
  const [drawerQuery, setDrawerQuery] = useState("");
  const [drawerQuestion, setDrawerQuestion] = useState<string | null>(null);
  const [drawerReply, setDrawerReply] = useState<BotanicalReply | null>(null);

  // Embedded #contact chat state
  const [contactInput, setContactInput] = useState("");
  const [contactMessages, setContactMessages] = useState<readonly ChatMessage[]>(
    INITIAL_CONTACT_MESSAGES,
  );

  // Hideable floating chat launcher state
  const [floatingVisible, setFloatingVisible] = useState(true);
  const [floatingOpen, setFloatingOpen] = useState(false);
  const [floatingInput, setFloatingInput] = useState("");
  const [floatingMessages, setFloatingMessages] = useState<
    readonly ChatMessage[]
  >(INITIAL_CONTACT_MESSAGES);

  const modalCloseRef = useRef<HTMLButtonElement | null>(null);
  const drawerInputId = useId();
  const contactInputId = useId();
  const floatingInputId = useId();

  const visibleDrawerProjects = showAllProjects
    ? BOTANICAL_PROJECTS
    : BOTANICAL_PROJECTS.slice(0, 3);

  const openProjectBySlug = useCallback((slug: string) => {
    const found = getBotanicalProjectBySlug(slug);
    if (found) {
      setProjectsDrawerOpen(false);
      setFloatingOpen(false);
      setSelectedProject(found);
    }
  }, []);

  const jumpToSection = useCallback((sectionId: string) => {
    setFloatingOpen(false);
    setProjectsDrawerOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleReplyAction = useCallback(
    (reply: Pick<BotanicalReply, "projectSlug" | "sectionId">) => {
      if (reply.projectSlug) {
        openProjectBySlug(reply.projectSlug);
        return;
      }
      if (reply.sectionId) {
        jumpToSection(reply.sectionId);
      }
    },
    [jumpToSection, openProjectBySlug],
  );

  // Close overlays on Escape
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (selectedProject) {
        setSelectedProject(null);
      } else if (projectsDrawerOpen) {
        setProjectsDrawerOpen(false);
      } else if (floatingOpen) {
        setFloatingOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [floatingOpen, projectsDrawerOpen, selectedProject]);

  // Move focus to modal close button when modal opens
  useEffect(() => {
    if (selectedProject) {
      modalCloseRef.current?.focus();
    }
  }, [selectedProject]);

  const handleDrawerSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = drawerQuery.trim();
    if (!query) return;
    const reply = resolveBotanicalReply(query);
    setDrawerQuestion(query);
    setDrawerReply(reply);
    setDrawerQuery("");
  };

  const submitContactPrompt = (rawPrompt: string) => {
    const query = rawPrompt.trim();
    if (!query) return;
    const reply = resolveBotanicalReply(query);
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setContactMessages((prev) => [
      ...prev,
      { id: `u-${stamp}`, role: "user", text: query },
      {
        id: `a-${stamp}`,
        role: "assistant",
        text: reply.text,
        projectSlug: reply.projectSlug,
        sectionId: reply.sectionId,
        actionLabel: reply.actionLabel,
      },
    ]);
    setContactInput("");
  };

  const handleContactSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitContactPrompt(contactInput);
  };

  const submitFloatingPrompt = (rawPrompt: string) => {
    const query = rawPrompt.trim();
    if (!query) return;
    const reply = resolveBotanicalReply(query);
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setFloatingMessages((prev) => [
      ...prev,
      { id: `fu-${stamp}`, role: "user", text: query },
      {
        id: `fa-${stamp}`,
        role: "assistant",
        text: reply.text,
        projectSlug: reply.projectSlug,
        sectionId: reply.sectionId,
        actionLabel: reply.actionLabel,
      },
    ]);
    setFloatingInput("");
  };

  const handleFloatingSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitFloatingPrompt(floatingInput);
  };

  const [epsteinQuote, schoenfeldQuote, altmanQuote] = BOTANICAL_QUOTES;

  return (
    <div className={`${styles.root} ${fontClassName}`}>
      {/* Clean Top Bar */}
      <header className={styles.topBar}>
        <div className={styles.topBarInner}>
          <div className={styles.topBarLeft}>
            <Link href="/labs" className={styles.backLink}>
              <span aria-hidden="true">&larr;</span> All Labs
            </Link>
            <span className={styles.topBarDivider} aria-hidden="true" />
            <span className={styles.brandMark}>OSCAR MEDINA</span>
          </div>

          <div className={styles.topBarRight}>
            <span className={styles.labTag}>06 &middot; CRAFT</span>
            <button
              type="button"
              className={styles.projectsTrigger}
              onClick={() => setProjectsDrawerOpen(true)}
              aria-expanded={projectsDrawerOpen}
              aria-controls="botanical-projects-drawer"
            >
              <span>Projects</span>
              <span className={styles.projectsCount}>
                {BOTANICAL_PROJECTS.length}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {/* Hero — Faithful to approved AFTER design */}
        <section className={styles.hero} aria-labelledby="botanical-hero-title">
          <div className={styles.portraitArchFrame}>
            <Image
              src="/images/placeholder-portrait.jpg"
              alt="Oscar Medina seated in a sunlit studio"
              fill
              priority
              sizes="(max-width: 640px) 240px, 280px"
              className={styles.portraitImage}
            />
          </div>

          <h1 id="botanical-hero-title" className={styles.heroHeadline}>
            <span className={styles.heroLinePrimary}>Living systems that</span>
            <span className={styles.heroLineAccent}>compound.</span>
          </h1>

          <p className={styles.heroSubline}>
            Stand by your work &mdash; humans stay responsible.
          </p>

          {/* Single Unified Dark-Olive Architectural Drawer */}
          <div
            className={styles.recordDrawer}
            role="region"
            aria-label="Record of Truth and projects"
          >
            <div className={styles.recordHeader}>
              <div className={styles.recordHeaderLeft}>
                <span className={styles.terracottaDot} aria-hidden="true" />
                <span className={styles.recordTitle}>RECORD OF TRUTH</span>
              </div>
              <span className={styles.recordCount}>
                {BOTANICAL_PROJECTS.length} PROJECTS
              </span>
            </div>

            <ul className={styles.projectList}>
              {visibleDrawerProjects.map((project) => (
                <li key={project.slug} className={styles.projectListItem}>
                  <button
                    type="button"
                    className={styles.projectRow}
                    onClick={() => setSelectedProject(project)}
                  >
                    <span className={styles.projectRowTitle}>
                      <span className={styles.projectRowIndex}>
                        {project.index}
                      </span>
                      <span className={styles.projectRowDot} aria-hidden="true">
                        &middot;
                      </span>
                      <span>{project.shortLabel}</span>
                    </span>

                    <span className={styles.projectRowMetric}>
                      <span>{project.metricTag}</span>
                      <span
                        className={styles.projectRowArrow}
                        aria-hidden="true"
                      >
                        &rarr;
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className={styles.drawerExpandRow}>
              <button
                type="button"
                className={styles.drawerExpandButton}
                onClick={() => setShowAllProjects((prev) => !prev)}
                aria-expanded={showAllProjects}
              >
                {showAllProjects
                  ? "Show flagship 3"
                  : `View all ${BOTANICAL_PROJECTS.length} projects (+5 archive)`}
              </button>
            </div>

            {/* Live Inline Record of Truth Input */}
            <form
              className={styles.drawerAskForm}
              onSubmit={handleDrawerSubmit}
              aria-label="Ask Oscar's Record of Truth"
            >
              <label htmlFor={drawerInputId} className={styles.srOnly}>
                Ask Oscar&rsquo;s Record of Truth
              </label>
              <input
                id={drawerInputId}
                type="text"
                value={drawerQuery}
                onChange={(event) => setDrawerQuery(event.target.value)}
                placeholder="Ask Oscar’s Record of Truth…"
                className={styles.drawerAskInput}
                autoComplete="off"
              />
              <button
                type="submit"
                className={styles.drawerAskSubmit}
                aria-label="Send question to Record of Truth"
              >
                &rarr;
              </button>
            </form>

            {drawerReply && (
              <div className={styles.drawerAnswerBox} aria-live="polite">
                {drawerQuestion && (
                  <p className={styles.drawerAnswerQuestion}>
                    &ldquo;{drawerQuestion}&rdquo;
                  </p>
                )}
                <p className={styles.drawerAnswerText}>{drawerReply.text}</p>
                <div className={styles.drawerAnswerActions}>
                  {drawerReply.actionLabel &&
                    (drawerReply.projectSlug || drawerReply.sectionId) && (
                      <button
                        type="button"
                        className={styles.drawerAnswerLink}
                        onClick={() => handleReplyAction(drawerReply)}
                      >
                        {drawerReply.actionLabel} &rarr;
                      </button>
                    )}
                  <button
                    type="button"
                    className={styles.drawerAnswerClear}
                    onClick={() => {
                      setDrawerReply(null);
                      setDrawerQuestion(null);
                    }}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Quote Interlude 01 — David Epstein, Range */}
        <section className={styles.quoteInterlude} aria-label="Quote">
          <div className={styles.quoteRule} aria-hidden="true" />
          <blockquote className={styles.quoteBlock}>
            <p className={styles.quoteText}>{epsteinQuote.text}</p>
            <footer className={styles.quoteAttribution}>
              <span>{epsteinQuote.author}</span>
              {epsteinQuote.source && (
                <>
                  <span aria-hidden="true"> &middot; </span>
                  <cite className={styles.quoteSource}>
                    {epsteinQuote.source}
                  </cite>
                </>
              )}
            </footer>
          </blockquote>
        </section>

        {/* Capabilities & Abstraction Thesis */}
        <section
          id="capabilities"
          className={styles.section}
          aria-labelledby="capabilities-heading"
        >
          <div className={styles.sectionHeader}>
            <p className={styles.sectionEyebrow}>CAPABILITIES</p>
            <h2 id="capabilities-heading" className={styles.thesisHeading}>
              The history of computing has been one of abstraction. AI is the
              next level.
            </h2>
          </div>

          <div className={styles.capabilitiesGrid}>
            {BOTANICAL_CAPABILITIES.map((capability) => (
              <article key={capability.id} className={styles.capabilityCard}>
                <span className={styles.capabilityIndex}>
                  {capability.index}
                </span>
                <h3 className={styles.capabilityTitle}>{capability.title}</h3>
                <p className={styles.capabilitySummary}>{capability.summary}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Quote Interlude 02 — Teddy Schoenfeld */}
        <section className={styles.quoteInterlude} aria-label="Quote">
          <div className={styles.quoteRule} aria-hidden="true" />
          <blockquote className={styles.quoteBlock}>
            <p className={styles.quoteText}>{schoenfeldQuote.text}</p>
            <footer className={styles.quoteAttribution}>
              <span>{schoenfeldQuote.author}</span>
            </footer>
          </blockquote>
        </section>

        {/* About & Career Timeline */}
        <section
          id="about"
          className={styles.section}
          aria-labelledby="about-heading"
        >
          <div className={styles.sectionHeader}>
            <p className={styles.sectionEyebrow}>ABOUT</p>
            <h2 id="about-heading" className={styles.sectionHeading}>
              Wide-range product builder, grounded in craft.
            </h2>
          </div>

          <div className={styles.aboutGrid}>
            <div className={styles.aboutBio}>
              <p className={styles.bodyParagraph}>
                For over a decade, I have worked in the space between product
                direction, interface design, and hands-on engineering—helping
                small, high-trust teams turn sprawling problems into calm,
                durable software.
              </p>
              <p className={styles.bodyParagraph}>
                My work runs on a single living Record of Truth: clean structure
                gives AI clear context, patterns flow back to the center after
                every release, and each build starts ahead of the last.
              </p>
              <p className={styles.bodyParagraphStrong}>
                I use AI heavily, and I never blame it when something misses.
                Stand by your work—humans stay responsible.
              </p>
            </div>

            <ol className={styles.timelineList} aria-label="Career timeline">
              {BOTANICAL_TIMELINE.map((entry) => (
                <li key={entry.period} className={styles.timelineItem}>
                  <span className={styles.timelinePeriod}>{entry.period}</span>
                  <div className={styles.timelineContent}>
                    <h3 className={styles.timelineRole}>{entry.role}</h3>
                    <p className={styles.timelineDetail}>{entry.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Quote Interlude 03 — Sam Altman */}
        <section className={styles.quoteInterlude} aria-label="Quote">
          <div className={styles.quoteRule} aria-hidden="true" />
          <blockquote className={styles.quoteBlock}>
            <p className={styles.quoteText}>{altmanQuote.text}</p>
            <footer className={styles.quoteAttribution}>
              <span>{altmanQuote.author}</span>
            </footer>
          </blockquote>
        </section>

        {/* Full-time & Advisory */}
        <section
          id="work-together"
          className={styles.section}
          aria-labelledby="work-together-heading"
        >
          <div className={styles.sectionHeader}>
            <p className={styles.sectionEyebrow}>ENGAGEMENTS</p>
            <h2 id="work-together-heading" className={styles.sectionHeading}>
              Full-time &amp; Advisory
            </h2>
          </div>

          <div className={styles.engagementGrid}>
            <article className={styles.engagementCard}>
              <span className={styles.engagementTag}>01 &middot; FULL-TIME</span>
              <h3 className={styles.engagementTitle}>
                Principal &amp; Lead Product Roles
              </h3>
              <p className={styles.engagementBody}>
                Best fit on small, high-trust teams where one person can set
                clear direction, prototype working software early, and ship
                practical AI workflows without layers of theater. US-based
                (Remote or Hybrid).
              </p>
            </article>

            <article className={styles.engagementCard}>
              <span className={styles.engagementTag}>02 &middot; ADVISORY</span>
              <h3 className={styles.engagementTitle}>
                Focused 2&ndash;6 Week Sprints
              </h3>
              <p className={styles.engagementBody}>
                Targeted engagements for founders and product leaders: 0-to-1
                scoping and clickable v1 prototypes, multi-tool workflow
                simplification, or establishing a clean Record of Truth for team
                AI workflows.
              </p>
            </article>
          </div>
        </section>

        {/* Succinct #contact Section with Embedded Record of Truth Chat */}
        <section
          id="contact"
          className={styles.contactSection}
          aria-labelledby="contact-heading"
        >
          <div className={styles.contactHeader}>
            <div>
              <p className={styles.sectionEyebrow}>CONTACT</p>
              <h2 id="contact-heading" className={styles.sectionHeading}>
                Ask the Record of Truth, or write directly.
              </h2>
            </div>
            <a
              href="mailto:hello@example.com?subject=Hello%20Oscar"
              className={styles.emailCta}
            >
              Email Oscar <span aria-hidden="true">&rarr;</span>
            </a>
          </div>

          <div className={styles.embeddedChat}>
            <div className={styles.embeddedChatHeader}>
              <div className={styles.recordHeaderLeft}>
                <span className={styles.terracottaDot} aria-hidden="true" />
                <span className={styles.recordTitle}>RECORD OF TRUTH</span>
              </div>
              <span className={styles.recordCount}>DIRECT Q&amp;A</span>
            </div>

            <div className={styles.quickPrompts} role="list">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className={styles.quickPromptChip}
                  onClick={() => submitContactPrompt(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className={styles.chatTranscript} aria-live="polite">
              {contactMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === "user"
                      ? styles.chatBubbleUser
                      : styles.chatBubbleAssistant
                  }
                >
                  <p className={styles.chatBubbleText}>{msg.text}</p>
                  {msg.role === "assistant" &&
                    msg.actionLabel &&
                    (msg.projectSlug || msg.sectionId) && (
                      <button
                        type="button"
                        className={styles.drawerAnswerLink}
                        onClick={() => handleReplyAction(msg)}
                      >
                        {msg.actionLabel} &rarr;
                      </button>
                    )}
                </div>
              ))}
            </div>

            <form
              className={styles.drawerAskForm}
              onSubmit={handleContactSubmit}
            >
              <label htmlFor={contactInputId} className={styles.srOnly}>
                Ask Oscar&rsquo;s Record of Truth
              </label>
              <input
                id={contactInputId}
                type="text"
                value={contactInput}
                onChange={(event) => setContactInput(event.target.value)}
                placeholder="Ask about a project, methodology, or paste a JD…"
                className={styles.drawerAskInput}
                autoComplete="off"
              />
              <button
                type="submit"
                className={styles.drawerAskSubmit}
                aria-label="Send message"
              >
                &rarr;
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Footer Colophon */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p className={styles.colophon}>
            &copy; 2026 Oscar Medina &middot; Built with AI. Stood behind by a
            human.
          </p>
        </div>
      </footer>

      {/* Slide-over Projects 8 Drawer */}
      {projectsDrawerOpen && (
        <div
          className={styles.backdrop}
          onClick={() => setProjectsDrawerOpen(false)}
        >
          <aside
            id="botanical-projects-drawer"
            className={styles.sideDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="All 8 projects"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.sideDrawerHeader}>
              <div>
                <p className={styles.sideDrawerEyebrow}>RECORD OF TRUTH</p>
                <h2 className={styles.sideDrawerTitle}>
                  All {BOTANICAL_PROJECTS.length} Projects
                </h2>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setProjectsDrawerOpen(false)}
                aria-label="Close projects drawer"
              >
                &times;
              </button>
            </div>

            <ul className={styles.sideDrawerList}>
              {BOTANICAL_PROJECTS.map((project) => (
                <li key={project.slug} className={styles.sideDrawerItem}>
                  <button
                    type="button"
                    className={styles.sideDrawerRow}
                    onClick={() => openProjectBySlug(project.slug)}
                  >
                    <div className={styles.sideDrawerRowTop}>
                      <span className={styles.sideDrawerIndex}>
                        {project.index} &middot; {project.category}
                      </span>
                      <span className={styles.sideDrawerMetric}>
                        {project.metricTag}
                      </span>
                    </div>
                    <p className={styles.sideDrawerProjectName}>
                      {project.shortLabel}
                    </p>
                    <p className={styles.sideDrawerProjectSummary}>
                      {project.summary}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}

      {/* Tactile Botanical Project Modal */}
      {selectedProject && (
        <div
          className={styles.backdrop}
          onClick={() => setSelectedProject(null)}
        >
          <div
            className={styles.projectModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="botanical-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.modalEyebrow}>
                  {selectedProject.index} &middot; {selectedProject.category}{" "}
                  &middot; {selectedProject.year} &middot;{" "}
                  {selectedProject.metricTag}
                </p>
                <h2 id="botanical-modal-title" className={styles.modalTitle}>
                  {selectedProject.shortLabel} &mdash; {selectedProject.title}
                </h2>
                <p className={styles.modalRole}>{selectedProject.role}</p>
              </div>
              <button
                ref={modalCloseRef}
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
              >
                &times;
              </button>
            </div>

            <p className={styles.modalSummary}>{selectedProject.summary}</p>

            <div className={styles.modalColumns}>
              <div className={styles.modalBlock}>
                <h3 className={styles.modalBlockLabel}>BEFORE</h3>
                <p className={styles.modalBlockText}>
                  {selectedProject.before}
                </p>
              </div>
              <div className={styles.modalBlock}>
                <h3 className={styles.modalBlockLabel}>AFTER</h3>
                <p className={styles.modalBlockText}>{selectedProject.after}</p>
              </div>
            </div>

            <div className={styles.modalOutcome}>
              <h3 className={styles.modalBlockLabel}>OUTCOME</h3>
              <p className={styles.modalOutcomeText}>
                {selectedProject.outcome}
              </p>
            </div>

            <div className={styles.modalLoop}>
              <div className={styles.modalLoopItem}>
                <span className={styles.modalLoopLabel}>CONTEXT IN</span>
                <p className={styles.modalLoopText}>
                  {selectedProject.recordLoop.contextIn}
                </p>
              </div>
              <div className={styles.modalLoopItem}>
                <span className={styles.modalLoopLabel}>LEARNINGS BACK</span>
                <p className={styles.modalLoopText}>
                  {selectedProject.recordLoop.learningsBack}
                </p>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${selectedProject.slug}`}
                className={styles.modalCaseStudyLink}
              >
                Read full case study <span aria-hidden="true">&rarr;</span>
              </Link>
              <button
                type="button"
                className={styles.modalDismissSecondary}
                onClick={() => setSelectedProject(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hideable Floating Chat Launcher */}
      {floatingVisible && (
        <div className={styles.floatingWrap}>
          {floatingOpen ? (
            <div
              className={styles.floatingSheet}
              role="dialog"
              aria-label="Floating Record of Truth chat"
            >
              <div className={styles.floatingSheetHeader}>
                <div className={styles.recordHeaderLeft}>
                  <span className={styles.terracottaDot} aria-hidden="true" />
                  <span className={styles.recordTitle}>RECORD OF TRUTH</span>
                </div>
                <button
                  type="button"
                  className={styles.floatingCloseBtn}
                  onClick={() => setFloatingOpen(false)}
                  aria-label="Minimize chat"
                >
                  &times;
                </button>
              </div>

              <div className={styles.floatingMessages} aria-live="polite">
                {floatingMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={
                      msg.role === "user"
                        ? styles.chatBubbleUser
                        : styles.chatBubbleAssistant
                    }
                  >
                    <p className={styles.chatBubbleText}>{msg.text}</p>
                    {msg.role === "assistant" &&
                      msg.actionLabel &&
                      (msg.projectSlug || msg.sectionId) && (
                        <button
                          type="button"
                          className={styles.drawerAnswerLink}
                          onClick={() => handleReplyAction(msg)}
                        >
                          {msg.actionLabel} &rarr;
                        </button>
                      )}
                  </div>
                ))}
              </div>

              <form
                className={styles.drawerAskForm}
                onSubmit={handleFloatingSubmit}
              >
                <label htmlFor={floatingInputId} className={styles.srOnly}>
                  Ask Oscar&rsquo;s Record of Truth
                </label>
                <input
                  id={floatingInputId}
                  type="text"
                  value={floatingInput}
                  onChange={(event) => setFloatingInput(event.target.value)}
                  placeholder="Ask Oscar’s Record of Truth…"
                  className={styles.drawerAskInput}
                  autoComplete="off"
                />
                <button
                  type="submit"
                  className={styles.drawerAskSubmit}
                  aria-label="Send question"
                >
                  &rarr;
                </button>
              </form>
            </div>
          ) : (
            <div className={styles.floatingPillGroup}>
              <button
                type="button"
                className={styles.floatingLauncher}
                onClick={() => setFloatingOpen(true)}
                aria-label="Open Record of Truth chat"
              >
                <span className={styles.terracottaDot} aria-hidden="true" />
                <span>Ask Record of Truth</span>
              </button>
              <button
                type="button"
                className={styles.floatingHideBtn}
                onClick={() => setFloatingVisible(false)}
                aria-label="Hide floating chat launcher"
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
