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
  onAskRecordOfTruth: (prompt: string, contextLabel?: string) => void;
}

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
  onAskRecordOfTruth,
}: SystemHubDiagramProps) {
  const [ambientIdx, setAmbientIdx] = useState(0);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [centerAwake, setCenterAwake] = useState(false);

  const activeCapabilityObj = highlightedCapability
    ? (CAPABILITIES.find((c) => c.id === highlightedCapability) ?? null)
    : null;

  useEffect(() => {
    if (!highlightedCapability) return;
    const firstMatchIdx = PROJECTS.findIndex((p) =>
      p.capabilities.includes(highlightedCapability),
    );
    if (firstMatchIdx >= 0) {
      setExpandedIdx(firstMatchIdx);
      setAmbientIdx(firstMatchIdx);
    }
  }, [highlightedCapability]);

  useEffect(() => {
    if (expandedIdx !== null || highlightedCapability) return;
    const timer = setInterval(() => {
      setAmbientIdx((prev) => (prev + 1) % PROJECTS.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [expandedIdx, highlightedCapability]);

  useEffect(() => {
    if (expandedIdx === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpandedIdx(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expandedIdx]);

  const leftProjects = PROJECTS.slice(0, 4);
  const rightProjects = PROJECTS.slice(4, 8);
  const expandedProject: ProjectItem | null =
    expandedIdx !== null ? (PROJECTS[expandedIdx] ?? null) : null;
  const focusedIdx = expandedIdx ?? ambientIdx;

  const handleToggleProject = (idx: number) => {
    setCenterAwake(false);
    setAmbientIdx(idx);
    setExpandedIdx((prev) => (prev === idx ? null : idx));
  };

  const handleWakeCenter = () => {
    setExpandedIdx(null);
    setCenterAwake(true);
    setTimeout(() => setCenterAwake(false), 1800);
    onAskRecordOfTruth(
      "Hi — tell me what Oscar has been working on, or how I can check fit with a job description.",
      "Record of Truth",
    );
  };

  return (
    <div className={styles.editorialOrbitStage}>
      {activeCapabilityObj && onClearCapability && (
        <div className={styles.hubFilterRow}>
          <span>
            Highlighting: <strong>{activeCapabilityObj.title}</strong>
          </span>
          <button
            type="button"
            className={styles.filterClearBtn}
            onClick={() => {
              setExpandedIdx(null);
              onClearCapability();
            }}
          >
            Show all
          </button>
        </div>
      )}

      <div
        className={styles.orbitCanvas}
        aria-label="Living Record of Truth connected to 8 projects"
      >
        <svg
          className={styles.orbitSvg}
          viewBox="0 0 600 420"
          preserveAspectRatio="none"
          role="presentation"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="warmSunGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#d99b7c" stopOpacity="0.24" />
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

          <ellipse
            cx="300"
            cy="210"
            rx="220"
            ry="175"
            fill="url(#warmSunGlow)"
          />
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
            const isActive = idx === focusedIdx || centerAwake;
            const isReceded = expandedIdx !== null && expandedIdx !== idx;
            const outId = `orb-out-${project.id}`;
            const inId = `orb-in-${project.id}`;

            return (
              <g
                key={project.id}
                opacity={!matchesFilter ? 0.14 : isReceded ? 0.28 : 1}
              >
                <path
                  id={outId}
                  d={outPath}
                  fill="none"
                  stroke={isActive ? "#b86b4b" : "#ded5c8"}
                  strokeWidth={isActive ? "1.8" : "1"}
                  vectorEffect="non-scaling-stroke"
                  className={styles.spokeLine}
                />
                <path id={inId} d={inPath} fill="none" stroke="none" />

                {matchesFilter && (
                  <circle
                    r={isActive ? "3.8" : "2.1"}
                    fill="#a85a3a"
                    opacity={isActive ? "0.95" : "0.38"}
                    filter={isActive ? "url(#softMote)" : undefined}
                  >
                    <animateMotion
                      dur={isActive ? "2.3s" : `${5.2 + (idx % 3) * 1.1}s`}
                      begin={isActive ? "0s" : `${idx * 0.5}s`}
                      repeatCount="indefinite"
                    >
                      <mpath href={`#${outId}`} />
                    </animateMotion>
                  </circle>
                )}

                {isActive && matchesFilter && (
                  <circle
                    r="2.9"
                    fill="#6e5645"
                    opacity="0.75"
                    filter="url(#softMote)"
                  >
                    <animateMotion
                      dur="2.3s"
                      begin="1.15s"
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

        <div className={styles.orbitGrid}>
          <div className={styles.orbitColLeft}>
            {leftProjects.map((project, idx) => {
              const isSelected = idx === expandedIdx;
              const isLit = idx === focusedIdx;
              const isReceded = expandedIdx !== null && expandedIdx !== idx;
              const matchesFilter =
                !highlightedCapability ||
                project.capabilities.includes(highlightedCapability);
              const isOuterRow = idx === 0 || idx === 3;

              return (
                <button
                  key={project.id}
                  type="button"
                  aria-expanded={isSelected}
                  className={`${styles.orbitPill} ${isOuterRow ? styles.orbitPillInsetLeft : ""} ${isLit ? styles.orbitPillActive : ""} ${isReceded || !matchesFilter ? styles.orbitPillReceded : ""}`}
                  onClick={() => handleToggleProject(idx)}
                  onMouseEnter={() => {
                    if (expandedIdx === null) setAmbientIdx(idx);
                  }}
                >
                  <span className={styles.orbitDot} aria-hidden="true" />
                  <span className={styles.orbitName}>{project.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className={styles.orbitCenterCol}>
            <button
              type="button"
              className={`${styles.orbitCenterMedallion} ${centerAwake ? styles.orbitCenterAwake : ""}`}
              onClick={handleWakeCenter}
              aria-label="Talk to Oscar's Record of Truth AI guide"
            >
              <span className={styles.orbitHalo} aria-hidden="true" />
              <span className={styles.orbitCenterLine1}>Record</span>
              <em className={styles.orbitCenterLine2}>of Truth</em>
              <span className={styles.orbitCenterHint}>Ask AI</span>
            </button>
          </div>

          <div className={styles.orbitColRight}>
            {rightProjects.map((project, offset) => {
              const idx = offset + 4;
              const isSelected = idx === expandedIdx;
              const isLit = idx === focusedIdx;
              const isReceded = expandedIdx !== null && expandedIdx !== idx;
              const matchesFilter =
                !highlightedCapability ||
                project.capabilities.includes(highlightedCapability);
              const isOuterRow = offset === 0 || offset === 3;

              return (
                <button
                  key={project.id}
                  type="button"
                  aria-expanded={isSelected}
                  className={`${styles.orbitPill} ${styles.orbitPillRight} ${isOuterRow ? styles.orbitPillInsetRight : ""} ${isLit ? styles.orbitPillActive : ""} ${isReceded || !matchesFilter ? styles.orbitPillReceded : ""}`}
                  onClick={() => handleToggleProject(idx)}
                  onMouseEnter={() => {
                    if (expandedIdx === null) setAmbientIdx(idx);
                  }}
                >
                  <span className={styles.orbitName}>{project.shortLabel}</span>
                  <span className={styles.orbitDot} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Choreographed In-Place Expansion Panel (smooth CSS grid-rows unfurl, zero modal jump) */}
      <div
        className={`${styles.orbitExpandShell} ${expandedProject ? styles.orbitExpandOpen : ""}`}
        aria-live="polite"
      >
        <div className={styles.orbitExpandInner}>
          {expandedProject && (
            <div className={styles.orbitExpandCard}>
              <div className={styles.orbitExpandTop}>
                <div className={styles.hubDetailMeta}>
                  <span className={styles.monoIndex}>
                    {expandedProject.index}
                  </span>
                  <span className={styles.spreadCategory}>
                    {expandedProject.category}
                  </span>
                  <span className={styles.monoYear}>
                    {expandedProject.year}
                  </span>
                </div>
                <button
                  type="button"
                  className={styles.orbitExpandClose}
                  onClick={() => setExpandedIdx(null)}
                  aria-label="Collapse project preview"
                >
                  Close &times;
                </button>
              </div>

              <h3 className={styles.orbitExpandTitle}>
                {expandedProject.title}
              </h3>

              <div className={styles.orbitContrastRow}>
                <div className={styles.orbitContrastBox}>
                  <span className={styles.contrastTag}>Before</span>
                  <p className={styles.orbitContrastText}>
                    {expandedProject.caseStudy.before}
                  </p>
                </div>
                <div
                  className={`${styles.orbitContrastBox} ${styles.orbitContrastBoxAfter}`}
                >
                  <span className={styles.contrastTagAccent}>After</span>
                  <p className={styles.orbitContrastText}>
                    {expandedProject.caseStudy.after}
                  </p>
                </div>
              </div>

              <p className={styles.orbitLoopNote}>
                <strong>Record of Truth loop:</strong>{" "}
                {expandedProject.hubLoop.contextIn}{" "}
                {expandedProject.hubLoop.learningsBack}
              </p>

              <div className={styles.orbitExpandActions}>
                <Link
                  href={`/labs/01-warm-editorial/projects/${expandedProject.id}`}
                  className={styles.primaryBtn}
                >
                  Open full project page &rarr;
                </Link>
                <button
                  type="button"
                  className={styles.inlineGuideBtn}
                  onClick={() =>
                    onAskRecordOfTruth(
                      expandedProject.guidePrompt,
                      expandedProject.title,
                    )
                  }
                >
                  Ask Record of Truth
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {!expandedProject && (
        <p className={styles.orbitWhisper}>
          Tap any project to expand &middot; Tap <strong>Record of Truth</strong>{" "}
          to talk to my AI guide
        </p>
      )}
    </div>
  );
}
