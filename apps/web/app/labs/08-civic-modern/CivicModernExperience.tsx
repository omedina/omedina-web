"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CIVIC_CAPABILITIES,
  CIVIC_CAREER_RECORD,
  CIVIC_ENGAGEMENT_TRACKS,
  CIVIC_METRICS,
  CIVIC_PROJECTS,
  CIVIC_QUICK_PROMPTS,
  CIVIC_QUOTES,
  getCivicProjectBySlug,
  resolveCivicReply,
  type CivicCapabilityId,
  type CivicProject,
  type CivicReply,
} from "./data";
import styles from "./civic-modern.module.css";

interface ChatMessage {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly projectSlug?: string | undefined;
  readonly sectionId?: string | undefined;
  readonly actionLabel?: string | undefined;
}

interface CivicModernExperienceProps {
  readonly fontClassName: string;
}

const INITIAL_ASSISTANT_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Grounded in Oscar’s Record of Truth. Ask about any of the 8 dossiers, request his career summary, or paste a job description to check fit.",
};

export function CivicModernExperience({
  fontClassName,
}: CivicModernExperienceProps) {
  const [ledgerExpanded, setLedgerExpanded] = useState(false);
  const [activeProject, setActiveProject] = useState<CivicProject | null>(null);
  const [dossiersOpen, setDossiersOpen] = useState(false);
  const [capabilityFilter, setCapabilityFilter] = useState<
    CivicCapabilityId | "all"
  >("all");

  // Floating Record of Truth drawer state (hideable)
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [floatingHidden, setFloatingHidden] = useState(false);

  // Shared conversation state between embedded #contact chat and floating drawer
  const [messages, setMessages] = useState<readonly ChatMessage[]>([
    INITIAL_ASSISTANT_MESSAGE,
  ]);
  const [draft, setDraft] = useState("");
  const drawerInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveProject(null);
        setDossiersOpen(false);
        setChatDrawerOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (chatDrawerOpen) {
      const timer = window.setTimeout(() => {
        drawerInputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [chatDrawerOpen]);

  function submitQuery(rawPrompt: string) {
    const cleaned = rawPrompt.trim();
    if (!cleaned) return;

    const reply: CivicReply = resolveCivicReply(cleaned);
    const stamp = Date.now().toString(36);
    setMessages((prev) => [
      ...prev,
      { id: `u-${stamp}`, role: "user", text: cleaned },
      {
        id: `a-${stamp}`,
        role: "assistant",
        text: reply.text,
        projectSlug: reply.projectSlug,
        sectionId: reply.sectionId,
        actionLabel: reply.actionLabel,
      },
    ]);
    setDraft("");
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitQuery(draft);
  }

  function handleChatAction(message: ChatMessage) {
    if (message.projectSlug) {
      const match = getCivicProjectBySlug(message.projectSlug);
      if (match) {
        setChatDrawerOpen(false);
        setDossiersOpen(false);
        setActiveProject(match);
        return;
      }
    }
    if (message.sectionId) {
      setChatDrawerOpen(false);
      const target = document.getElementById(message.sectionId);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function openProjectAskAi(project: CivicProject) {
    setActiveProject(null);
    setDossiersOpen(false);
    setFloatingHidden(false);
    setChatDrawerOpen(true);
    submitQuery(project.aiPrompt);
  }

  function openDossiersFiltered(capability: CivicCapabilityId | "all") {
    setCapabilityFilter(capability);
    setDossiersOpen(true);
  }

  const highlightedProjects = CIVIC_PROJECTS.slice(0, 2);
  const remainingProjects = CIVIC_PROJECTS.slice(2);

  const filteredDrawerProjects =
    capabilityFilter === "all"
      ? CIVIC_PROJECTS
      : CIVIC_PROJECTS.filter((project) =>
          project.capabilities.includes(capabilityFilter),
        );

  const [epsteinQuote, schoenfeldQuote, altmanQuote] = CIVIC_QUOTES;

  return (
    <div className={`${styles.shell} ${fontClassName}`}>
      {/* Full-height 7px architectural oxblood left spine */}
      <div className={styles.spine} aria-hidden="true" />

      {/* Executive Masthead */}
      <header className={styles.masthead}>
        <div className={styles.container}>
          <div className={styles.mastheadInner}>
            <div className={styles.mastheadLeft}>
              <Link href="/labs" className={styles.backLink}>
                ← All Labs
              </Link>
              <span className={styles.mastheadSep} aria-hidden="true" />
              <a href="#top" className={styles.brandMark}>
                OSCAR MEDINA
              </a>
            </div>

            <div className={styles.mastheadRight}>
              <span className={styles.editionStamp}>EXECUTIVE · 2026</span>
              <button
                type="button"
                className={styles.dossiersBtn}
                onClick={() => openDossiersFiltered("all")}
              >
                <span>Dossiers</span>
                <span className={styles.dossiersCount}>08</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero — Asymmetric Editorial Grid matching AFTER */}
        <section className={styles.hero} aria-label="Executive Overview">
          <div className={styles.container}>
            <div className={styles.heroGrid}>
              <div className={styles.heroCopy}>
                <p className={styles.heroEyebrow}>PRINCIPAL PRODUCT &amp; AI</p>
                <h1 className={styles.heroHeadline}>
                  Executive clarity.
                  <br />
                  Hands-on shipping.
                </h1>
                <p className={styles.heroSubcopy}>
                  Ten years bridging product direction, working prototypes, and
                  practical AI systems—for small teams that would rather ship
                  than hold meetings about shipping.
                </p>
              </div>

              <div className={styles.heroPortraitWrap}>
                <Image
                  src="/images/coastal-portrait.jpg"
                  alt="Oscar Medina standing by a window overlooking the coast"
                  fill
                  priority
                  sizes="(max-width: 639px) 46vw, 380px"
                  className={styles.heroPortrait}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3 Oversized Oxblood Proof Metrics */}
        <section
          className={styles.metricsSection}
          aria-label="Key Proof Metrics"
        >
          <div className={styles.container}>
            <div className={styles.metricsBar}>
              {CIVIC_METRICS.map((metric) => (
                <div key={metric.id} className={styles.metricItem}>
                  <p className={styles.metricValue}>{metric.value}</p>
                  <p className={styles.metricCaption}>{metric.caption}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Executive Dossier Ledger + Obsidian Command Bar */}
        <section
          id="ledger"
          className={styles.ledgerSection}
          aria-label="Executive Dossier Ledger"
        >
          <div className={styles.container}>
            <ol className={styles.ledgerList}>
              {highlightedProjects.map((project) => (
                <li key={project.slug} className={styles.ledgerRow}>
                  <button
                    type="button"
                    className={styles.ledgerButton}
                    onClick={() => setActiveProject(project)}
                  >
                    <span className={styles.ledgerIndex}>{project.index}</span>
                    <span className={styles.ledgerContent}>
                      <span className={styles.ledgerTitleRow}>
                        <span className={styles.ledgerTitle}>
                          {project.shortLabel}
                        </span>
                      </span>
                      <span className={styles.ledgerSubtitle}>
                        {project.ledgerLine}
                      </span>
                    </span>
                    <span className={styles.ledgerArrow} aria-hidden="true">
                      →
                    </span>
                  </button>
                </li>
              ))}

              {!ledgerExpanded ? (
                <li className={styles.ledgerRow}>
                  <button
                    type="button"
                    className={styles.ledgerButton}
                    onClick={() => {
                      const aboutEl = document.getElementById("about");
                      aboutEl?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }}
                  >
                    <span className={styles.ledgerIndex}>03</span>
                    <span className={styles.ledgerContent}>
                      <span className={styles.ledgerTitleRow}>
                        <span className={styles.ledgerTitle}>
                          Stand by your work.
                        </span>
                      </span>
                      <span className={styles.ledgerSubtitle}>
                        Humans stay responsible for every ship
                      </span>
                    </span>
                    <span className={styles.ledgerArrow} aria-hidden="true">
                      →
                    </span>
                  </button>
                </li>
              ) : (
                remainingProjects.map((project) => (
                  <li key={project.slug} className={styles.ledgerRow}>
                    <button
                      type="button"
                      className={styles.ledgerButton}
                      onClick={() => setActiveProject(project)}
                    >
                      <span className={styles.ledgerIndex}>
                        {project.index}
                      </span>
                      <span className={styles.ledgerContent}>
                        <span className={styles.ledgerTitleRow}>
                          <span className={styles.ledgerTitle}>
                            {project.shortLabel}
                          </span>
                          <span className={styles.ledgerMetaTag}>
                            {project.category} · {project.year}
                          </span>
                        </span>
                        <span className={styles.ledgerSubtitle}>
                          {project.ledgerLine}
                        </span>
                      </span>
                      <span className={styles.ledgerArrow} aria-hidden="true">
                        →
                      </span>
                    </button>
                  </li>
                ))
              )}
            </ol>

            <div className={styles.ledgerExpandRow}>
              <button
                type="button"
                className={styles.ledgerExpandBtn}
                onClick={() => setLedgerExpanded((prev) => !prev)}
                aria-expanded={ledgerExpanded}
              >
                {ledgerExpanded
                  ? "Collapse to Executive Summary ↑"
                  : "Expand all 08 project dossiers ↓"}
              </button>
              <span className={styles.ledgerCountNote}>
                {ledgerExpanded ? "08 / 08 Dossiers" : "03 Highlights · 08 Total"}
              </span>
            </div>

            <button
              type="button"
              className={styles.commandBar}
              onClick={() => {
                setFloatingHidden(false);
                setChatDrawerOpen(true);
              }}
            >
              <span className={styles.commandBarLabel}>
                Record of Truth · JD Fit &amp; Resume
              </span>
              <span className={styles.commandBarArrow} aria-hidden="true">
                →
              </span>
            </button>
          </div>
        </section>

        {/* Chapter Divider I — David Epstein (Range) */}
        <section className={styles.quoteSection} aria-label="Chapter I Quote">
          <div className={styles.container}>
            <blockquote className={styles.quoteBlock}>
              <p className={styles.quoteChapter}>{epsteinQuote.chapter}</p>
              <p className={styles.quoteText}>{epsteinQuote.text}</p>
              <cite className={styles.quoteCite}>
                {epsteinQuote.author}
                {epsteinQuote.source ? (
                  <>
                    {" · "}
                    <span className={styles.quoteSource}>
                      {epsteinQuote.source}
                    </span>
                  </>
                ) : null}
              </cite>
            </blockquote>
          </div>
        </section>

        {/* Thesis & 4 Capabilities */}
        <section id="capabilities" className={styles.section}>
          <div className={styles.container}>
            <p className={styles.sectionEyebrow}>CAPABILITIES &amp; THESIS</p>
            <h2 className={styles.sectionHeading}>
              The history of computing has been one of abstraction. AI is the
              next level.
            </h2>
            <p className={styles.sectionLead}>
              Good software removes friction between intent and outcome. Each
              capability below connects directly to a living Record of Truth—so
              context compounds instead of resetting every quarter.
            </p>

            <div className={styles.capabilitiesGrid}>
              {CIVIC_CAPABILITIES.map((capability) => {
                const count = CIVIC_PROJECTS.filter((project) =>
                  project.capabilities.includes(capability.id),
                ).length;

                return (
                  <button
                    key={capability.id}
                    type="button"
                    className={styles.capabilityCard}
                    onClick={() => openDossiersFiltered(capability.id)}
                  >
                    <span className={styles.capabilityHeader}>
                      <span className={styles.capabilityIndex}>
                        {capability.index}
                      </span>
                      <span className={styles.capabilityCount}>
                        {count} dossiers →
                      </span>
                    </span>
                    <span className={styles.capabilityTitle}>
                      {capability.title}
                    </span>
                    <span className={styles.capabilitySummary}>
                      {capability.summary}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Chapter Divider II — Teddy Schoenfeld */}
        <section className={styles.quoteSection} aria-label="Chapter II Quote">
          <div className={styles.container}>
            <blockquote className={styles.quoteBlock}>
              <p className={styles.quoteChapter}>{schoenfeldQuote.chapter}</p>
              <p className={styles.quoteText}>{schoenfeldQuote.text}</p>
              <cite className={styles.quoteCite}>{schoenfeldQuote.author}</cite>
            </blockquote>
          </div>
        </section>

        {/* About & Career Record */}
        <section id="about" className={styles.section}>
          <div className={styles.container}>
            <p className={styles.sectionEyebrow}>ABOUT &amp; CAREER RECORD</p>
            <h2 className={styles.sectionHeading}>
              Wide-range product leadership with hands on the keyboard.
            </h2>

            <div className={styles.aboutGrid}>
              <div className={styles.aboutProse}>
                <p>
                  For more than a decade I’ve worked in the space between
                  product direction, interface craft, and engineering
                  execution—helping teams simplify sprawling workflows, cut
                  bloated roadmaps down to what actually matters, and ship v1s
                  on schedule.
                </p>
                <p>
                  Behind my work sits a single Record of Truth: stable structure
                  gives AI clear context, AI handles synthesis and upkeep, and
                  every shipped project feeds reusable patterns back to the
                  center.
                </p>
                <p className={styles.accountabilityLine}>
                  I use AI heavily, and I never blame it when something misses.
                  Stand by your work—humans stay responsible.
                </p>
              </div>

              <ol className={styles.careerList}>
                {CIVIC_CAREER_RECORD.map((entry) => (
                  <li key={entry.period} className={styles.careerItem}>
                    <span className={styles.careerPeriod}>{entry.period}</span>
                    <div>
                      <h3 className={styles.careerRole}>{entry.role}</h3>
                      <p className={styles.careerDetail}>{entry.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Chapter Divider III — Sam Altman */}
        <section className={styles.quoteSection} aria-label="Chapter III Quote">
          <div className={styles.container}>
            <blockquote className={styles.quoteBlock}>
              <p className={styles.quoteChapter}>{altmanQuote.chapter}</p>
              <p className={styles.quoteText}>{altmanQuote.text}</p>
              <cite className={styles.quoteCite}>{altmanQuote.author}</cite>
            </blockquote>
          </div>
        </section>

        {/* Full-time & Advisory */}
        <section id="looking-for" className={styles.section}>
          <div className={styles.container}>
            <p className={styles.sectionEyebrow}>ENGAGEMENT</p>
            <h2 className={styles.sectionHeading}>Full-time &amp; Advisory.</h2>

            <div className={styles.tracksGrid}>
              {CIVIC_ENGAGEMENT_TRACKS.map((track) => (
                <article key={track.id} className={styles.trackColumn}>
                  <p className={styles.trackLabel}>
                    {track.index} · {track.label}
                  </p>
                  <h3 className={styles.trackHeadline}>{track.headline}</h3>
                  <p className={styles.trackSummary}>{track.summary}</p>
                  <ul className={styles.trackBullets}>
                    {track.bullets.map((bullet) => (
                      <li key={bullet} className={styles.trackBullet}>
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Succinct #contact Embedded Record of Truth Chat */}
        <section id="contact" className={styles.contactSection}>
          <div className={styles.container}>
            <div className={styles.contactFrame}>
              <div className={styles.contactHeader}>
                <div>
                  <p className={styles.sectionEyebrow}>
                    CONTACT &amp; RECORD OF TRUTH
                  </p>
                  <h2 className={styles.sectionHeading}>
                    Check role fit or write directly.
                  </h2>
                </div>

                <a
                  href="mailto:hello@example.com?subject=Intro%20for%20Oscar%20Medina"
                  className={styles.emailCta}
                >
                  <span>Email Oscar</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>

              <div className={styles.embeddedChat}>
                <div className={styles.promptChips}>
                  {CIVIC_QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      className={styles.promptChip}
                      onClick={() => submitQuery(prompt)}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                <div
                  className={styles.chatTranscript}
                  aria-live="polite"
                  aria-label="Record of Truth conversation"
                >
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={
                        message.role === "user"
                          ? styles.chatBubbleUser
                          : styles.chatBubbleAssistant
                      }
                    >
                      <div>{message.text}</div>
                      {message.actionLabel ? (
                        <button
                          type="button"
                          className={styles.chatActionBtn}
                          onClick={() => handleChatAction(message)}
                        >
                          {message.actionLabel} →
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>

                <form className={styles.chatForm} onSubmit={handleFormSubmit}>
                  <input
                    type="text"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Ask about a project, resume, or paste a job description…"
                    className={styles.chatInput}
                    aria-label="Ask Oscar’s Record of Truth"
                  />
                  <button type="submit" className={styles.chatSubmit}>
                    Ask →
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Colophon */}
      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerInner}>
            <span>
              © 2026 Oscar Medina · Built with AI. Stood behind by a human.
            </span>
            <nav className={styles.footerLinks} aria-label="Footer navigation">
              <a href="#ledger" className={styles.footerLink}>
                Ledger
              </a>
              <a href="#capabilities" className={styles.footerLink}>
                Capabilities
              </a>
              <a href="#about" className={styles.footerLink}>
                About
              </a>
              <a href="#contact" className={styles.footerLink}>
                Contact
              </a>
              <Link href="/labs" className={styles.footerLink}>
                All Labs
              </Link>
            </nav>
          </div>
        </div>
      </footer>

      {/* Hideable Floating Chat Launcher */}
      {!floatingHidden && !chatDrawerOpen ? (
        <div className={styles.floatingLauncherWrap}>
          <button
            type="button"
            className={styles.floatingLauncherBtn}
            onClick={() => setChatDrawerOpen(true)}
          >
            <span>Record of Truth</span>
            <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            className={styles.floatingDismissBtn}
            onClick={() => setFloatingHidden(true)}
            aria-label="Hide floating Record of Truth button"
            title="Hide"
          >
            ×
          </button>
        </div>
      ) : null}

      {/* Slide-out Dossiers 08 Drawer */}
      {dossiersOpen ? (
        <div
          className={styles.drawerBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="All 08 Executive Dossiers"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setDossiersOpen(false);
            }
          }}
        >
          <div className={styles.drawerPanel}>
            <div className={styles.drawerHeader}>
              <h2 className={styles.drawerTitle}>
                EXECUTIVE DOSSIERS · {filteredDrawerProjects.length} / 08
              </h2>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setDossiersOpen(false)}
              >
                Close
              </button>
            </div>

            <div className={styles.drawerFilters}>
              <button
                type="button"
                className={`${styles.filterPill} ${
                  capabilityFilter === "all" ? styles.filterPillActive : ""
                }`}
                onClick={() => setCapabilityFilter("all")}
              >
                All 08
              </button>
              {CIVIC_CAPABILITIES.map((capability) => (
                <button
                  key={capability.id}
                  type="button"
                  className={`${styles.filterPill} ${
                    capabilityFilter === capability.id
                      ? styles.filterPillActive
                      : ""
                  }`}
                  onClick={() => setCapabilityFilter(capability.id)}
                >
                  {capability.title}
                </button>
              ))}
            </div>

            <div className={styles.drawerBody}>
              <ol className={styles.ledgerList}>
                {filteredDrawerProjects.map((project) => (
                  <li key={project.slug} className={styles.ledgerRow}>
                    <button
                      type="button"
                      className={styles.ledgerButton}
                      onClick={() => {
                        setDossiersOpen(false);
                        setActiveProject(project);
                      }}
                    >
                      <span className={styles.ledgerIndex}>
                        {project.index}
                      </span>
                      <span className={styles.ledgerContent}>
                        <span className={styles.ledgerTitleRow}>
                          <span className={styles.ledgerTitle}>
                            {project.shortLabel}
                          </span>
                          <span className={styles.ledgerMetaTag}>
                            {project.year}
                          </span>
                        </span>
                        <span className={styles.ledgerSubtitle}>
                          {project.ledgerLine}
                        </span>
                      </span>
                      <span className={styles.ledgerArrow} aria-hidden="true">
                        →
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      ) : null}

      {/* Floating Record of Truth Chat Drawer */}
      {chatDrawerOpen ? (
        <div
          className={styles.drawerBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Record of Truth Assistant"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setChatDrawerOpen(false);
            }
          }}
        >
          <div className={styles.drawerPanel}>
            <div className={styles.drawerHeader}>
              <h2 className={styles.drawerTitle}>
                RECORD OF TRUTH · JD FIT &amp; RESUME
              </h2>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setChatDrawerOpen(false)}
              >
                Close
              </button>
            </div>

            <div className={styles.drawerFilters}>
              {CIVIC_QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className={styles.promptChip}
                  onClick={() => submitQuery(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className={styles.drawerChatBody} aria-live="polite">
              {messages.map((message) => (
                <div
                  key={`drawer-${message.id}`}
                  className={
                    message.role === "user"
                      ? styles.chatBubbleUser
                      : styles.chatBubbleAssistant
                  }
                >
                  <div>{message.text}</div>
                  {message.actionLabel ? (
                    <button
                      type="button"
                      className={styles.chatActionBtn}
                      onClick={() => handleChatAction(message)}
                    >
                      {message.actionLabel} →
                    </button>
                  ) : null}
                </div>
              ))}
            </div>

            <div className={styles.drawerChatFooter}>
              <form className={styles.chatForm} onSubmit={handleFormSubmit}>
                <input
                  ref={drawerInputRef}
                  type="text"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Paste a JD, ask about a dossier, or resume…"
                  className={styles.chatInput}
                  aria-label="Ask Record of Truth in drawer"
                />
                <button type="submit" className={styles.chatSubmit}>
                  Ask →
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      {/* Sharp Zero-Radius Executive Dossier Modal */}
      {activeProject ? (
        <div
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeProject.shortLabel} Dossier`}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setActiveProject(null);
            }
          }}
        >
          <div className={styles.modalPanel}>
            <div className={styles.modalTop}>
              <div>
                <p className={styles.modalEyebrow}>
                  DOSSIER {activeProject.index} · {activeProject.category} ·{" "}
                  {activeProject.year}
                </p>
                <h2 className={styles.modalTitle}>
                  {activeProject.shortLabel} — {activeProject.title}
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
            </div>

            <div className={styles.modalBody}>
              <div className={styles.outcomeBox}>
                <p className={styles.dossierLabel}>OUTCOME</p>
                <p className={styles.outcomeText}>{activeProject.outcome}</p>
              </div>

              <div className={styles.dossierGrid}>
                <div className={styles.dossierBlock}>
                  <p className={styles.dossierLabel}>BEFORE</p>
                  <p className={styles.dossierText}>{activeProject.before}</p>
                </div>
                <div className={styles.dossierBlock}>
                  <p className={styles.dossierLabel}>AFTER</p>
                  <p className={styles.dossierText}>{activeProject.after}</p>
                </div>
              </div>

              <div className={styles.dossierGrid}>
                <div className={styles.dossierBlock}>
                  <p className={styles.dossierLabel}>CONTEXT IN</p>
                  <p className={styles.dossierText}>
                    {activeProject.recordLoop.contextIn}
                  </p>
                </div>
                <div className={styles.dossierBlock}>
                  <p className={styles.dossierLabel}>LEARNINGS BACK</p>
                  <p className={styles.dossierText}>
                    {activeProject.recordLoop.learningsBack}
                  </p>
                </div>
              </div>
            </div>

            <div className={styles.modalActions}>
              <Link
                href={`/labs/01-warm-editorial/projects/${activeProject.slug}`}
                className={styles.primaryActionLink}
              >
                <span>Read full case study</span>
                <span aria-hidden="true">→</span>
              </Link>
              <button
                type="button"
                className={styles.secondaryActionBtn}
                onClick={() => openProjectAskAi(activeProject)}
              >
                Ask AI
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
