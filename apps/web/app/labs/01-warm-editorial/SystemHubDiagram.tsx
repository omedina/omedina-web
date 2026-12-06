"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CAPABILITIES,
  PROJECTS,
  type CapabilityId,
  type ProjectItem,
} from "./projects-data";
import styles from "./warm-editorial.module.css";

interface SystemHubDiagramProps {
  highlightedCapability?: CapabilityId | null;
  onClearCapability?: () => void;
}

const CENTER_PILLARS = [
  {
    label: "Always current",
    detail:
      "AI updates the notes as work happens, so nothing ever goes stale.",
  },
  {
    label: "Every call recorded",
    detail:
      "Decisions and trade-offs live in one place—no repeating old conversations.",
  },
  {
    label: "Every build compounds",
    detail:
      "Patterns from earlier projects feed straight into whatever comes next.",
  },
];

// Graceful organic orbital coordinates (bowed gently so left/right projects feel airy & balanced)
const NODE_POSITIONS = [
  { x: 138, y: 68, side: "left" as const },
  { x: 96, y: 156, side: "left" as const },
  { x: 96, y: 264, side: "left" as const },
  { x: 138, y: 352, side: "left" as const },
  { x: 462, y: 68, side: "right" as const },
  { x: 504, y: 156, side: "right" as const },
  { x: 504, y: 264, side: "right" as const },
  { x: 462, y: 352, side: "right" as const },
];

function buildOrganicCurve(x: number, y: number, side: "left" | "right") {
  const cx = 300;
  const cy = 210;
  const pullX = side === "left" ? cx - 64 : cx + 64;
  const midY = cy + (y - cy) * 0.42;
  return {
    outPath: `M ${cx} ${cy} Q ${pullX} ${midY} ${x} ${y}`,
    inPath: `M ${x} ${y} Q ${pullX} ${midY} ${cx} ${cy}`,
  };
}

