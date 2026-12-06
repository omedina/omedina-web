"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { JadeOrbWebGL } from "./JadeOrbWebGL";
import {
  DOCK_FEATURED_SLUGS,
  STUDIO_CAPABILITIES,
  STUDIO_PROJECTS,
  STUDIO_QUOTES,
  STUDIO_TIMELINE,
  getStudioProjectBySlug,
  resolveStudioReply,
  type StudioCapabilityId,
  type StudioProject,
  type StudioReply,
} from "./data";
import styles from "./quiet-studio.module.css";

interface QuietStudioExperienceProps {
  fontClassName: string;
}

interface ChatMessage {
  readonly id: number;
  readonly role: "assistant" | "user";
  readonly text: string;
  readonly reply?: StudioReply;
}

const INITIAL_ASSISTANT_MESSAGE: ChatMessage = {
  id: 1,
  role: "assistant",
  text: "I’m Oscar’s Record of Truth—built on the structured wiki behind his work. Ask about any project, grab his resume, or paste a job description to check fit.",
};

const DOCK_PROJECTS: readonly StudioProject[] = DOCK_FEATURED_SLUGS.map((slug) =>
  getStudioProjectBySlug(slug),
).filter((project): project is StudioProject => Boolean(project));

export function QuietStudioExperience({
  fontClassName,
}: QuietStudioExperienceProps) {
  const [activeProject, setActiveProject] = useState<StudioProject | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedCapability, setSelectedCapability] =
    useState<StudioCapabilityId | null>(null);

  // Inline dock AI input & response
  const [dockQuery, setDockQuery] = useState("");
  const [dockAnswer, setDockAnswer] = useState<{
    query: string;
    reply: StudioReply;
  } | null>(null);
  const dockInputRef = useRef<HTMLInputElement | null>(null);

  // Embedded #contact chat state
  const [contactInput, setContactInput] = useState("");
  const [contactMessages, setContactMessages] = useState<readonly ChatMessage[]>(
    [INITIAL_ASSISTANT_MESSAGE],
  );

  // Hideable floating chat launcher + panel
  const [isLauncherHidden, setIsLauncherHidden] = useState(false);
  const [isFloatingOpen, setIsFloatingOpen] = useState(false);
  const [floatingInput, setFloatingInput] = useState("");
  const [floatingMessages, setFloatingMessages] = useState<
    readonly ChatMessage[]
  >([INITIAL_ASSISTANT_MESSAGE]);

  const floatingInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!activeProject && !isDrawerOpen && !isFloatingOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (activeProject) {
          setActiveProject(null);
        } else if (isDrawerOpen) {
          setIsDrawerOpen(false);
        } else if (isFloatingOpen) {
          setIsFloatingOpen(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProject, isDrawerOpen, isFloatingOpen]);

  const handleReplyAction = useCallback((reply: StudioReply) => {
    if (reply.projectSlug) {
      const target = getStudioProjectBySlug(reply.projectSlug);
      if (target) {
        setIsFloatingOpen(false);
        setActiveProject(target);
        return;
      }
    }
    if (reply.sectionId) {
      setIsFloatingOpen(false);
      document
        .getElementById(reply.sectionId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleDockSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = dockQuery.trim();
    if (!trimmed) return;
    const reply = resolveStudioReply(trimmed);
    setDockAnswer({ query: trimmed, reply });
    setDockQuery("");
  };

  const sendContactMessage = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const reply = resolveStudioReply(trimmed);
    const now = Date.now();
    setContactMessages((prev) => [
      ...prev,
      { id: now, role: "user", text: trimmed },
      { id: now + 1, role: "assistant", text: reply.text, reply },
    ]);
  };

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contactInput.trim()) return;
    sendContactMessage(contactInput);
    setContactInput("");
  };

  const sendFloatingMessage = useCallback((raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const reply = resolveStudioReply(trimmed);
    const now = Date.now();
    setFloatingMessages((prev) => [
      ...prev,
      { id: now, role: "user", text: trimmed },
      { id: now + 1, role: "assistant", text: reply.text, reply },
    ]);
  }, []);

  const openFloatingWithPrompt = useCallback(
    (prompt: string) => {
      setActiveProject(null);
      setIsDrawerOpen(false);
      setIsLauncherHidden(false);
      setIsFloatingOpen(true);
      sendFloatingMessage(prompt);
    },
    [sendFloatingMessage],
  );

  const handleFloatingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!floatingInput.trim()) return;
    sendFloatingMessage(floatingInput);
    setFloatingInput("");
  };

  const filteredCapabilityProjects = selectedCapability
    ? STUDIO_PROJECTS.filter((project) =>
        project.capabilities.includes(selectedCapability),
      )
    : [];

  return (
    <div className={`${styles.canvas} ${fontClassName}`}>
      {/* Subtle Top Navigation */}
      <header className={styles.topNavWrap}>
        <div className={styles.topNav}>
          <Link href="/labs" className={styles.backLink}>
            &larr; All Labs
          </Link>

          <span className={styles.labTag}>02 &middot; Quiet Studio</span>

          <button
            type="button"
            className={styles.projectsTrigger}
            onClick={() => setIsDrawerOpen(true)}
            aria-expanded={isDrawerOpen}
            aria-label="Open all 8 projects"
          >
            <span>Projects</span>
            <span className={styles.projectsCount}>
              {STUDIO_PROJECTS.length}
            </span>
          </button>
        </div>
      </header>

      <main className={styles.main}>
        {/* HERO — Faithfully matching the approved BEFORE design */}
        <section className={styles.hero} aria-label="Introduction">
          <div className={styles.portraitFrame}>
            <Image
              src="/images/travertine-portrait.jpg"
              alt="Oscar Medina standing in a sunlit travertine gallery space"
              fill
              priority
              sizes="(max-width: 640px) 92vw, 560px"
              className={styles.portraitImg}
            />
          </div>

          <h1 className={styles.heroHeadline}>
            Oscar Medina &mdash; Calm structure for complex products.
          </h1>

          {/* Floating Dark-Emerald Glass Dock */}
          <div className={styles.dock} aria-label="Record of Truth dock">
            <div className={styles.dockRow}>
              <button
                type="button"
                className={styles.dockOrbCol}
                onClick={() => dockInputRef.current?.focus()}
                aria-label="Focus Record of Truth AI input"
              >
                <div className={styles.orbWrap}>
                  <JadeOrbWebGL size={74} />
                </div>
                <span className={styles.orbLabel}>Record of Truth</span>
              </button>

              <div className={styles.dockDivider} aria-hidden="true" />

              <div className={styles.dockControlsCol}>
                <div
                  className={styles.dockChipRow}
                  role="group"
                  aria-label="Featured projects"
                >
                  {DOCK_PROJECTS.map((project) => (
                    <button
                      key={project.slug}
                      type="button"
                      className={styles.dockChip}
                      onClick={() => setActiveProject(project)}
                    >
                      {project.shortLabel}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`${styles.dockChip} ${styles.dockChipAll}`}
                    onClick={() => setIsDrawerOpen(true)}
                  >
                    All {STUDIO_PROJECTS.length} &rarr;
                  </button>
                </div>

                <form className={styles.dockForm} onSubmit={handleDockSubmit}>
                  <input
                    ref={dockInputRef}
                    type="text"
                    className={styles.dockInput}
                    value={dockQuery}
                    onChange={(event) => setDockQuery(event.target.value)}
                    placeholder="Ask AI"
                    aria-label="Ask Oscar's Record of Truth AI"
                  />
                  <button
                    type="submit"
                    className={styles.dockSubmit}
                    aria-label="Submit question"
                  >
                    &rarr;
                  </button>
                </form>
              </div>
            </div>

            {dockAnswer && (
              <div className={styles.dockAnswer} aria-live="polite">
                <div className={styles.dockAnswerHeader}>
                  <span className={styles.dockAnswerQuery}>
                    &ldquo;{dockAnswer.query}&rdquo;
                  </span>
                  <button
                    type="button"
                    className={styles.dockAnswerDismiss}
                    onClick={() => setDockAnswer(null)}
                    aria-label="Dismiss answer"
                  >
                    &times;
                  </button>
                </div>
                <p className={styles.dockAnswerText}>
                  {dockAnswer.reply.text}
                </p>
                {dockAnswer.reply.actionLabel && (
                  <div className={styles.dockAnswerActions}>
                    <button
                      type="button"
                      className={styles.dockAnswerAction}
                      onClick={() => handleReplyAction(dockAnswer.reply)}
                    >
                      {dockAnswer.reply.actionLabel} &rarr;
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Quote 1 — David Epstein */}
        <figure className={styles.quoteBlock}>
          <blockquote className={styles.quoteText}>
            {STUDIO_QUOTES[0].text}
          </blockquote>
          <figcaption className={styles.quoteCite}>
            &mdash; {STUDIO_QUOTES[0].author},{" "}
            <em>{STUDIO_QUOTES[0].source}</em>
          </figcaption>
        </figure>

        {/* 01 · Abstraction Thesis & 4 Capabilities */}
        <section id="capabilities" className={styles.section}>
          <p className={styles.kicker}>01 &middot; What I Do</p>
          <h2 className={styles.sectionHeadline}>
            The history of computing has been one of abstraction. AI is the next
            level.
          </h2>
          <p className={styles.sectionLead}>
            It lets you zoom out and go wide. Select any capability to inspect
            the projects behind it.
          </p>

          <div className={styles.capGrid}>
            {STUDIO_CAPABILITIES.map((cap) => {
              const isSelected = selectedCapability === cap.id;
              const matchCount = STUDIO_PROJECTS.filter((p) =>
                p.capabilities.includes(cap.id),
              ).length;

              return (
                <button
                  key={cap.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`${styles.capCard} ${isSelected ? styles.capCardActive : ""}`}
                  onClick={() =>
                    setSelectedCapability(isSelected ? null : cap.id)
                  }
                >
                  <div className={styles.capMeta}>
                    <span className={styles.monoIndex}>{cap.index}</span>
                    <span className={styles.capCount}>
                      {matchCount} projects
                    </span>
                  </div>
                  <h3 className={styles.capTitle}>{cap.title}</h3>
                  <p className={styles.capSummary}>{cap.summary}</p>
                </button>
              );
            })}
          </div>

          {selectedCapability && (
            <div className={styles.capMatches}>
              <div className={styles.capMatchesHeader}>
                <span className={styles.monoIndex}>
                  MATCHING WORK &middot; {filteredCapabilityProjects.length}
                </span>
                <button
                  type="button"
                  className={styles.clearFilterBtn}
                  onClick={() => setSelectedCapability(null)}
                >
                  Clear
                </button>
              </div>
              <div className={styles.capMatchesList}>
                {filteredCapabilityProjects.map((project) => (
                  <button
                    key={project.slug}
                    type="button"
                    className={styles.capMatchItem}
                    onClick={() => setActiveProject(project)}
                  >
                    <span className={styles.monoIndex}>{project.index}</span>
                    <span className={styles.capMatchName}>
                      {project.shortLabel}
                    </span>
                    <span className={styles.capMatchTitle}>
                      {project.title}
                    </span>
                    <span className={styles.capMatchArrow}>&rarr;</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Quote 2 — Teddy Schoenfeld */}
        <figure className={styles.quoteBlock}>
          <blockquote className={styles.quoteText}>
            {STUDIO_QUOTES[1].text}
          </blockquote>
          <figcaption className={styles.quoteCite}>
            &mdash; {STUDIO_QUOTES[1].author}
          </figcaption>
        </figure>

        {/* 02 · About & Career Timeline */}
        <section id="about" className={styles.section}>
          <p className={styles.kicker}>02 &middot; About</p>
          <h2 className={styles.sectionHeadline}>A bit about me</h2>

          <div className={styles.aboutGrid}>
            <div className={styles.bioColumn}>
              <p className={styles.bioLead}>
                I’m Oscar Medina. I’ve spent the last decade helping teams turn
                messy, open-ended problems into simple software people actually
                like using.
              </p>
              <p className={styles.bioBody}>
                I like working close to the product—talking to users,
                prototyping early, and building clean systems that make hard
                work feel easy. Most of my best work happens in the space
                between product direction, design, and engineering.
              </p>
              <p className={styles.bioBody}>
                I use AI heavily, and I never blame it when something misses.
                Stand by your work&mdash;humans stay responsible.
              </p>
            </div>

            <ol className={styles.timeline} aria-label="Career timeline">
              {STUDIO_TIMELINE.map((item) => (
                <li key={item.period} className={styles.timelineRow}>
                  <span className={styles.timelinePeriod}>{item.period}</span>
                  <div>
                    <h3 className={styles.timelineRole}>{item.role}</h3>
                    <p className={styles.timelineDetail}>{item.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Quote 3 — Sam Altman */}
        <figure className={styles.quoteBlock}>
          <blockquote className={styles.quoteText}>
            {STUDIO_QUOTES[2].text}
          </blockquote>
          <figcaption className={styles.quoteCite}>
            &mdash; {STUDIO_QUOTES[2].author}
          </figcaption>
        </figure>

        {/* 03 · Full-time & Advisory */}
        <section id="looking-for" className={styles.section}>
          <p className={styles.kicker}>03 &middot; Next Chapter</p>
          <h2 className={styles.sectionHeadline}>What I’m looking for</h2>

          <div className={styles.lanesGrid}>
            <article className={styles.laneCard}>
              <span className={styles.laneTag}>Full-time</span>
              <h3 className={styles.laneTitle}>Senior / Lead Roles</h3>
              <p className={styles.laneBody}>
                Small, high-trust teams where I can set product direction,
                prototype hands-on, and ship without layers of politics.
              </p>
            </article>

            <article className={styles.laneCard}>
              <span className={styles.laneTag}>Advisory</span>
              <h3 className={styles.laneTitle}>Focused Sprints</h3>
              <p className={styles.laneBody}>
                Short engagements for 0-to-1 builds, workflow redesigns, or
                setting up practical AI systems for your team.
              </p>
            </article>
          </div>
        </section>

        {/* 04 · Succinct #contact Embedded Record of Truth Chat */}
        <section id="contact" className={styles.section}>
          <div className={styles.contactBox}>
            <div className={styles.contactTop}>
              <div>
                <p className={styles.kicker}>04 &middot; Contact</p>
                <h2 className={styles.contactTitle}>
                  Ask my AI&mdash;or reach me directly.
                </h2>
              </div>
              <a
                href="mailto:hello@example.com"
                className={styles.emailLink}
              >
                Email Oscar &rarr;
              </a>
            </div>

            <div
              className={styles.chatThread}
              aria-live="polite"
              aria-label="Record of Truth conversation"
            >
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
                  {msg.reply?.actionLabel && (
                    <button
                      type="button"
                      className={styles.chatActionBtn}
                      onClick={() => {
                        if (msg.reply) handleReplyAction(msg.reply);
                      }}
                    >
                      {msg.reply.actionLabel} &rarr;
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className={styles.quickPrompts}>
              <button
                type="button"
                className={styles.quickPromptBtn}
                onClick={() =>
                  sendContactMessage(
                    "Can I paste a job description to see if Oscar is a good fit?",
                  )
                }
              >
                Check JD fit
              </button>
              <button
                type="button"
                className={styles.quickPromptBtn}
                onClick={() =>
                  sendContactMessage("Can you share Oscar’s resume?")
                }
              >
                Get resume
              </button>
              <button
                type="button"
                className={styles.quickPromptBtn}
                onClick={() =>
                  sendContactMessage(
                    "Tell me a deeper story behind Unified Queue.",
                  )
                }
              >
                Project deep dive
              </button>
              <button
                type="button"
                className={styles.quickPromptBtn}
                onClick={() =>
                  sendContactMessage(
                    "How does Oscar’s Record of Truth methodology work?",
                  )
                }
              >
                Methodology
              </button>
            </div>

            <form
              className={styles.contactForm}
              onSubmit={handleContactSubmit}
            >
              <input
                type="text"
                className={styles.contactInput}
                value={contactInput}
                onChange={(event) => setContactInput(event.target.value)}
                placeholder="Ask anything, request a resume, or paste a job description…"
                aria-label="Ask Oscar's Record of Truth AI"
              />
              <button type="submit" className={styles.contactSubmit}>
                Send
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
          <div className={styles.footerLinks}>
            <a href="mailto:hello@example.com" className={styles.footerLink}>
              Email
            </a>
            <Link href="/labs" className={styles.footerLink}>
              All Labs
            </Link>
          </div>
        </div>
      </footer>

      {/* Sleek Swiss Project Modal */}
      {activeProject && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setActiveProject(null)}
        >
          <article
            className={styles.projectModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="studio-project-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.modalKicker}>
                  {activeProject.index} &middot; {activeProject.category}{" "}
                  &middot; {activeProject.year}
                </p>
                <h2
                  id="studio-project-modal-title"
                  className={styles.modalTitle}
                >
                  {activeProject.shortLabel} &mdash; {activeProject.title}
                </h2>
                <p className={styles.modalRole}>{activeProject.role}</p>
              </div>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setActiveProject(null)}
              >
                Close
              </button>
            </header>

            <div className={styles.beforeAfterGrid}>
              <div className={styles.baBlock}>
                <span className={styles.baLabel}>Before</span>
                <p className={styles.baText}>{activeProject.before}</p>
              </div>
              <div className={styles.baBlock}>
                <span className={styles.baLabel}>After</span>
                <p className={styles.baText}>{activeProject.after}</p>
              </div>
            </div>

            <div className={styles.loopBox}>
              <span className={styles.loopTitle}>Record of Truth Loop</span>
              <div className={styles.loopGrid}>
                <div>
                  <span className={styles.loopLabel}>Context In</span>
                  <p className={styles.loopText}>
                    {activeProject.recordLoop.contextIn}
                  </p>
                </div>
                <div>
                  <span className={styles.loopLabel}>Learnings Back</span>
                  <p className={styles.loopText}>
                    {activeProject.recordLoop.learningsBack}
                  </p>
                </div>
              </div>
            </div>

            <p className={styles.modalOutcome}>
              <strong>Outcome:</strong> {activeProject.outcome}
            </p>

            <footer className={styles.modalFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${activeProject.slug}`}
                className={styles.modalPrimaryLink}
              >
                Read full case study &rarr;
              </Link>
              <button
                type="button"
                className={styles.modalSecondaryBtn}
                onClick={() => openFloatingWithPrompt(activeProject.aiPrompt)}
              >
                Ask AI
              </button>
            </footer>
          </article>
        </div>
      )}

      {/* Slide-Out Projects Drawer */}
      {isDrawerOpen && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setIsDrawerOpen(false)}
        >
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="All 8 projects"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.drawerHeader}>
              <span className={styles.monoIndex}>
                PROJECTS &middot; {STUDIO_PROJECTS.length}
              </span>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setIsDrawerOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.drawerList}>
              {STUDIO_PROJECTS.map((project) => (
                <button
                  key={project.slug}
                  type="button"
                  className={styles.drawerItem}
                  onClick={() => {
                    setIsDrawerOpen(false);
                    setActiveProject(project);
                  }}
                >
                  <span className={styles.monoIndex}>{project.index}</span>
                  <div className={styles.drawerItemBody}>
                    <span className={styles.drawerItemShort}>
                      {project.shortLabel}
                    </span>
                    <span className={styles.drawerItemTitle}>
                      {project.title}
                    </span>
                  </div>
                  <span className={styles.monoYear}>{project.year}</span>
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Hideable Floating Chat Launcher & Panel */}
      {!isFloatingOpen && !isLauncherHidden && (
        <div className={styles.floatingLauncherWrap}>
          <button
            type="button"
            className={styles.floatingLauncher}
            onClick={() => {
              setIsFloatingOpen(true);
              setTimeout(() => floatingInputRef.current?.focus(), 60);
            }}
          >
            <span className={styles.launcherDot} aria-hidden="true" />
            <span>Ask AI</span>
          </button>
          <button
            type="button"
            className={styles.launcherHideBtn}
            onClick={() => setIsLauncherHidden(true)}
            aria-label="Hide AI chat launcher"
            title="Hide launcher"
          >
            &times;
          </button>
        </div>
      )}

      {!isFloatingOpen && isLauncherHidden && (
        <button
          type="button"
          className={styles.launcherRestoreBtn}
          onClick={() => setIsLauncherHidden(false)}
          aria-label="Show AI chat launcher"
        >
          AI
        </button>
      )}

      {isFloatingOpen && (
        <section
          className={styles.floatingPanel}
          role="dialog"
          aria-label="Record of Truth AI Assistant"
        >
          <header className={styles.floatingHeader}>
            <div>
              <span className={styles.floatingKicker}>RECORD OF TRUTH</span>
              <h2 className={styles.floatingTitle}>Ask Oscar’s AI</h2>
            </div>
            <div className={styles.floatingHeaderBtns}>
              <button
                type="button"
                className={styles.floatingIconBtn}
                onClick={() => {
                  setIsFloatingOpen(false);
                  setIsLauncherHidden(true);
                }}
                aria-label="Hide launcher"
                title="Hide launcher"
              >
                Hide
              </button>
              <button
                type="button"
                className={styles.floatingIconBtn}
                onClick={() => setIsFloatingOpen(false)}
                aria-label="Close chat panel"
              >
                &times;
              </button>
            </div>
          </header>

          <div className={styles.floatingThread} aria-live="polite">
            {floatingMessages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.role === "user"
                    ? styles.floatingBubbleUser
                    : styles.floatingBubbleAssistant
                }
              >
                <p className={styles.chatBubbleText}>{msg.text}</p>
                {msg.reply?.actionLabel && (
                  <button
                    type="button"
                    className={styles.chatActionBtn}
                    onClick={() => {
                      if (msg.reply) handleReplyAction(msg.reply);
                    }}
                  >
                    {msg.reply.actionLabel} &rarr;
                  </button>
                )}
              </div>
            ))}
          </div>

          <form
            className={styles.floatingForm}
            onSubmit={handleFloatingSubmit}
          >
            <input
              ref={floatingInputRef}
              type="text"
              className={styles.floatingInput}
              value={floatingInput}
              onChange={(event) => setFloatingInput(event.target.value)}
              placeholder="Ask about projects, JD fit, resume…"
              aria-label="Message Oscar's Record of Truth AI"
            />
            <button type="submit" className={styles.floatingSubmit}>
              &rarr;
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
