"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  SALON_CAPABILITIES,
  SALON_PROJECTS,
  SALON_PROMPT_SUGGESTIONS,
  SALON_QUOTES,
  SALON_TIMELINE,
  getSalonProjectBySlug,
  resolveSalonReply,
  type SalonProject,
  type SalonReply,
} from "./data";
import { EveningOrreryWebGL } from "./EveningOrreryWebGL";
import styles from "./evening-salon.module.css";

interface EveningSalonExperienceProps {
  readonly fontClassName: string;
}

interface ChatMessage {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly reply?: SalonReply;
}

const INITIAL_ASSISTANT_MESSAGE: ChatMessage = {
  id: "salon-welcome",
  role: "assistant",
  text: "Welcome to the Evening Salon. I’m grounded in Oscar’s Record of Truth—ask about any of the 8 projects, his AI workflow architecture, request his resume, or paste a job description to check fit.",
};

export function EveningSalonExperience({
  fontClassName,
}: EveningSalonExperienceProps) {
  const [selectedProject, setSelectedProject] = useState<SalonProject | null>(
    null,
  );
  const [detailProject, setDetailProject] = useState<SalonProject | null>(null);
  const [projectsDrawerOpen, setProjectsDrawerOpen] = useState(false);

  // Floating salon AI chat drawer state (hideable by user)
  const [chatOpen, setChatOpen] = useState(false);
  const [floatingHidden, setFloatingHidden] = useState(false);
  const [messages, setMessages] = useState<readonly ChatMessage[]>([
    INITIAL_ASSISTANT_MESSAGE,
  ]);
  const [heroPrompt, setHeroPrompt] = useState("");
  const [drawerInput, setDrawerInput] = useState("");

  // Succinct #contact embedded Record of Truth chat
  const [contactInput, setContactInput] = useState("");
  const [contactReply, setContactReply] = useState<SalonReply | null>(null);

  const drawerListRef = useRef<HTMLDivElement | null>(null);
  const drawerInputRef = useRef<HTMLInputElement | null>(null);

  const sendToSalonChat = useCallback((rawPrompt: string) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed) return;
    const reply = resolveSalonReply(trimmed);
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setMessages((prev) => [
      ...prev,
      { id: `u-${stamp}`, role: "user", text: trimmed },
      { id: `a-${stamp}`, role: "assistant", text: reply.text, reply },
    ]);
    setFloatingHidden(false);
    setChatOpen(true);
  }, []);

  const handleWakeAi = useCallback(
    (prompt?: string) => {
      setFloatingHidden(false);
      setChatOpen(true);
      if (prompt) {
        sendToSalonChat(prompt);
      } else {
        window.setTimeout(() => drawerInputRef.current?.focus(), 80);
      }
    },
    [sendToSalonChat],
  );

  const handleHeroPillSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (heroPrompt.trim()) {
      sendToSalonChat(heroPrompt);
      setHeroPrompt("");
    } else {
      handleWakeAi();
    }
  };

  const handleDrawerSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!drawerInput.trim()) return;
    sendToSalonChat(drawerInput);
    setDrawerInput("");
  };

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = contactInput.trim();
    if (!query) {
      setContactReply(resolveSalonReply(""));
      return;
    }
    setContactReply(resolveSalonReply(query));
    setContactInput("");
  };

  const handleReplyAction = useCallback((reply: SalonReply) => {
    if (reply.projectSlug) {
      const target = getSalonProjectBySlug(reply.projectSlug);
      if (target) {
        setSelectedProject(target);
        setDetailProject(target);
        return;
      }
    }
    if (reply.sectionId) {
      const el = document.getElementById(reply.sectionId);
      if (el) {
        setChatOpen(false);
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, []);

  // Scroll drawer chat to latest reply
  useEffect(() => {
    if (chatOpen && drawerListRef.current) {
      drawerListRef.current.scrollTop = drawerListRef.current.scrollHeight;
    }
  }, [messages, chatOpen]);

  // Escape key closes modal / drawers
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (detailProject) {
        setDetailProject(null);
      } else if (projectsDrawerOpen) {
        setProjectsDrawerOpen(false);
      } else if (chatOpen) {
        setChatOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [detailProject, projectsDrawerOpen, chatOpen]);

  const [epsteinQuote, schoenfeldQuote, altmanQuote] = SALON_QUOTES;

  return (
    <div className={`${styles.root} ${fontClassName}`}>
      {/* Subtle Top Bar */}
      <header className={styles.topBar}>
        <div className={styles.topBarLeft}>
          <Link href="/labs" className={styles.backLink}>
            ← All Labs
          </Link>
          <span className={styles.topBarDivider} aria-hidden="true">
            ·
          </span>
          <a href="#top" className={styles.brandWordmark}>
            OSCAR MEDINA
          </a>
        </div>

        <div className={styles.topBarRight}>
          <span className={styles.labTag}>07 · EVENING SALON</span>
          <button
            type="button"
            className={styles.projectsDrawerBtn}
            onClick={() => setProjectsDrawerOpen(true)}
            aria-expanded={projectsDrawerOpen}
            aria-controls="salon-projects-drawer"
          >
            Projects{" "}
            <span className={styles.projectsCount}>{SALON_PROJECTS.length}</span>
          </button>
        </div>
      </header>

      <main id="top" className={styles.main}>
        {/* Seamless Nocturnal Hero matching approved AFTER design */}
        <section className={styles.hero} aria-label="Introduction">
          <div className={styles.portraitBackdrop} aria-hidden="true">
            <div className={styles.portraitFrame}>
              <Image
                src="/images/placeholder-portrait.jpg"
                alt=""
                fill
                priority
                sizes="(max-width: 768px) 100vw, 720px"
                className={styles.portraitImage}
              />
              <div className={styles.portraitChiaroscuro} />
            </div>
          </div>

          <div className={styles.heroCopy}>
            <h1 className={styles.heroTitle}>
              Built in <em className={styles.heroTitleGold}>quiet focus.</em>
            </h1>
            <p className={styles.heroSubtitle}>
              Stand by your work — humans stay responsible.
            </p>
          </div>

          {/* Seamless borderless WebGL golden celestial orrery */}
          <EveningOrreryWebGL
            projects={SALON_PROJECTS}
            selectedProject={selectedProject}
            onSelectProject={setSelectedProject}
            onOpenDetails={(project) => setDetailProject(project)}
            onAskProject={(project) => handleWakeAi(project.aiPrompt)}
            onWakeAi={handleWakeAi}
          />

          {/* Gilded "Converse with Oscar's AI… →" pill */}
          <form
            className={styles.heroPillForm}
            onSubmit={handleHeroPillSubmit}
            aria-label="Converse with Oscar’s AI"
          >
            <input
              type="text"
              value={heroPrompt}
              onChange={(event) => setHeroPrompt(event.target.value)}
              placeholder="Converse with Oscar’s AI…"
              className={styles.heroPillInput}
              aria-label="Ask Oscar’s Record of Truth AI"
            />
            <button
              type="submit"
              className={styles.heroPillSubmit}
              aria-label="Send message to Oscar’s AI"
            >
              →
            </button>
          </form>
        </section>

        {/* Gilded Epigraph 1 — David Epstein (Range) */}
        <section
          className={styles.epigraphSection}
          aria-label="Epigraph on stable structure"
        >
          <figure className={styles.epigraph}>
            <span className={styles.epigraphRule} aria-hidden="true" />
            <blockquote className={styles.epigraphQuote}>
              {epsteinQuote.text}
            </blockquote>
            <figcaption className={styles.epigraphCaption}>
              {epsteinQuote.author}
              {epsteinQuote.source ? (
                <>
                  {" "}
                  · <em>{epsteinQuote.source}</em>
                </>
              ) : null}
            </figcaption>
          </figure>
        </section>

        {/* Thesis & 4 Capabilities */}
        <section
          id="capabilities"
          className={styles.contentSection}
          aria-labelledby="capabilities-heading"
        >
          <div className={styles.sectionHeader}>
            <p className={styles.sectionEyebrow}>01 · THESIS &amp; CRAFT</p>
            <h2 id="capabilities-heading" className={styles.thesisHeading}>
              The history of computing has been one of abstraction.{" "}
              <em>AI is the next level.</em>
            </h2>
          </div>

          <div className={styles.capabilitiesGrid}>
            {SALON_CAPABILITIES.map((capability) => (
              <article key={capability.id} className={styles.capabilityItem}>
                <span className={styles.capabilityIndex}>
                  {capability.index}
                </span>
                <h3 className={styles.capabilityTitle}>{capability.title}</h3>
                <p className={styles.capabilitySummary}>{capability.summary}</p>
              </article>
            ))}
          </div>

          {/* Gilded Epigraph 2 — Teddy Schoenfeld */}
          <figure className={`${styles.epigraph} ${styles.epigraphInset}`}>
            <span className={styles.epigraphRule} aria-hidden="true" />
            <blockquote className={styles.epigraphQuote}>
              {schoenfeldQuote.text}
            </blockquote>
            <figcaption className={styles.epigraphCaption}>
              {schoenfeldQuote.author}
            </figcaption>
          </figure>
        </section>

        {/* About & Career Timeline */}
        <section
          id="about"
          className={styles.contentSection}
          aria-labelledby="about-heading"
        >
          <div className={styles.sectionHeader}>
            <p className={styles.sectionEyebrow}>02 · ABOUT</p>
            <h2 id="about-heading" className={styles.sectionHeading}>
              A generalist who stays close to the work.
            </h2>
          </div>

          <div className={styles.aboutLayout}>
            <div className={styles.bioColumn}>
              <p className={styles.bioParagraph}>
                For over a decade I’ve worked in the space between product
                direction, design, and engineering—helping small, high-trust
                teams cut noise, prototype real software early, and ship calm
                tools people actually enjoy using.
              </p>
              <p className={styles.bioParagraph}>
                Every project I lead orbits a single living Record of Truth:
                structured decisions, customer notes, and reusable patterns that
                let AI handle depth while humans own taste, framing, and final
                judgment.
              </p>
              <p className={styles.bioClosing}>
                I use AI heavily, and I never blame it when something misses.
                Stand by your work—humans stay responsible.
              </p>
            </div>

            <ol className={styles.timelineList} aria-label="Career timeline">
              {SALON_TIMELINE.map((item) => (
                <li key={item.period} className={styles.timelineItem}>
                  <span className={styles.timelinePeriod}>{item.period}</span>
                  <div className={styles.timelineBody}>
                    <h3 className={styles.timelineRole}>{item.role}</h3>
                    <p className={styles.timelineDetail}>{item.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Gilded Epigraph 3 — Sam Altman */}
          <figure className={`${styles.epigraph} ${styles.epigraphInset}`}>
            <span className={styles.epigraphRule} aria-hidden="true" />
            <blockquote className={styles.epigraphQuote}>
              {altmanQuote.text}
            </blockquote>
            <figcaption className={styles.epigraphCaption}>
              {altmanQuote.author}
            </figcaption>
          </figure>
        </section>

        {/* Full-time & Advisory */}
        <section
          id="looking-for"
          className={styles.contentSection}
          aria-labelledby="looking-for-heading"
        >
          <div className={styles.sectionHeader}>
            <p className={styles.sectionEyebrow}>03 · ENGAGEMENTS</p>
            <h2 id="looking-for-heading" className={styles.sectionHeading}>
              Full-time &amp; Advisory
            </h2>
          </div>

          <div className={styles.engagementGrid}>
            <article className={styles.engagementCard}>
              <span className={styles.engagementTag}>FULL-TIME</span>
              <h3 className={styles.engagementTitle}>
                Senior, Lead &amp; Principal Product Roles
              </h3>
              <p className={styles.engagementBody}>
                Small, high-trust teams simplifying complex workflows, building
                0-to-1 products, or embedding practical AI into real daily work.
                US-based — Remote or Hybrid.
              </p>
            </article>

            <article className={styles.engagementCard}>
              <span className={styles.engagementTag}>ADVISORY</span>
              <h3 className={styles.engagementTitle}>
                Focused Sprints &amp; 0-to-1 Architecture
              </h3>
              <p className={styles.engagementBody}>
                Two-week roadmap resets, hands-on interactive prototypes, and
                Record of Truth AI workflow setups with human review gates built
                in from day one.
              </p>
            </article>
          </div>
        </section>

        {/* Succinct #contact Embedded Record of Truth Chat */}
        <section
          id="contact"
          className={styles.contactSection}
          aria-labelledby="contact-heading"
        >
          <div className={styles.contactCard}>
            <div className={styles.contactHeader}>
              <div>
                <p className={styles.sectionEyebrow}>04 · CONTACT</p>
                <h2 id="contact-heading" className={styles.contactHeading}>
                  Ask the Record of Truth, or write directly.
                </h2>
              </div>
              <a href="mailto:hello@example.com" className={styles.emailLink}>
                Email Oscar →
              </a>
            </div>

            <form
              className={styles.contactForm}
              onSubmit={handleContactSubmit}
              aria-label="Embedded Record of Truth prompt"
            >
              <input
                type="text"
                value={contactInput}
                onChange={(event) => setContactInput(event.target.value)}
                placeholder="Ask about a project, paste a JD, or ask for Oscar’s resume…"
                className={styles.contactInput}
                aria-label="Prompt Oscar’s Record of Truth"
              />
              <button type="submit" className={styles.contactSubmit}>
                Ask →
              </button>
            </form>

            <div className={styles.suggestionRow}>
              {SALON_PROMPT_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className={styles.suggestionChip}
                  onClick={() => setContactReply(resolveSalonReply(suggestion))}
                >
                  {suggestion}
                </button>
              ))}
            </div>

            {contactReply && (
              <div className={styles.contactReplyBox} aria-live="polite">
                <p className={styles.contactReplyText}>{contactReply.text}</p>
                {contactReply.actionLabel && (
                  <button
                    type="button"
                    className={styles.replyActionBtn}
                    onClick={() => handleReplyAction(contactReply)}
                  >
                    {contactReply.actionLabel} →
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Footer Colophon */}
      <footer className={styles.footer}>
        <p className={styles.colophon}>
          © 2026 Oscar Medina · Built with AI. Stood behind by a human.
        </p>
      </footer>

      {/* Projects 8 Slide-Over Drawer */}
      {projectsDrawerOpen && (
        <div
          className={styles.overlayBackdrop}
          role="presentation"
          onClick={() => setProjectsDrawerOpen(false)}
        >
          <aside
            id="salon-projects-drawer"
            className={styles.projectsDrawer}
            role="dialog"
            aria-modal="true"
            aria-label="All 8 projects"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.drawerHeader}>
              <div>
                <p className={styles.drawerEyebrow}>RECORD OF TRUTH INDEX</p>
                <h2 className={styles.drawerTitle}>
                  Selected Work ({SALON_PROJECTS.length})
                </h2>
              </div>
              <button
                type="button"
                className={styles.iconCloseBtn}
                onClick={() => setProjectsDrawerOpen(false)}
                aria-label="Close projects drawer"
              >
                ×
              </button>
            </div>

            <ul className={styles.drawerList}>
              {SALON_PROJECTS.map((project) => (
                <li key={project.slug} className={styles.drawerListItem}>
                  <button
                    type="button"
                    className={styles.drawerProjectBtn}
                    onClick={() => {
                      setSelectedProject(project);
                      setDetailProject(project);
                      setProjectsDrawerOpen(false);
                    }}
                  >
                    <span className={styles.drawerProjectMeta}>
                      <span>{project.index}</span>
                      <span>
                        {project.category} · {project.year}
                      </span>
                    </span>
                    <span className={styles.drawerProjectName}>
                      {project.shortLabel} — <em>{project.title}</em>
                    </span>
                    <span className={styles.drawerProjectSummary}>
                      {project.summary}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}

      {/* Project Detail Modal */}
      {detailProject && (
        <div
          className={styles.overlayBackdrop}
          role="presentation"
          onClick={() => setDetailProject(null)}
        >
          <article
            className={styles.detailModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.detailHeader}>
              <div>
                <p className={styles.drawerEyebrow}>
                  {detailProject.index} · {detailProject.category} ·{" "}
                  {detailProject.year} · {detailProject.role}
                </p>
                <h2 id="detail-modal-title" className={styles.detailTitle}>
                  {detailProject.shortLabel}: <em>{detailProject.title}</em>
                </h2>
              </div>
              <button
                type="button"
                className={styles.iconCloseBtn}
                onClick={() => setDetailProject(null)}
                aria-label="Close project details"
              >
                ×
              </button>
            </div>

            <div className={styles.detailBody}>
              <div className={styles.detailPair}>
                <div>
                  <h3 className={styles.detailLabel}>Before</h3>
                  <p className={styles.detailText}>{detailProject.before}</p>
                </div>
                <div>
                  <h3 className={styles.detailLabel}>After</h3>
                  <p className={styles.detailText}>{detailProject.after}</p>
                </div>
              </div>

              <div className={styles.detailOutcomeBlock}>
                <h3 className={styles.detailLabel}>Outcome</h3>
                <p className={styles.detailOutcomeText}>
                  {detailProject.outcome}
                </p>
              </div>

              <div className={styles.detailLoop}>
                <div>
                  <span className={styles.detailLabel}>Context in</span>
                  <p className={styles.detailSmallText}>
                    {detailProject.recordLoop.contextIn}
                  </p>
                </div>
                <div>
                  <span className={styles.detailLabel}>Learnings back</span>
                  <p className={styles.detailSmallText}>
                    {detailProject.recordLoop.learningsBack}
                  </p>
                </div>
              </div>
            </div>

            <div className={styles.detailFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${detailProject.slug}`}
                className={styles.detailCaseStudyLink}
              >
                Open full case study →
              </Link>
              <button
                type="button"
                className={styles.blurbSecondaryBtn}
                onClick={() => {
                  const target = detailProject;
                  setDetailProject(null);
                  handleWakeAi(target.aiPrompt);
                }}
              >
                Ask AI
              </button>
            </div>
          </article>
        </div>
      )}

      {/* Hideable Floating Chat Drawer */}
      {chatOpen && (
        <aside
          className={styles.chatDrawer}
          role="dialog"
          aria-label="Converse with Oscar’s AI"
        >
          <div className={styles.chatHeader}>
            <div>
              <p className={styles.drawerEyebrow}>RECORD OF TRUTH</p>
              <h2 className={styles.chatTitle}>Oscar’s AI</h2>
            </div>
            <div className={styles.chatHeaderActions}>
              <button
                type="button"
                className={styles.chatHideBtn}
                onClick={() => {
                  setChatOpen(false);
                  setFloatingHidden(true);
                }}
              >
                Hide
              </button>
              <button
                type="button"
                className={styles.iconCloseBtn}
                onClick={() => setChatOpen(false)}
                aria-label="Close AI chat drawer"
              >
                ×
              </button>
            </div>
          </div>

          <div ref={drawerListRef} className={styles.chatMessages}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.role === "user"
                    ? styles.chatBubbleUser
                    : styles.chatBubbleAssistant
                }
              >
                <p>{msg.text}</p>
                {msg.reply?.actionLabel && (
                  <button
                    type="button"
                    className={styles.replyActionBtn}
                    onClick={() => handleReplyAction(msg.reply!)}
                  >
                    {msg.reply.actionLabel} →
                  </button>
                )}
              </div>
            ))}
          </div>

          <form className={styles.chatForm} onSubmit={handleDrawerSubmit}>
            <input
              ref={drawerInputRef}
              type="text"
              value={drawerInput}
              onChange={(event) => setDrawerInput(event.target.value)}
              placeholder="Ask anything or paste a JD…"
              className={styles.chatInput}
              aria-label="Message Oscar’s AI"
            />
            <button type="submit" className={styles.chatSendBtn}>
              →
            </button>
          </form>
        </aside>
      )}

      {!chatOpen && !floatingHidden && (
        <div className={styles.floatingDock}>
          <button
            type="button"
            className={styles.floatingChatTrigger}
            onClick={() => handleWakeAi()}
            aria-label="Open Oscar’s AI salon chat"
          >
            <span className={styles.floatingDot} aria-hidden="true" />
            <span>Ask AI</span>
          </button>
          <button
            type="button"
            className={styles.floatingDismissBtn}
            onClick={() => setFloatingHidden(true)}
            aria-label="Hide floating AI button"
            title="Hide"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