export function SystemHubDiagram({
  highlightedCapability = null,
  onClearCapability,
}: SystemHubDiagramProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [modalTarget, setModalTarget] = useState<"center" | ProjectItem | null>(
    null,
  );

  const activeCapabilityObj = highlightedCapability
    ? (CAPABILITIES.find((c) => c.id === highlightedCapability) ?? null)
    : null;

  useEffect(() => {
    if (!highlightedCapability) return;
    const firstMatchIdx = PROJECTS.findIndex((p) =>
      p.capabilities.includes(highlightedCapability),
    );
    if (firstMatchIdx >= 0) {
      setActiveIdx(firstMatchIdx);
    }
  }, [highlightedCapability]);

  useEffect(() => {
    if (modalTarget || highlightedCapability) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PROJECTS.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [modalTarget, highlightedCapability]);

  useEffect(() => {
    if (!modalTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModalTarget(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalTarget]);

  const leftProjects = PROJECTS.slice(0, 4);
  const rightProjects = PROJECTS.slice(4, 8);

  return (
    <>
      <div className={styles.editorialOrbitStage}>
        {activeCapabilityObj && onClearCapability && (
          <div className={styles.hubFilterRow}>
            <span>
              Highlighting: <strong>{activeCapabilityObj.title}</strong>
            </span>
            <button
              type="button"
              className={styles.filterClearBtn}
              onClick={onClearCapability}
            >
              Show all
            </button>
          </div>
        )}

        <div
          className={styles.orbitCanvas}
          aria-label="Living Record of Truth connected to 8 projects"
        >
          {/* Soft Botanical / Editorial Hairline SVG */}
          <svg
            className={styles.orbitSvg}
            viewBox="0 0 600 420"
            preserveAspectRatio="none"
            role="presentation"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="warmSunGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#d99b7c" stopOpacity="0.22" />
                <stop offset="50%" stopColor="#e8c7b4" stopOpacity="0.09" />
                <stop offset="100%" stopColor="#fbf8f3" stopOpacity="0" />
              </radialGradient>
              <filter id="softMote" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="2.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Warm watercolor-soft radiance at center */}
            <ellipse cx="300" cy="210" rx="220" ry="175" fill="url(#warmSunGlow)" />

            {/* Delicate celestial hairlines */}
            <ellipse
              cx="300"
              cy="210"
              rx="188"
              ry="152"
              fill="none"
              stroke="#e7dfd3"
              strokeWidth="1"
            />
            <ellipse
              cx="300"
              cy="210"
              rx="118"
              ry="96"
              fill="none"
              stroke="#ece4d9"
              strokeWidth="1"
            />

            {PROJECTS.map((project, idx) => {
              const pos = NODE_POSITIONS[idx] ?? NODE_POSITIONS[0]!;
              const { outPath, inPath } = buildOrganicCurve(
                pos.x,
                pos.y,
                pos.side,
              );
              const matchesFilter =
                !highlightedCapability ||
                project.capabilities.includes(highlightedCapability);
              const isActive = idx === activeIdx;
              const outId = `orb-out-${project.id}`;
              const inId = `orb-in-${project.id}`;

              return (
                <g key={project.id} opacity={matchesFilter ? 1 : 0.18}>
                  <path
                    id={outId}
                    d={outPath}
                    fill="none"
                    stroke={isActive ? "#b86b4b" : "#ded5c8"}
                    strokeWidth={isActive ? "1.6" : "1"}
                    vectorEffect="non-scaling-stroke"
                    className={styles.spokeLine}
                  />
                  <path id={inId} d={inPath} fill="none" stroke="none" />

                  {/* Gentle drifting warm motes */}
                  {matchesFilter && (
                    <circle
                      r={isActive ? "3.8" : "2.1"}
                      fill="#a85a3a"
                      opacity={isActive ? "0.9" : "0.38"}
                      filter={isActive ? "url(#softMote)" : undefined}
                    >
                      <animateMotion
                        dur={isActive ? "2.6s" : `${5.2 + (idx % 3) * 1.1}s`}
                        begin={isActive ? "0s" : `${idx * 0.5}s`}
                        repeatCount="indefinite"
                      >
                        <mpath href={`#${outId}`} />
                      </animateMotion>
                    </circle>
                  )}

                  {isActive && matchesFilter && (
                    <circle
                      r="2.8"
                      fill="#8a6c57"
                      opacity="0.7"
                      filter="url(#softMote)"
                    >
                      <animateMotion
                        dur="2.6s"
                        begin="1.3s"
                        repeatCount="indefinite"
                      >
                        <mpath href={`#${inId}`} />
                      </animateMotion>
                    </circle>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Bowed Editorial Layout: Left 4 Airy Pills | Warm Ivory Core | Right 4 Airy Pills */}
          <div className={styles.orbitGrid}>
            <div className={styles.orbitColLeft}>
              {leftProjects.map((project, idx) => {
                const isActive = idx === activeIdx;
                const matchesFilter =
                  !highlightedCapability ||
                  project.capabilities.includes(highlightedCapability);
                const isOuterRow = idx === 0 || idx === 3;
                return (
                  <button
                    key={project.id}
                    type="button"
                    className={`${styles.orbitPill} ${isOuterRow ? styles.orbitPillInsetLeft : ""} ${isActive ? styles.orbitPillActive : ""} ${!matchesFilter ? styles.spokeNodeDimmed : ""}`}
                    onClick={() => {
                      setActiveIdx(idx);
                      setModalTarget(project);
                    }}
                    onMouseEnter={() => setActiveIdx(idx)}
                  >
                    <span className={styles.orbitDot} aria-hidden="true" />
                    <span className={styles.orbitName}>
                      {project.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className={styles.orbitCenterCol}>
              <button
                type="button"
                className={styles.orbitCenterMedallion}
                onClick={() => setModalTarget("center")}
                aria-label="Inspect Record of Truth"
              >
                <span className={styles.orbitHalo} aria-hidden="true" />
                <span className={styles.orbitCenterLine1}>Record</span>
                <em className={styles.orbitCenterLine2}>of Truth</em>
              </button>
            </div>

            <div className={styles.orbitColRight}>
              {rightProjects.map((project, offset) => {
                const idx = offset + 4;
                const isActive = idx === activeIdx;
                const matchesFilter =
                  !highlightedCapability ||
                  project.capabilities.includes(highlightedCapability);
                const isOuterRow = offset === 0 || offset === 3;
                return (
                  <button
                    key={project.id}
                    type="button"
                    className={`${styles.orbitPill} ${styles.orbitPillRight} ${isOuterRow ? styles.orbitPillInsetRight : ""} ${isActive ? styles.orbitPillActive : ""} ${!matchesFilter ? styles.spokeNodeDimmed : ""}`}
                    onClick={() => {
                      setActiveIdx(idx);
                      setModalTarget(project);
                    }}
                    onMouseEnter={() => setActiveIdx(idx)}
                  >
                    <span className={styles.orbitName}>
                      {project.shortLabel}
                    </span>
                    <span className={styles.orbitDot} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className={styles.orbitWhisper}>
          Tap any project or the center to explore
        </p>
      </div>

      {/* Calm Editorial Modal (works seamlessly on mobile & desktop) */}
      {modalTarget && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setModalTarget(null)}
        >
          <section
            className={styles.briefModal}
            role="dialog"
            aria-modal="true"
            aria-label={
              modalTarget === "center" ? "Record of Truth" : modalTarget.title
            }
            onClick={(event) => event.stopPropagation()}
          >
            {modalTarget === "center" ? (
              <>
                <header className={styles.briefHeader}>
                  <div>
                    <p className={styles.sectionKicker}>The Center</p>
                    <h2 className={styles.briefTitle}>
                      One living record of truth
                    </h2>
                  </div>
                  <button
                    type="button"
                    className={styles.drawerCloseBtn}
                    onClick={() => setModalTarget(null)}
                  >
                    Close
                  </button>
                </header>

                <p className={styles.drawerText} style={{ marginBottom: "1.2rem" }}>
                  Everything I work on ties back here. AI keeps it clean and up
                  to date so I never start a project from scratch.
                </p>

                <div className={styles.pitchStack}>
                  {CENTER_PILLARS.map((pillar) => (
                    <div key={pillar.label} className={styles.pitchBlock}>
                      <span className={styles.pitchLabel}>{pillar.label}</span>
                      <p className={styles.pitchBody}>{pillar.detail}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <header className={styles.briefHeader}>
                  <div>
                    <p className={styles.sectionKicker}>
                      <span className={styles.monoIndex}>
                        {modalTarget.index}
                      </span>{" "}
                      &middot; {modalTarget.category} &middot;{" "}
                      {modalTarget.year}
                    </p>
                    <h2 className={styles.briefTitle}>{modalTarget.title}</h2>
                  </div>
                  <button
                    type="button"
                    className={styles.drawerCloseBtn}
                    onClick={() => setModalTarget(null)}
                  >
                    Close
                  </button>
                </header>

                <p className={styles.drawerText} style={{ marginBottom: "1.2rem" }}>
                  {modalTarget.summary}
                </p>

                <div className={styles.pitchStack}>
                  <div className={styles.pitchBlock}>
                    <span className={styles.pitchLabel}>Before</span>
                    <p className={styles.pitchBody}>
                      {modalTarget.caseStudy.before}
                    </p>
                  </div>
                  <div className={styles.pitchAskBox}>
                    <span className={styles.pitchLabel}>After</span>
                    <p className={styles.pitchBody}>
                      {modalTarget.caseStudy.after}
                    </p>
                  </div>
                  <div className={styles.pitchBlock}>
                    <span className={styles.pitchLabel}>
                      Tied to the Record of Truth
                    </span>
                    <p className={styles.pitchBody}>
                      {modalTarget.hubLoop.contextIn}{" "}
                      {modalTarget.hubLoop.learningsBack}
                    </p>
                  </div>
                </div>

                <footer className={styles.briefFooter}>
                  <Link
                    href={`/labs/01-warm-editorial/projects/${modalTarget.id}`}
                    className={styles.primaryBtn}
                    onClick={() => setModalTarget(null)}
                  >
                    Open full project page &rarr;
                  </Link>
                </footer>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
