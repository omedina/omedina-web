"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  CAREER_SNAPSHOT,
  QUICK_CHIPS,
  SPLIT_CAPABILITIES,
  SPLIT_PROJECTS,
  SPLIT_QUOTES,
  resolveSplitReply,
  type SplitCapabilityId,
  type SplitChatAction,
  type SplitProject,
} from "./data";
import styles from "./split-portrait.module.css";

interface SplitPortraitExperienceProps {
  fontClassName: string;
}

interface ChatMessage {
  readonly id: number;
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly action?: SplitChatAction;
}

export function SplitPortraitExperience({
  fontClassName,
}: SplitPortraitExperienceProps) {
  const [activeSlug, setActiveSlug] = useState<string>(
    SPLIT_PROJECTS[0]?.slug ?? "meridian-workspace",
  );
  const [modalProject, setModalProject] = useState<SplitProject | null>(null);
  const [selectedCapability, setSelectedCapability] =
    useState<SplitCapabilityId | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [floatingDraft, setFloatingDraft] = useState("");
  const [isDockVisible, setIsDockVisible] = useState(true);
  const [isLauncherDismissed, setIsLauncherDismissed] = useState(false);
  const [isFloatingOpen, setIsFloatingOpen] = useState(false);

  const dockRef = useRef<HTMLDivElement | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const floatingEndRef = useRef<HTMLDivElement | null>(null);
  const messageIdRef = useRef(1);

  const filteredProjects = useMemo(() => {
    if (!selectedCapability) return SPLIT_PROJECTS;
    return SPLIT_PROJECTS.filter((project) =>
      project.capabilities.includes(selectedCapability),
    );
  }, [selectedCapability]);

  useEffect(() => {
    const target = dockRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsDockVisible(entry.isIntersecting);
      },
      { threshold: 0.12 },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!modalProject && !isFloatingOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModalProject(null);
        setIsFloatingOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalProject, isFloatingOpen]);

  useEffect(() => {
    if (messages.length === 0) return;
    threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    floatingEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages]);

  const sendMessage = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const reply = resolveSplitReply(trimmed);
    const userId = messageIdRef.current++;
    const assistantId = messageIdRef.current++;

    setMessages((prev) => [
      ...prev,
      { id: userId, role: "user", text: trimmed },
      {
        id: assistantId,
        role: "assistant",
        text: reply.text,
        ...(reply.action ? { action: reply.action } : {}),
      },
    ]);
  }, []);

  const handleDockSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    sendMessage(draft);
    setDraft("");
  };

  const handleFloatingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!floatingDraft.trim()) return;
    sendMessage(floatingDraft);
    setFloatingDraft("");
  };

  const handleOpenProject = useCallback((project: SplitProject) => {
    setActiveSlug(project.slug);
    setModalProject(project);
  }, []);

  const handleChatAction = useCallback((action: SplitChatAction) => {
    if (action.projectSlug) {
      const target = SPLIT_PROJECTS.find((p) => p.slug === action.projectSlug);
      if (target) {
        setActiveSlug(target.slug);
        setModalProject(target);
        setIsFloatingOpen(false);
      }
      return;
    }

    if (action.sectionId) {
      setIsFloatingOpen(false);
      document
        .getElementById(action.sectionId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleAskAboutProject = useCallback(
    (project: SplitProject) => {
      setModalProject(null);
      sendMessage(`Tell me more about ${project.shortLabel}.`);
      if (!isDockVisible) {
        setIsLauncherDismissed(false);
        setIsFloatingOpen(true);
      } else {
        dockRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    },
    [isDockVisible, sendMessage],
  );

  const showFloatingLauncher = !isDockVisible && !isLauncherDismissed;

  const epsteinQuote = SPLIT_QUOTES.epstein;
  const schoenfeldQuote = SPLIT_QUOTES.schoenfeld;
  const altmanQuote = SPLIT_QUOTES.altman;

  return (
    <div className={`${styles.pageShell} ${fontClassName}`}>
      <div className={styles.splitLayout}>
        {/* Left / Top Full-Bleed Portrait */}
        <aside className={styles.portraitPane} aria-label="Oscar Medina portrait">
          <div className={styles.portraitMedia}>
            <Image
              src="/images/coastal-portrait.jpg"
              alt="Sunlit portrait of Oscar Medina beside studio windows"
              fill
              priority
              sizes="(max-width: 959px) 100vw, 50vw"
              className={styles.portraitImage}
            />
            <div className={styles.portraitScrim} aria-hidden="true" />
          </div>

          <div className={styles.portraitTopBar}>
            <Link href="/labs" className={styles.backLink}>
              &larr; All Labs
            </Link>
            <span className={styles.labBadge}>10 / 10 &middot; Split Portrait</span>
          </div>

          <div className={styles.portraitOverlay}>
            <h1 className={styles.heroHeadline}>
              Oscar Medina &mdash; One person, one living system.
            </h1>

            <nav className={styles.desktopNav} aria-label="Section navigation">
              <a href="#sheet" className={styles.desktopNavLink}>
                Work
              </a>
              <a href="#capabilities" className={styles.desktopNavLink}>
                Capabilities
              </a>
              <a href="#about" className={styles.desktopNavLink}>
                About
              </a>
              <a href="#next-chapter" className={styles.desktopNavLink}>
                Contact
              </a>
            </nav>
          </div>
        </aside>

        {/* Right / Bottom Rising Warm-Linen Interactive Sheet */}
        <main id="sheet" className={styles.sheetColumn}>
          <section className={styles.risingSheet} aria-label="Interactive portfolio sheet">
            <div className={styles.handleWrap} aria-hidden="true">
              <span className={styles.handleBar} />
            </div>

            {/* Horizontal 8-Project Chapter Pill Rail */}
            <div
              className={styles.chapterRail}
              role="region"
              aria-label="Shipped projects"
            >
              {SPLIT_PROJECTS.map((project) => {
                const isActive = project.slug === activeSlug;
                return (
                  <button
                    key={project.slug}
                    type="button"
                    className={`${styles.chapterPill} ${
                      isActive ? styles.chapterPillActive : ""
                    }`}
                    onClick={() => handleOpenProject(project)}
                    aria-label={`Open ${project.index} ${project.shortLabel}`}
                  >
                    <span className={styles.chapterIndex}>{project.index}</span>
                    <span>{project.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Editorial Thesis */}
            <header className={styles.thesisBlock}>
              <h2 className={styles.thesisHeadline}>Stand by your work.</h2>
              <p className={styles.thesisSub}>
                Humans stay responsible for every ship.
              </p>
            </header>

            {/* Bespoke Dark-Espresso Live Record of Truth Chat Dock */}
            <div ref={dockRef} className={styles.chatDock}>
              <div className={styles.chipRow}>
                {QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    className={styles.dockChip}
                    onClick={() => sendMessage(chip.prompt)}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {messages.length > 0 && (
                <div
                  className={styles.dockThread}
                  aria-live="polite"
                  aria-label="Record of Truth conversation"
                >
                  <div className={styles.dockThreadHeader}>
                    <span className={styles.dockThreadTag}>
                      Record of Truth &middot; Live
                    </span>
                    <button
                      type="button"
                      className={styles.dockClearBtn}
                      onClick={() => setMessages([])}
                    >
                      Clear
                    </button>
                  </div>

                  <div className={styles.dockMessages}>
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={
                          msg.role === "user"
                            ? styles.dockBubbleUser
                            : styles.dockBubbleAssistant
                        }
                      >
                        <p className={styles.dockBubbleText}>{msg.text}</p>
                        {msg.action && (
                          <button
                            type="button"
                            className={styles.dockActionBtn}
                            onClick={() => handleChatAction(msg.action!)}
                          >
                            {msg.action.label} &rarr;
                          </button>
                        )}
                      </div>
                    ))}
                    <div ref={threadEndRef} />
                  </div>
                </div>
              )}

              <div className={styles.dockDivider} aria-hidden="true" />

              <form className={styles.dockForm} onSubmit={handleDockSubmit}>
                <input
                  type="text"
                  className={styles.dockInput}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Ask Oscar’s Record of Truth..."
                  aria-label="Ask Oscar's Record of Truth"
                />
                <button
                  type="submit"
                  className={styles.dockSendBtn}
                  aria-label="Send question"
                >
                  &rarr;
                </button>
              </form>
            </div>
          </section>

          {/* Editorial Content Flow */}
          <div className={styles.editorialBody}>
            {/* Quote 1 — David Epstein */}
            <figure className={styles.quoteBlock}>
              <blockquote className={styles.quoteText}>
                {epsteinQuote.text}
              </blockquote>
              <figcaption className={styles.quoteCite}>
                &mdash; {epsteinQuote.author},{" "}
                <em>{epsteinQuote.source}</em>
              </figcaption>
            </figure>

            {/* Capabilities */}
            <section id="capabilities" className={styles.sectionBlock}>
              <p className={styles.sectionKicker}>
                <span className={styles.monoNum}>01</span> &middot; Capabilities
              </p>
              <h2 className={styles.sectionHeading}>
                The history of computing has been one of abstraction.{" "}
                <em className={styles.italicAccent}>AI is the next level.</em>
              </h2>
              <p className={styles.sectionLead}>
                It lets you zoom out and go wide. Select any capability to
                inspect the shipped projects that back it up.
              </p>

              <div className={styles.capabilityGrid}>
                {SPLIT_CAPABILITIES.map((cap) => {
                  const isSelected = selectedCapability === cap.id;
                  const count = SPLIT_PROJECTS.filter((p) =>
                    p.capabilities.includes(cap.id),
                  ).length;
                  return (
                    <button
                      key={cap.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={`${styles.capabilityCard} ${
                        isSelected ? styles.capabilityCardActive : ""
                      }`}
                      onClick={() =>
                        setSelectedCapability((prev) =>
                          prev === cap.id ? null : cap.id,
                        )
                      }
                    >
                      <div className={styles.capabilityTop}>
                        <span className={styles.monoNum}>{cap.index}</span>
                        <span className={styles.capabilityCount}>
                          {count} projects
                        </span>
                      </div>
                      <h3 className={styles.capabilityTitle}>{cap.title}</h3>
                      <p className={styles.capabilitySummary}>{cap.summary}</p>
                    </button>
                  );
                })}
              </div>

              <div className={styles.filteredStrip}>
                <div className={styles.filteredHeader}>
                  <span className={styles.filteredLabel}>
                    {selectedCapability
                      ? `Showing ${filteredProjects.length} matching projects`
                      : `All ${SPLIT_PROJECTS.length} shipped chapters`}
                  </span>
                  {selectedCapability && (
                    <button
                      type="button"
                      className={styles.filteredReset}
                      onClick={() => setSelectedCapability(null)}
                    >
                      Show all
                    </button>
                  )}
                </div>
                <div className={styles.filteredPills}>
                  {filteredProjects.map((project) => (
                    <button
                      key={project.slug}
                      type="button"
                      className={styles.filteredPill}
                      onClick={() => handleOpenProject(project)}
                    >
                      <span className={styles.monoNum}>{project.index}</span>
                      <span>{project.shortLabel}</span>
                      <span className={styles.filteredArrow}>&nearr;</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Quote 2 — Teddy Schoenfeld */}
            <figure className={styles.quoteBlock}>
              <blockquote className={styles.quoteText}>
                {schoenfeldQuote.text}
              </blockquote>
              <figcaption className={styles.quoteCite}>
                &mdash; {schoenfeldQuote.author}
              </figcaption>
            </figure>

            {/* About & Career Snapshot */}
            <section id="about" className={styles.sectionBlock}>
              <p className={styles.sectionKicker}>
                <span className={styles.monoNum}>02</span> &middot; About
              </p>
              <h2 className={styles.sectionHeading}>A bit about me</h2>

              <div className={styles.aboutCopy}>
                <p className={styles.aboutLead}>
                  I’m Oscar Medina. I’ve spent the last decade helping teams
                  turn messy, open-ended problems into simple software people
                  actually like using.
                </p>
                <p className={styles.aboutParagraph}>
                  I work close to the product—talking to users, prototyping
                  early, and building clean systems that make hard work feel
                  calm. Most of my best work happens in the overlap between
                  product direction, design, and engineering.
                </p>
                <p className={styles.aboutParagraph}>
                  I use AI heavily, and I never blame it when something misses.
                  Stand by your work&mdash;humans stay responsible.
                </p>
              </div>

              <div className={styles.careerList} aria-label="Career snapshot">
                {CAREER_SNAPSHOT.map((entry) => (
                  <div key={entry.period} className={styles.careerRow}>
                    <span className={styles.careerPeriod}>{entry.period}</span>
                    <div>
                      <h3 className={styles.careerRole}>{entry.role}</h3>
                      <p className={styles.careerDetail}>{entry.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Quote 3 — Sam Altman */}
            <figure className={styles.quoteBlock}>
              <blockquote className={styles.quoteText}>
                {altmanQuote.text}
              </blockquote>
              <figcaption className={styles.quoteCite}>
                &mdash; {altmanQuote.author}
              </figcaption>
            </figure>

            {/* Next Chapter: Full-time & Advisory + Direct Email */}
            <section id="next-chapter" className={styles.sectionBlock}>
              <p className={styles.sectionKicker}>
                <span className={styles.monoNum}>03</span> &middot; Next Chapter
              </p>
              <h2 className={styles.sectionHeading}>
                Full-time &amp; Advisory
              </h2>

              <div className={styles.lanesGrid}>
                <article className={styles.laneCard}>
                  <span className={styles.laneTag}>Full-time</span>
                  <h3 className={styles.laneTitle}>Senior / Lead Roles</h3>
                  <p className={styles.laneText}>
                    Small, high-trust teams where I can set product direction,
                    prototype hands-on, and ship without layers of politics.
                  </p>
                </article>

                <article className={styles.laneCard}>
                  <span className={styles.laneTag}>Advisory</span>
                  <h3 className={styles.laneTitle}>Focused Sprints</h3>
                  <p className={styles.laneText}>
                    Short engagements for 0-to-1 builds, workflow redesigns, or
                    setting up practical AI systems for your team.
                  </p>
                </article>
              </div>

              <div className={styles.contactStrip}>
                <div>
                  <p className={styles.contactPrompt}>
                    Have a role, problem, or sprint in mind?
                  </p>
                  <p className={styles.contactSub}>
                    US-based (Remote or Hybrid) &middot; Resume ready on request.
                  </p>
                </div>
                <a
                  href="mailto:hello@example.com"
                  className={styles.emailCta}
                >
                  Email Oscar &rarr;
                </a>
              </div>
            </section>

            {/* Footer Colophon */}
            <footer className={styles.footer}>
              <p className={styles.colophon}>
                &copy; 2026 Oscar Medina &middot; Built with AI. Stood behind by
                a human.
              </p>
              <div className={styles.footerLinks}>
                <a href="mailto:hello@example.com" className={styles.footerLink}>
                  Email
                </a>
                <Link href="/labs" className={styles.footerLink}>
                  All Labs
                </Link>
              </div>
            </footer>
          </div>
        </main>
      </div>

      {/* Split-Editorial Project Modal */}
      {modalProject && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setModalProject(null)}
        >
          <section
            className={styles.projectModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="split-project-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.modalLeft}>
              <div className={styles.modalMetaRow}>
                <span className={styles.modalIndex}>
                  CHAPTER {modalProject.index}
                </span>
                <span className={styles.modalMeta}>
                  {modalProject.category} &middot; {modalProject.year}
                </span>
              </div>

              <h2
                id="split-project-modal-title"
                className={styles.modalTitle}
              >
                {modalProject.title}
              </h2>
              <p className={styles.modalRole}>{modalProject.role}</p>
              <p className={styles.modalSummary}>{modalProject.summary}</p>

              <div className={styles.modalOutcomeBox}>
                <span className={styles.modalOutcomeLabel}>Outcome</span>
                <p className={styles.modalOutcomeText}>
                  {modalProject.outcome}
                </p>
              </div>

              <div className={styles.modalLeftActions}>
                <Link
                  href={`/labs/01-warm-editorial/projects/${modalProject.slug}`}
                  className={styles.modalCaseLink}
                >
                  Read full case study &rarr;
                </Link>
                <button
                  type="button"
                  className={styles.modalAskBtn}
                  onClick={() => handleAskAboutProject(modalProject)}
                >
                  Ask Record of Truth
                </button>
              </div>
            </div>

            <div className={styles.modalRight}>
              <div className={styles.modalRightTop}>
                <span className={styles.modalShortLabel}>
                  {modalProject.shortLabel}
                </span>
                <button
                  type="button"
                  className={styles.modalCloseBtn}
                  onClick={() => setModalProject(null)}
                  aria-label="Close project details"
                >
                  &times;
                </button>
              </div>

              <div className={styles.beforeAfterGrid}>
                <div className={styles.beforeAfterCard}>
                  <span className={styles.baLabel}>Before</span>
                  <p className={styles.baText}>{modalProject.before}</p>
                </div>
                <div className={styles.beforeAfterCard}>
                  <span className={styles.baLabel}>After</span>
                  <p className={styles.baText}>{modalProject.after}</p>
                </div>
              </div>

              <div className={styles.ownedBlock}>
                <h3 className={styles.ownedHeading}>What Oscar owned</h3>
                <ul className={styles.ownedList}>
                  {modalProject.owned.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.loopBlock}>
                <span className={styles.baLabel}>Living System Loop</span>
                <p className={styles.loopText}>{modalProject.systemLoop}</p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Hideable Floating Chat Launcher & Mini Drawer when scrolled past main dock */}
      {showFloatingLauncher && !isFloatingOpen && (
        <div className={styles.floatingLauncherWrap}>
          <button
            type="button"
            className={styles.floatingLauncherBtn}
            onClick={() => setIsFloatingOpen(true)}
          >
            <span className={styles.floatingDot} aria-hidden="true" />
            <span>Ask Record of Truth</span>
          </button>
          <button
            type="button"
            className={styles.floatingHideBtn}
            onClick={() => setIsLauncherDismissed(true)}
            aria-label="Hide floating chat launcher"
          >
            &times;
          </button>
        </div>
      )}

      {isFloatingOpen && (
        <aside
          className={styles.floatingDrawer}
          aria-label="Floating Record of Truth chat"
        >
          <div className={styles.floatingHeader}>
            <div>
              <p className={styles.floatingEyebrow}>Record of Truth</p>
              <p className={styles.floatingTitle}>Ask Oscar’s system</p>
            </div>
            <button
              type="button"
              className={styles.floatingCloseBtn}
              onClick={() => setIsFloatingOpen(false)}
              aria-label="Close floating chat"
            >
              &times;
            </button>
          </div>

          <div className={styles.floatingChips}>
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip.label}
                type="button"
                className={styles.dockChip}
                onClick={() => sendMessage(chip.prompt)}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className={styles.floatingMessages} aria-live="polite">
            {messages.length === 0 ? (
              <p className={styles.floatingEmpty}>
                Ask about any of the 8 projects, request Oscar’s resume, or
                paste a job description to check fit.
              </p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === "user"
                      ? styles.dockBubbleUser
                      : styles.dockBubbleAssistant
                  }
                >
                  <p className={styles.dockBubbleText}>{msg.text}</p>
                  {msg.action && (
                    <button
                      type="button"
                      className={styles.dockActionBtn}
                      onClick={() => handleChatAction(msg.action!)}
                    >
                      {msg.action.label} &rarr;
                    </button>
                  )}
                </div>
              ))
            )}
            <div ref={floatingEndRef} />
          </div>

          <form
            className={styles.floatingForm}
            onSubmit={handleFloatingSubmit}
          >
            <input
              type="text"
              className={styles.dockInput}
              value={floatingDraft}
              onChange={(event) => setFloatingDraft(event.target.value)}
              placeholder="Ask Oscar’s Record of Truth..."
              aria-label="Ask Oscar's Record of Truth"
            />
            <button
              type="submit"
              className={styles.dockSendBtn}
              aria-label="Send question"
            >
              &rarr;
            </button>
          </form>
        </aside>
      )}
    </div>
  );
}
