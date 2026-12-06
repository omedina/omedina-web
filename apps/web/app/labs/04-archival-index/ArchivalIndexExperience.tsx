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
import { ArchivalVitrine } from "./ArchivalVitrine";
import {
  ARCHIVAL_CAPABILITIES,
  ARCHIVAL_PROJECTS,
  ARCHIVAL_QUOTES,
  ARCHIVE_QUICK_PROMPTS,
  CAREER_LEDGER,
  resolveArchiveReply,
  type ArchivalCapabilityId,
  type ArchivalProject,
  type ArchiveReply,
} from "./data";
import styles from "./archival-index.module.css";

interface ArchivalIndexExperienceProps {
  readonly fontClassName: string;
}

interface ChatMessage {
  readonly id: number;
  readonly role: "archive" | "visitor";
  readonly text: string;
  readonly action?: ArchiveReply["action"];
}

const INITIAL_ARCHIVE_MESSAGE: ChatMessage = {
  id: 1,
  role: "archive",
  text: "I’m Oscar’s Record of Truth—grounded in the wiki behind all 8 exhibition plates. Ask about any project, grab his resume, or paste a job description to check fit.",
};

export function ArchivalIndexExperience({
  fontClassName,
}: ArchivalIndexExperienceProps) {
  const [selectedCapability, setSelectedCapability] =
    useState<ArchivalCapabilityId | null>(null);
  const [activeProject, setActiveProject] = useState<ArchivalProject | null>(
    null,
  );
  const [isIndexDrawerOpen, setIsIndexDrawerOpen] = useState(false);

  // Embedded #contact archive chat state
  const [embeddedMessages, setEmbeddedMessages] = useState<
    readonly ChatMessage[]
  >([INITIAL_ARCHIVE_MESSAGE]);
  const [embeddedInput, setEmbeddedInput] = useState("");
  const embeddedInputRef = useRef<HTMLInputElement | null>(null);

  // Hideable floating Record of Truth drawer state
  const [isFloatingOpen, setIsFloatingOpen] = useState(false);
  const [isFloatingHidden, setIsFloatingHidden] = useState(false);
  const [floatingMessages, setFloatingMessages] = useState<
    readonly ChatMessage[]
  >([INITIAL_ARCHIVE_MESSAGE]);
  const [floatingInput, setFloatingInput] = useState("");
  const floatingInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isIndexDrawerOpen && !isFloatingOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsIndexDrawerOpen(false);
        setIsFloatingOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isIndexDrawerOpen, isFloatingOpen]);

  const sendEmbeddedQuery = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const reply = resolveArchiveReply(trimmed);
    const stamp = Date.now();
    setEmbeddedMessages((prev) => [
      ...prev,
      { id: stamp, role: "visitor", text: trimmed },
      {
        id: stamp + 1,
        role: "archive",
        text: reply.text,
        action: reply.action,
      },
    ]);
  }, []);

  const sendFloatingQuery = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const reply = resolveArchiveReply(trimmed);
    const stamp = Date.now();
    setFloatingMessages((prev) => [
      ...prev,
      { id: stamp, role: "visitor", text: trimmed },
      {
        id: stamp + 1,
        role: "archive",
        text: reply.text,
        action: reply.action,
      },
    ]);
  }, []);

  const handleEmbeddedSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!embeddedInput.trim()) return;
    sendEmbeddedQuery(embeddedInput);
    setEmbeddedInput("");
  };

  const handleFloatingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!floatingInput.trim()) return;
    sendFloatingQuery(floatingInput);
    setFloatingInput("");
  };

  const handleCommandPillClick = useCallback(() => {
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => {
        embeddedInputRef.current?.focus({ preventScroll: true });
      }, 450);
    } else {
      setIsFloatingHidden(false);
      setIsFloatingOpen(true);
    }
  }, []);

  const handleQueryProject = useCallback(
    (project: ArchivalProject) => {
      setIsFloatingHidden(false);
      setIsFloatingOpen(true);
      sendFloatingQuery(project.queryPrompt);
      window.setTimeout(() => {
        floatingInputRef.current?.focus();
      }, 120);
    },
    [sendFloatingQuery],
  );

  const handleReplyAction = useCallback(
    (action: NonNullable<ArchiveReply["action"]>) => {
      if (action.projectSlug) {
        const match = ARCHIVAL_PROJECTS.find(
          (item) => item.slug === action.projectSlug,
        );
        if (match) {
          setIsFloatingOpen(false);
          setActiveProject(match);
          return;
        }
      }
      if (action.sectionId) {
        setIsFloatingOpen(false);
        const sectionEl = document.getElementById(action.sectionId);
        sectionEl?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [],
  );

  const handleCapabilityToggle = useCallback((capId: ArchivalCapabilityId) => {
    setSelectedCapability((current) => {
      const next = current === capId ? null : capId;
      if (next) {
        document
          .getElementById("vitrine")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return next;
    });
  }, []);

  return (
    <div className={`${styles.page} ${fontClassName}`}>
      {/* Subtle architectural travertine wall backdrop */}
      <div className={styles.travertineGrid} aria-hidden="true" />

      {/* Top Catalog Bar */}
      <header className={styles.catalogBar}>
        <div className={styles.catalogBarInner}>
          <Link href="/labs" className={styles.catalogBackLink}>
            &larr; All Labs
          </Link>

          <span className={styles.catalogCode}>CAT. 04 / 10</span>

          <button
            type="button"
            className={styles.indexTrigger}
            onClick={() => setIsIndexDrawerOpen(true)}
            aria-expanded={isIndexDrawerOpen}
          >
            Index <span className={styles.indexCount}>08</span>
          </button>
        </div>
      </header>

      <main className={styles.main}>
        {/* Hero — Matching Approved BEFORE Design */}
        <section className={styles.heroSection} aria-label="Introduction">
          <div className={styles.heroRow}>
            <div className={styles.heroTitleCol}>
              <h1 className={styles.heroDisplayName}>
                <span className={styles.heroNameLine}>Oscar</span>
                <span className={styles.heroNameLine}>Medina</span>
              </h1>
            </div>

            <figure className={styles.heroPortraitFrame}>
              <Image
                src="/images/archival-portrait.jpg"
                alt="Warm monochrome portrait of Oscar Medina"
                width={280}
                height={340}
                priority
                className={styles.heroPortraitImg}
              />
            </figure>
          </div>

          {selectedCapability ? (
            <div className={styles.activeFilterPillRow}>
              <span className={styles.activeFilterLabel}>
                Highlighting plates for:{" "}
                <strong>
                  {
                    ARCHIVAL_CAPABILITIES.find(
                      (c) => c.id === selectedCapability,
                    )?.title
                  }
                </strong>
              </span>
              <button
                type="button"
                className={styles.clearFilterBtn}
                onClick={() => setSelectedCapability(null)}
              >
                Clear filter &times;
              </button>
            </div>
          ) : null}

          {/* 3D-Angled Obsidian-and-Brushed-Bronze Glass Exhibition Strip */}
          <ArchivalVitrine
            selectedCapability={selectedCapability}
            activeProject={activeProject}
            onSelectProject={setActiveProject}
            onQueryProject={handleQueryProject}
          />

          {/* Full-Width Obsidian & Brushed-Bronze Command Pill */}
          <div className={styles.commandPillWrap}>
            <button
              type="button"
              className={styles.commandPill}
              onClick={handleCommandPillClick}
            >
              <span className={styles.commandPillText}>
                Query the Record of Truth &rarr;
              </span>
              <span className={styles.commandPillArrow} aria-hidden="true">
                &rarr;
              </span>
            </button>
          </div>
        </section>

        {/* Museum Wall Inscription 1: David Epstein */}
        <figure className={styles.wallInscription}>
          <blockquote className={styles.inscriptionQuote}>
            &ldquo;{ARCHIVAL_QUOTES.epstein.text}&rdquo;
          </blockquote>
          <figcaption className={styles.inscriptionCite}>
            &mdash; {ARCHIVAL_QUOTES.epstein.author},{" "}
            <em>{ARCHIVAL_QUOTES.epstein.source}</em>
          </figcaption>
        </figure>

        {/* 01 · Practice & 4 Capabilities */}
        <section id="practice" className={styles.monographSection}>
          <div className={styles.sectionHeader}>
            <p className={styles.sectionKicker}>
              <span className={styles.kickerNum}>01</span> &middot; Practice
            </p>
            <h2 className={styles.thesisHeadline}>
              The history of computing has been one of abstraction.{" "}
              <span className={styles.thesisItalic}>
                AI is the next level.
              </span>
            </h2>
            <p className={styles.sectionSubcopy}>
              Select any capability below to illuminate the exhibition plates
              that demonstrate it.
            </p>
          </div>

          <div className={styles.capabilityGrid}>
            {ARCHIVAL_CAPABILITIES.map((cap) => {
              const isSelected = selectedCapability === cap.id;
              const plateCount = ARCHIVAL_PROJECTS.filter((project) =>
                project.capabilities.includes(cap.id),
              ).length;

              return (
                <button
                  key={cap.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`${styles.capabilityCell} ${
                    isSelected ? styles.capabilityCellActive : ""
                  }`}
                  onClick={() => handleCapabilityToggle(cap.id)}
                >
                  <div className={styles.capabilityTop}>
                    <span className={styles.kickerNum}>{cap.index}</span>
                    <span className={styles.capabilityCount}>
                      {plateCount} plates
                    </span>
                  </div>
                  <h3 className={styles.capabilityTitle}>{cap.title}</h3>
                  <p className={styles.capabilitySummary}>{cap.summary}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Museum Wall Inscription 2: Teddy Schoenfeld */}
        <figure className={styles.wallInscription}>
          <blockquote className={styles.inscriptionQuote}>
            &ldquo;{ARCHIVAL_QUOTES.schoenfeld.text}&rdquo;
          </blockquote>
          <figcaption className={styles.inscriptionCite}>
            &mdash; {ARCHIVAL_QUOTES.schoenfeld.author}
          </figcaption>
        </figure>

        {/* 02 · About & Career Ledger */}
        <section id="about" className={styles.monographSection}>
          <div className={styles.sectionHeader}>
            <p className={styles.sectionKicker}>
              <span className={styles.kickerNum}>02</span> &middot; About
            </p>
            <h2 className={styles.sectionHeading}>A bit about me</h2>
          </div>

          <div className={styles.aboutGrid}>
            <div className={styles.bioColumn}>
              <p className={styles.bioLead}>
                I&rsquo;m Oscar Medina. I&rsquo;ve spent the last decade helping
                teams turn messy, open-ended problems into simple software
                people actually like using.
              </p>
              <p className={styles.bioParagraph}>
                I like working close to the product&mdash;talking to users,
                prototyping early, and building clean systems that make hard
                work feel easy. Most of my best work happens in the space
                between product direction, design, and engineering.
              </p>
              <p className={styles.bioParagraph}>
                I use AI heavily, and I never blame it when something misses.{" "}
                <strong>Stand by your work</strong>&mdash;humans stay
                responsible.
              </p>
            </div>

            <div className={styles.careerLedger} aria-label="Career ledger">
              {CAREER_LEDGER.map((entry) => (
                <div key={entry.period} className={styles.ledgerRow}>
                  <span className={styles.ledgerPeriod}>{entry.period}</span>
                  <div>
                    <h3 className={styles.ledgerRole}>{entry.role}</h3>
                    <p className={styles.ledgerDetail}>{entry.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Museum Wall Inscription 3: Sam Altman */}
        <figure className={styles.wallInscription}>
          <blockquote className={styles.inscriptionQuote}>
            &ldquo;{ARCHIVAL_QUOTES.altman.text}&rdquo;
          </blockquote>
          <figcaption className={styles.inscriptionCite}>
            &mdash; {ARCHIVAL_QUOTES.altman.author}
          </figcaption>
        </figure>

        {/* 03 · Full-time & Advisory */}
        <section id="engagement" className={styles.monographSection}>
          <div className={styles.sectionHeader}>
            <p className={styles.sectionKicker}>
              <span className={styles.kickerNum}>03</span> &middot; Next Chapter
            </p>
            <h2 className={styles.sectionHeading}>Full-time &amp; Advisory</h2>
          </div>

          <div className={styles.lanesGrid}>
            <article className={styles.laneCard}>
              <p className={styles.laneEyebrow}>Full-time</p>
              <h3 className={styles.laneTitle}>Senior / Lead Roles</h3>
              <p className={styles.laneBody}>
                Small, high-trust teams where I can set product direction,
                prototype hands-on, and ship without layers of politics.
              </p>
            </article>

            <article className={styles.laneCard}>
              <p className={styles.laneEyebrow}>Advisory</p>
              <h3 className={styles.laneTitle}>Focused Sprints</h3>
              <p className={styles.laneBody}>
                Short engagements for 0-to-1 builds, workflow redesigns, or
                setting up practical AI systems for your team.
              </p>
            </article>
          </div>
        </section>

        {/* 04 · Succinct Embedded Record of Truth Chat */}
        <section id="contact" className={styles.contactSection}>
          <div className={styles.embeddedArchiveCard}>
            <div className={styles.embeddedArchiveHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.kickerNum}>04</span> &middot; Record
                  of Truth
                </p>
                <h2 className={styles.embeddedArchiveTitle}>
                  Query the archive&mdash;or reach me directly.
                </h2>
              </div>

              <a
                href="mailto:hello@example.com"
                className={styles.emailDirectLink}
              >
                Email Oscar &rarr;
              </a>
            </div>

            <div
              className={styles.chatThread}
              aria-live="polite"
              aria-label="Embedded Record of Truth archive conversation"
            >
              {embeddedMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === "visitor"
                      ? styles.chatBubbleVisitor
                      : styles.chatBubbleArchive
                  }
                >
                  <p className={styles.chatBubbleText}>{msg.text}</p>
                  {msg.action ? (
                    <button
                      type="button"
                      className={styles.chatActionLink}
                      onClick={() => handleReplyAction(msg.action!)}
                    >
                      {msg.action.label}
                    </button>
                  ) : null}
                </div>
              ))}
            </div>

            <div className={styles.promptChipsRow}>
              {ARCHIVE_QUICK_PROMPTS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  className={styles.promptChip}
                  onClick={() => sendEmbeddedQuery(chip.prompt)}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <form
              className={styles.chatForm}
              onSubmit={handleEmbeddedSubmit}
              aria-label="Ask the Record of Truth"
            >
              <input
                ref={embeddedInputRef}
                type="text"
                value={embeddedInput}
                onChange={(event) => setEmbeddedInput(event.target.value)}
                placeholder="Ask about a plate, resume, or paste a role…"
                className={styles.chatInput}
              />
              <button type="submit" className={styles.chatSubmitBtn}>
                Ask &rarr;
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Footer Colophon */}
      <footer className={styles.footerColophon}>
        <div className={styles.footerInner}>
          <p className={styles.colophonCopy}>
            &copy; 2026 Oscar Medina &middot; Built with AI. Stood behind by a
            human.
          </p>
          {isFloatingHidden ? (
            <button
              type="button"
              className={styles.restoreDrawerBtn}
              onClick={() => setIsFloatingHidden(false)}
            >
              Show Archive Drawer
            </button>
          ) : null}
        </div>
      </footer>

      {/* Index 08 Slide-Over Drawer */}
      {isIndexDrawerOpen ? (
        <div
          className={styles.drawerBackdrop}
          role="presentation"
          onClick={() => setIsIndexDrawerOpen(false)}
        >
          <aside
            className={styles.indexDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="Catalogue Index of 08 Plates"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.indexDrawerHeader}>
              <div>
                <p className={styles.indexDrawerKicker}>CAT. 04 / 10</p>
                <h2 className={styles.indexDrawerTitle}>Archival Index (08)</h2>
              </div>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setIsIndexDrawerOpen(false)}
                aria-label="Close catalogue index"
              >
                Close &times;
              </button>
            </div>

            <ul className={styles.indexList}>
              {ARCHIVAL_PROJECTS.map((project) => (
                <li key={project.slug} className={styles.indexListItem}>
                  <button
                    type="button"
                    className={styles.indexRowBtn}
                    onClick={() => {
                      setIsIndexDrawerOpen(false);
                      setActiveProject(project);
                    }}
                  >
                    <span className={styles.indexRowNum}>{project.index}</span>
                    <span className={styles.indexRowMain}>
                      <span className={styles.indexRowLabel}>
                        {project.shortLabel}
                      </span>
                      <span className={styles.indexRowSub}>
                        {project.title} &middot; {project.year}
                      </span>
                    </span>
                    <span className={styles.indexRowArrow}>&rarr;</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      ) : null}

      {/* Hideable Floating Record of Truth Drawer */}
      {!isFloatingHidden ? (
        <div className={styles.floatingDock}>
          {isFloatingOpen ? (
            <section
              className={styles.floatingDrawer}
              role="dialog"
              aria-label="Record of Truth floating archive chat"
            >
              <div className={styles.floatingHeader}>
                <div>
                  <p className={styles.floatingEyebrow}>RECORD OF TRUTH</p>
                  <p className={styles.floatingSubtitle}>
                    Grounded in Oscar&rsquo;s 08 archived plates
                  </p>
                </div>
                <div className={styles.floatingHeaderActions}>
                  <button
                    type="button"
                    className={styles.floatingIconBtn}
                    onClick={() => setIsFloatingOpen(false)}
                    aria-label="Minimize archive drawer"
                  >
                    &minus;
                  </button>
                  <button
                    type="button"
                    className={styles.floatingIconBtn}
                    onClick={() => {
                      setIsFloatingOpen(false);
                      setIsFloatingHidden(true);
                    }}
                    aria-label="Hide archive drawer"
                    title="Hide drawer"
                  >
                    &times;
                  </button>
                </div>
              </div>

              <div className={styles.floatingThread} aria-live="polite">
                {floatingMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={
                      msg.role === "visitor"
                        ? styles.floatingBubbleVisitor
                        : styles.floatingBubbleArchive
                    }
                  >
                    <p className={styles.floatingBubbleText}>{msg.text}</p>
                    {msg.action ? (
                      <button
                        type="button"
                        className={styles.floatingActionLink}
                        onClick={() => handleReplyAction(msg.action!)}
                      >
                        {msg.action.label}
                      </button>
                    ) : null}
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
                  value={floatingInput}
                  onChange={(event) => setFloatingInput(event.target.value)}
                  placeholder="Query any plate or role fit…"
                  className={styles.floatingInput}
                />
                <button type="submit" className={styles.floatingSubmitBtn}>
                  &rarr;
                </button>
              </form>
            </section>
          ) : (
            <div className={styles.floatingPillGroup}>
              <button
                type="button"
                className={styles.floatingTogglePill}
                onClick={() => setIsFloatingOpen(true)}
              >
                <span className={styles.floatingBronzeDot} aria-hidden="true" />
                Record of Truth
              </button>
              <button
                type="button"
                className={styles.floatingHideBtn}
                onClick={() => setIsFloatingHidden(true)}
                aria-label="Hide Record of Truth drawer button"
                title="Hide"
              >
                &times;
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
