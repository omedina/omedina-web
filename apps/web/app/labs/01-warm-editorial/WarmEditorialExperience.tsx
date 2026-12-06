"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  SiteChat,
  type ExternalChatPrompt,
  type ResolvedChatReply,
} from "../../../components/SiteChat";
import type { ChatAction } from "../../../components/site-chat-replies";
import { ProjectMockup } from "./ProjectMockup";
import {
  CAPABILITIES,
  PROJECTS,
  type CapabilityId,
  type ProjectItem,
} from "./projects-data";
import styles from "./warm-editorial.module.css";

interface WarmEditorialExperienceProps {
  fontClassName: string;
}

export function WarmEditorialExperience({
  fontClassName,
}: WarmEditorialExperienceProps) {
  const [selectedCapability, setSelectedCapability] =
    useState<CapabilityId | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isBriefOpen, setIsBriefOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [externalPrompt, setExternalPrompt] =
    useState<ExternalChatPrompt | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / scrollable)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!activeProjectId && !isBriefOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveProjectId(null);
        setIsBriefOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProjectId, isBriefOpen]);

  const filteredProjects = useMemo(() => {
    if (!selectedCapability) return PROJECTS;
    return PROJECTS.filter((p) => p.capabilities.includes(selectedCapability));
  }, [selectedCapability]);

  const flagshipProjects = useMemo(
    () => filteredProjects.filter((p) => p.tier === "flagship"),
    [filteredProjects],
  );

  const archiveProjects = useMemo(
    () => filteredProjects.filter((p) => p.tier === "archive"),
    [filteredProjects],
  );

  const activeProject: ProjectItem | null = useMemo(
    () => PROJECTS.find((p) => p.id === activeProjectId) ?? null,
    [activeProjectId],
  );

  const activeProjectIndex = useMemo(
    () => PROJECTS.findIndex((p) => p.id === activeProjectId),
    [activeProjectId],
  );

  const activeCapabilityObj = useMemo(
    () => CAPABILITIES.find((c) => c.id === selectedCapability) ?? null,
    [selectedCapability],
  );

  const askGuide = useCallback((prompt: string, contextLabel?: string) => {
    setExternalPrompt({
      id: Date.now() + Math.floor(Math.random() * 1000),
      prompt,
      ...(contextLabel ? { contextLabel } : {}),
    });
  }, []);

  const handleResolveReply = useCallback(
    (rawInput: string): ResolvedChatReply | null => {
      const input = rawInput.toLowerCase();

      for (const project of PROJECTS) {
        const titleWords = project.title.toLowerCase().split(/\s+/).filter((w) => w.length > 4);
        const matchedTitle = titleWords.some((w) => input.includes(w));
        if (
          input.includes(project.id) ||
          input.includes(project.guidePrompt.toLowerCase().slice(0, 24)) ||
          matchedTitle
        ) {
          return {
            text: project.guideReply,
            action: {
              label: `Open Case Study ${project.index}`,
              projectId: project.id,
            },
          };
        }
      }

      if (/\b(brief|summary|recruiter|60|quick|overview)\b/.test(input)) {
        return {
          text: "Oscar combines hands-on product craft, clear strategic direction, and calm execution—available for select leadership roles and focused consulting engagements. You can open the 60-Second Brief or jump straight to the flagship case studies.",
          action: {
            label: "Jump to Flagship Work",
            sectionId: "work",
          },
        };
      }

      if (/\b(skill|skills|capabilit|strength|good at)\b/.test(input)) {
        return {
          text: "Oscar’s core leverage spans four areas: Product Direction & Clarity, Hands-On Craft & Prototyping, AI-Native Workflows, and Zero-to-One Execution. Every capability on the page filters directly to the projects that prove it.",
          action: {
            label: "Explore Capabilities Ledger",
            sectionId: "capabilities",
          },
        };
      }

      if (/\b(consult|advis|client|sprint|rate|scope)\b/.test(input)) {
        return {
          text: "For founders and growing teams, Oscar takes on select consulting and advisory engagements—from focused clarity sprints to hands-on v1 product direction.",
          action: {
            label: "View Consulting & Advisory",
            sectionId: "working-together",
          },
        };
      }

      return null;
    },
    [],
  );

  const handleChatAction = useCallback((action: ChatAction) => {
    if (action.projectId) {
      setActiveProjectId(action.projectId);
      return;
    }
    if (action.sectionId) {
      const el = document.getElementById(action.sectionId);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const stepProject = (delta: number) => {
    if (activeProjectIndex < 0) return;
    const nextIdx =
      (activeProjectIndex + delta + PROJECTS.length) % PROJECTS.length;
    setActiveProjectId(PROJECTS[nextIdx]?.id ?? null);
  };

  return (
    <div className={`${styles.canvas} ${fontClassName}`}>
      {/* Hairline scroll progress */}
      <div className={styles.progressTrack} aria-hidden="true">
        <div
          className={styles.progressFill}
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Lab switcher ribbon */}
      <div className={styles.labBar}>
        <div className={styles.labBarInner}>
          <Link href="/labs" className={styles.labBack}>
            &larr; All 10 Labs
          </Link>
          <span>
            Option 01 of 10 &middot; Warm Editorial (10x Monograph Edition)
          </span>
        </div>
      </div>

      <div className={styles.container}>
        {/* Editorial Navigation */}
        <header className={styles.nav}>
          <a href="#top" className={styles.wordmark}>
            Oscar Medina
          </a>
          <nav className={styles.navLinks} aria-label="Primary">
            <a href="#capabilities" className={styles.navLink}>
              Capabilities
            </a>
            <a href="#work" className={styles.navLink}>
              Projects ({PROJECTS.length})
            </a>
            <a href="#working-together" className={styles.navLink}>
              How I Help
            </a>
            <button
              type="button"
              className={styles.navBriefBtn}
              onClick={() => setIsBriefOpen(true)}
            >
              60-Sec Brief
            </button>
            <a href="#contact" className={styles.navLinkAccent}>
              Get in touch
            </a>
          </nav>
        </header>

        <main id="top">
          {/* Magazine-Cover Split Hero */}
          <section className={styles.heroSplit}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                <span className={styles.statusDot} aria-hidden="true" />
                Open to leadership roles &amp; select consulting
              </p>
              <h1 className={styles.heroTitle}>
                Turning complex ideas into{" "}
                <span className={styles.heroItalic}>clear, human</span> products
                that last.
              </h1>
              <p className={styles.heroLead}>
                I’m Oscar Medina. I partner with founders, hiring teams, and
                leaders to bring calm structure to ambiguous problems—combining
                hands-on craft, AI-native workflows, and steady execution.
              </p>

              <div className={styles.heroActions}>
                <a href="#work" className={styles.primaryBtn}>
                  Explore {PROJECTS.length} project mockups &darr;
                </a>
                <button
                  type="button"
                  className={styles.secondaryBtn}
                  onClick={() => setIsBriefOpen(true)}
                >
                  60-second recruiter brief
                </button>
                <button
                  type="button"
                  className={styles.textBtn}
                  onClick={() =>
                    askGuide(
                      "Give me a quick 60-second overview of Oscar’s background and fit.",
                      "Executive Overview",
                    )
                  }
                >
                  Ask the guide &rarr;
                </button>
              </div>

              <dl className={styles.heroLedger}>
                <div>
                  <dt className={styles.ledgerLabel}>Focus</dt>
                  <dd className={styles.ledgerValue}>
                    Product Direction &middot; Hands-On Craft &middot; AI Systems
                  </dd>
                </div>
                <div>
                  <dt className={styles.ledgerLabel}>Engagements</dt>
                  <dd className={styles.ledgerValue}>
                    Full-Time Leadership &amp; Select Advisory
                  </dd>
                </div>
              </dl>
            </div>

            <figure className={styles.portraitFrame}>
              <div className={styles.portraitImageWrap}>
                <Image
                  src="/images/placeholder-portrait.jpg"
                  alt="Editorial portrait placeholder for Oscar Medina"
                  fill
                  priority
                  sizes="(max-width: 900px) 100vw, 420px"
                  className={styles.portraitImage}
                />
                <span className={styles.placeholderPill}>
                  Placeholder portrait &middot; Swap with Oscar’s photo
                </span>
              </div>
              <figcaption className={styles.portraitCaption}>
                <span className={styles.monoIndex}>PLATE 01</span>
                <span>Environmental portrait framing (3:4 editorial crop)</span>
              </figcaption>
            </figure>
          </section>

          {/* Skills Proven by Work (Capabilities Ledger) */}
          <section id="capabilities" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>01</span> &middot; Skills
                  Proven by Work
                </p>
                <h2 className={styles.sectionTitle}>
                  How I create leverage for teams
                </h2>
              </div>
              <p className={styles.sectionSubnote}>
                Select any capability to filter the projects below that prove it.
              </p>
            </div>

            <div className={styles.capGrid}>
              {CAPABILITIES.map((cap) => {
                const isActive = selectedCapability === cap.id;
                const matchCount = PROJECTS.filter((p) =>
                  p.capabilities.includes(cap.id),
                ).length;

                return (
                  <button
                    key={cap.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`${styles.capCard} ${isActive ? styles.capCardActive : ""}`}
                    onClick={() =>
                      setSelectedCapability((prev) =>
                        prev === cap.id ? null : cap.id,
                      )
                    }
                  >
                    <div className={styles.capTop}>
                      <span className={styles.monoIndex}>{cap.index}</span>
                      <span className={styles.capCount}>
                        {matchCount} {matchCount === 1 ? "project" : "projects"}
                      </span>
                    </div>
                    <h3 className={styles.capTitle}>{cap.title}</h3>
                    <p className={styles.capSummary}>{cap.summary}</p>
                    <span className={styles.capEvidence}>{cap.evidenceNote}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Tier 1: Flagship Case Studies (Interactive Editorial Spreads) */}
          <section id="work" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>02</span> &middot; Flagship
                  Case Studies
                </p>
                <h2 className={styles.sectionTitle}>
                  Selected Work &amp; Interactive Mockups
                </h2>
              </div>

              {activeCapabilityObj ? (
                <div className={styles.filterBanner}>
                  <span>
                    Filtered by <strong>{activeCapabilityObj.title}</strong>
                  </span>
                  <button
                    type="button"
                    className={styles.filterClearBtn}
                    onClick={() => setSelectedCapability(null)}
                  >
                    Show all {PROJECTS.length}
                  </button>
                </div>
              ) : (
                <span className={styles.sectionNote}>
                  {flagshipProjects.length} flagship spreads +{" "}
                  {archiveProjects.length} archive entries (ready to fill in)
                </span>
              )}
            </div>

            {flagshipProjects.length > 0 ? (
              <div className={styles.spreadList}>
                {flagshipProjects.map((project, idx) => (
                  <article
                    key={project.id}
                    className={`${styles.spreadCard} ${idx % 2 === 1 ? styles.spreadCardReverse : ""}`}
                  >
                    <div className={styles.spreadMedia}>
                      <ProjectMockup
                        kind={project.mockupKind}
                        projectTitle={project.title}
                      />
                    </div>

                    <div className={styles.spreadContent}>
                      <div className={styles.spreadMetaRow}>
                        <span className={styles.monoIndex}>
                          CASE {project.index}
                        </span>
                        <span className={styles.spreadCategory}>
                          {project.category}
                        </span>
                        <span className={styles.monoYear}>{project.year}</span>
                      </div>

                      <h3 className={styles.spreadTitle}>{project.title}</h3>
                      <p className={styles.spreadRole}>{project.role}</p>
                      <p className={styles.spreadSummary}>{project.summary}</p>
                      <p className={styles.spreadOutcome}>
                        {project.outcomeHeadline}
                      </p>

                      <div className={styles.spreadTags}>
                        {project.capabilities.map((capId) => {
                          const cap = CAPABILITIES.find((c) => c.id === capId);
                          if (!cap) return null;
                          return (
                            <span key={capId} className={styles.tagPill}>
                              {cap.title}
                            </span>
                          );
                        })}
                      </div>

                      <div className={styles.spreadActions}>
                        <button
                          type="button"
                          className={styles.primaryBtn}
                          onClick={() => setActiveProjectId(project.id)}
                        >
                          Read case study &rarr;
                        </button>
                        <button
                          type="button"
                          className={styles.inlineGuideBtn}
                          onClick={() =>
                            askGuide(project.guidePrompt, project.title)
                          }
                        >
                          Ask guide about this
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className={styles.emptyFilter}>
                No flagship spreads match this capability—see matching archive
                projects below or{" "}
                <button
                  type="button"
                  className={styles.inlineLinkBtn}
                  onClick={() => setSelectedCapability(null)}
                >
                  show all projects
                </button>
                .
              </p>
            )}

            {/* Tier 2: Scalable Archive Ledger for Additional Projects */}
            <div className={styles.archiveBlock}>
              <div className={styles.archiveHeader}>
                <div>
                  <p className={styles.sectionKicker}>
                    <span className={styles.monoIndex}>03</span> &middot;
                    Complete Project Archive
                  </p>
                  <h3 className={styles.archiveTitle}>
                    More Selected Projects
                  </h3>
                </div>
                <p className={styles.archiveSub}>
                  Designed to scale cleanly as you add more projects—click any
                  row to open its full reader drawer.
                </p>
              </div>

              {archiveProjects.length > 0 ? (
                <div className={styles.archiveList} role="list">
                  {archiveProjects.map((project) => (
                    <button
                      key={project.id}
                      type="button"
                      role="listitem"
                      className={styles.archiveRow}
                      onClick={() => setActiveProjectId(project.id)}
                    >
                      <span className={styles.monoIndex}>{project.index}</span>
                      <div className={styles.archiveMain}>
                        <span className={styles.archiveRowTitle}>
                          {project.title}
                        </span>
                        <span className={styles.archiveRowSummary}>
                          {project.summary}
                        </span>
                      </div>
                      <span className={styles.archiveCategory}>
                        {project.category}
                      </span>
                      <span className={styles.monoYear}>{project.year}</span>
                      <span className={styles.archiveArrow}>Open &rarr;</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className={styles.emptyFilter}>
                  No archive entries match this filter.{" "}
                  <button
                    type="button"
                    className={styles.inlineLinkBtn}
                    onClick={() => setSelectedCapability(null)}
                  >
                    Reset filter
                  </button>
                </p>
              )}
            </div>
          </section>

          {/* Philosophy / Perspective */}
          <section id="about" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>04</span> &middot;
                  Perspective
                </p>
                <h2 className={styles.sectionTitle}>
                  A little about how I work
                </h2>
              </div>
            </div>

            <div className={styles.aboutGrid}>
              <p className={styles.pullQuote}>
                “Good work shouldn’t feel loud or complicated. When people feel
                understood, everything moves faster.”
              </p>

              <div>
                <p className={styles.bodyCopy}>
                  The best projects I’ve been part of had one thing in common:
                  someone slowed down long enough to ask what actually mattered
                  to the people on the other side of the screen.
                </p>
                <p className={styles.bodyCopy}>
                  Whether I’m joining a team full-time or stepping in as an
                  advisor, I focus on listening closely, stripping away
                  unnecessary friction, and leaving teams stronger and clearer
                  than I found them.
                </p>

                <div className={styles.principles}>
                  <div>
                    <h3 className={styles.principleTitle}>Clarity first</h3>
                    <p className={styles.principleDesc}>
                      Plain language and crisp decisions beat decks full of
                      jargon every time.
                    </p>
                  </div>
                  <div>
                    <h3 className={styles.principleTitle}>Human craft</h3>
                    <p className={styles.principleDesc}>
                      Details people feel—even when they can’t quite name why it
                      works so well.
                    </p>
                  </div>
                  <div>
                    <h3 className={styles.principleTitle}>
                      Steady follow-through
                    </h3>
                    <p className={styles.principleDesc}>
                      Ideas only count once they’re in the hands of real people
                      and working smoothly.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Working Together (Recruiters + Consulting) */}
          <section id="working-together" className={styles.section}>
            <div className={styles.sectionHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>05</span> &middot;
                  Availability
                </p>
                <h2 className={styles.sectionTitle}>
                  Two ways we can work together
                </h2>
              </div>
            </div>

            <div className={styles.lanesGrid}>
              <div className={styles.laneCard}>
                <p className={styles.laneTag}>
                  For recruiters &amp; hiring teams
                </p>
                <h3 className={styles.laneTitle}>Full-Time Roles</h3>
                <p className={styles.laneText}>
                  I’m exploring my next full-time chapter with a mission-driven
                  team that values thoughtful craft, clear communication, and
                  real ownership.
                </p>
                <ul className={styles.laneList}>
                  <li>Hands-on leadership &amp; cross-functional collaboration</li>
                  <li>Turning ambiguous goals into calm, shipped outcomes</li>
                  <li>Full resume &amp; detailed case walkthroughs on request</li>
                </ul>
              </div>

              <div className={styles.laneCard}>
                <p className={styles.laneTag}>For founders &amp; teams</p>
                <h3 className={styles.laneTitle}>Consulting &amp; Advisory</h3>
                <p className={styles.laneText}>
                  Need an experienced thought partner for a focused stretch? I
                  take on select engagements where clear thinking and fast
                  momentum make a difference.
                </p>
                <ul className={styles.laneList}>
                  <li>Product &amp; experience direction for early initiatives</li>
                  <li>Workflow simplification &amp; strategic clarity sprints</li>
                  <li>
                    Flexible scope—from a single workshop to ongoing advisory
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Warm Contact Band */}
          <section id="contact" className={styles.section}>
            <div className={styles.contactBox}>
              <div>
                <h2 className={styles.contactTitle}>
                  Let’s have a real conversation.
                </h2>
                <p className={styles.contactSub}>
                  Whether you’re reaching out about a role, a consulting
                  project, or just want to say hello—I read and reply to every
                  note personally.
                </p>
              </div>
              <a href="mailto:hello@example.com" className={styles.contactBtn}>
                Send me a note &rarr;
              </a>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <span>&copy; {new Date().getFullYear()} Oscar Medina</span>
          <div className={styles.footerLinks}>
            <a href="#contact" className={styles.footerLink}>
              Email
            </a>
            <a href="#contact" className={styles.footerLink}>
              LinkedIn
            </a>
            <button
              type="button"
              className={styles.footerLinkBtn}
              onClick={() => setIsBriefOpen(true)}
            >
              60-Sec Brief
            </button>
          </div>
        </footer>
      </div>

      {/* Slide-Over Case Study Reader Drawer */}
      {activeProject && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setActiveProjectId(null)}
        >
          <aside
            className={styles.drawerPanel}
            role="dialog"
            aria-modal="true"
            aria-label={activeProject.title}
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.drawerHeader}>
              <div className={styles.drawerHeaderLeft}>
                <span className={styles.monoIndex}>
                  CASE {activeProject.index} / 0{PROJECTS.length}
                </span>
                <span className={styles.drawerCat}>
                  {activeProject.category} &middot; {activeProject.year}
                </span>
              </div>
              <div className={styles.drawerHeaderActions}>
                <button
                  type="button"
                  className={styles.drawerNavBtn}
                  onClick={() => stepProject(-1)}
                  aria-label="Previous project"
                >
                  &larr; Prev
                </button>
                <button
                  type="button"
                  className={styles.drawerNavBtn}
                  onClick={() => stepProject(1)}
                  aria-label="Next project"
                >
                  Next &rarr;
                </button>
                <button
                  type="button"
                  className={styles.drawerCloseBtn}
                  onClick={() => setActiveProjectId(null)}
                >
                  Close
                </button>
              </div>
            </header>

            <div className={styles.drawerBody}>
              <p className={styles.drawerPlaceholderNotice}>
                {activeProject.placeholderNote}
              </p>
              <h2 className={styles.drawerTitle}>{activeProject.title}</h2>
              <p className={styles.drawerRole}>{activeProject.role}</p>

              <div className={styles.drawerMockupWrap}>
                <ProjectMockup
                  kind={activeProject.mockupKind}
                  projectTitle={activeProject.title}
                />
              </div>

              <div className={styles.drawerSection}>
                <h3 className={styles.drawerHeading}>The Context</h3>
                <p className={styles.drawerText}>
                  {activeProject.caseStudy.context}
                </p>
              </div>

              <div className={styles.drawerSection}>
                <h3 className={styles.drawerHeading}>What I Owned</h3>
                <ul className={styles.drawerList}>
                  {activeProject.caseStudy.owned.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.drawerSection}>
                <h3 className={styles.drawerHeading}>Key Decisions</h3>
                <ul className={styles.drawerList}>
                  {activeProject.caseStudy.decisions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.drawerOutcomeBox}>
                <h3 className={styles.drawerHeading}>Outcome</h3>
                <p className={styles.drawerText}>
                  {activeProject.caseStudy.outcome}
                </p>
              </div>

              <div className={styles.drawerFooterCta}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => {
                    const projectToAsk = activeProject;
                    setActiveProjectId(null);
                    askGuide(projectToAsk.guidePrompt, projectToAsk.title);
                  }}
                >
                  Ask the guide about this project &rarr;
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* 60-Second Recruiter & Client Brief Modal */}
      {isBriefOpen && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setIsBriefOpen(false)}
        >
          <section
            className={styles.briefModal}
            role="dialog"
            aria-modal="true"
            aria-label="60-Second Executive Brief"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.briefHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>BRIEF</span> &middot; For
                  Busy Recruiters &amp; Founders
                </p>
                <h2 className={styles.briefTitle}>
                  Oscar Medina in 60 Seconds
                </h2>
              </div>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => setIsBriefOpen(false)}
              >
                Close
              </button>
            </header>

            <div className={styles.briefGrid}>
              <div className={styles.briefCell}>
                <h3 className={styles.briefCellTitle}>Best Fit Roles</h3>
                <p className={styles.briefCellText}>
                  Hands-on Product Leadership, Principal/Staff Product &amp;
                  Experience Partner, or Founding Product Builder on
                  mission-driven teams.
                </p>
              </div>
              <div className={styles.briefCell}>
                <h3 className={styles.briefCellTitle}>Advisory &amp; Sprints</h3>
                <p className={styles.briefCellText}>
                  Focused clarity sprints, workflow simplification, 0-to-1
                  product direction, and human-first AI UX reviews.
                </p>
              </div>
              <div className={styles.briefCell}>
                <h3 className={styles.briefCellTitle}>Signature Strengths</h3>
                <p className={styles.briefCellText}>
                  Turning ambiguity into plain-English alignment, prototyping
                  real software early, and shipping calm, lasting work.
                </p>
              </div>
              <div className={styles.briefCell}>
                <h3 className={styles.briefCellTitle}>Next Step</h3>
                <p className={styles.briefCellText}>
                  Browse the 3 flagship interactive mockups or send a quick note
                  for a full resume and tailored walkthrough.
                </p>
              </div>
            </div>

            <footer className={styles.briefFooter}>
              <a
                href="#contact"
                className={styles.primaryBtn}
                onClick={() => setIsBriefOpen(false)}
              >
                Start a conversation &rarr;
              </a>
              <button
                type="button"
                className={styles.inlineGuideBtn}
                onClick={() => {
                  setIsBriefOpen(false);
                  askGuide(
                    "What kind of full-time roles is Oscar exploring?",
                    "60-Second Brief",
                  );
                }}
              >
                Ask the guide a question
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* Page-Aware Hideable SiteChat */}
      <SiteChat
        externalPrompt={externalPrompt}
        onResolveReply={handleResolveReply}
        onChatAction={handleChatAction}
      />
    </div>
  );
}
