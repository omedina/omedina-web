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

type FlowMode = "loop" | "out" | "in";

interface SystemHubDiagramProps {
  highlightedCapability?: CapabilityId | null;
  onClearCapability?: () => void;
}

interface SpokeGeometry {
  x: number;
  y: number;
  leftPct: string;
  topPct: string;
  outPath: string;
  inPath: string;
}

const VIEW_SIZE = 480;
const CENTER = 240;
const ORBIT_RADIUS = 178;
const AI_RING_RADIUS = 112;

function getSpokeGeometry(index: number, total: number): SpokeGeometry {
  const angleDeg = -90 + (360 / total) * index;
  const rad = (angleDeg * Math.PI) / 180;
  const x = CENTER + ORBIT_RADIUS * Math.cos(rad);
  const y = CENTER + ORBIT_RADIUS * Math.sin(rad);

  const midX = (CENTER + x) / 2;
  const midY = (CENTER + y) / 2;
  const perpX = -Math.sin(rad) * 18;
  const perpY = Math.cos(rad) * 18;
  const ctrlX = midX + perpX;
  const ctrlY = midY + perpY;

  return {
    x,
    y,
    leftPct: `${((x / VIEW_SIZE) * 100).toFixed(2)}%`,
    topPct: `${((y / VIEW_SIZE) * 100).toFixed(2)}%`,
    outPath: `M ${CENTER} ${CENTER} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`,
    inPath: `M ${x.toFixed(1)} ${y.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${CENTER} ${CENTER}`,
  };
}

const CENTER_PILLARS = [
  {
    label: "Living Specs",
    detail:
      "Always current. AI updates docs as decisions happen—never a stale wiki.",
  },
  {
    label: "Decision Log",
    detail:
      "Why every call was made, so teams and AI never re-litigate solved problems.",
  },
  {
    label: "Reusable Patterns",
    detail: "What worked on Project 01 immediately speeds up Project 08.",
  },
];

export function SystemHubDiagram({
  highlightedCapability = null,
  onClearCapability,
}: SystemHubDiagramProps) {
  const [selected, setSelected] = useState<"center" | number>(0);
  const [flowMode, setFlowMode] = useState<FlowMode>("loop");
  const [isAutoCycling, setIsAutoCycling] = useState(true);

  const activeCapabilityObj = highlightedCapability
    ? (CAPABILITIES.find((c) => c.id === highlightedCapability) ?? null)
    : null;

  // When a capability filter is selected from "What I do", snap to the first matching spoke
  useEffect(() => {
    if (!highlightedCapability) return;
    const firstMatchIdx = PROJECTS.findIndex((p) =>
      p.capabilities.includes(highlightedCapability),
    );
    if (firstMatchIdx >= 0) {
      setSelected(firstMatchIdx);
      setIsAutoCycling(false);
    }
  }, [highlightedCapability]);

  useEffect(() => {
    if (!isAutoCycling || selected === "center" || highlightedCapability) return;
    const timer = setInterval(() => {
      setSelected((prev) =>
        typeof prev === "number" ? (prev + 1) % PROJECTS.length : 0,
      );
    }, 3800);
    return () => clearInterval(timer);
  }, [isAutoCycling, selected, highlightedCapability]);

  const activeProject: ProjectItem | null =
    typeof selected === "number" ? (PROJECTS[selected] ?? PROJECTS[0]!) : null;

  const selectSpoke = (idx: number) => {
    setIsAutoCycling(false);
    setSelected(idx);
  };

  const selectCenter = () => {
    setIsAutoCycling(false);
    setSelected("center");
  };

  const showOut = flowMode === "loop" || flowMode === "out";
  const showIn = flowMode === "loop" || flowMode === "in";

  return (
    <div className={styles.hubShell}>
      {/* Left/Top: 3-Ring Animated Radial Architecture */}
      <div className={styles.hubVisualPane}>
        {/* Interactive Mode Switcher */}
        <div className={styles.hubStageHeader}>
          <div
            className={styles.hubModeTabs}
            role="tablist"
            aria-label="Diagram flow mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={flowMode === "loop"}
              className={`${styles.hubModeBtn} ${flowMode === "loop" ? styles.hubModeBtnActive : ""}`}
              onClick={() => setFlowMode("loop")}
            >
              Full loop
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={flowMode === "out"}
              className={`${styles.hubModeBtn} ${flowMode === "out" ? styles.hubModeBtnActive : ""}`}
              onClick={() => setFlowMode("out")}
            >
              Context out &rarr;
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={flowMode === "in"}
              className={`${styles.hubModeBtn} ${flowMode === "in" ? styles.hubModeBtnActive : ""}`}
              onClick={() => setFlowMode("in")}
            >
              &larr; Learnings in
            </button>
          </div>

          <button
            type="button"
            className={styles.hubCycleBtn}
            onClick={() => {
              if (selected === "center") setSelected(0);
              if (highlightedCapability && onClearCapability) {
                onClearCapability();
              }
              setIsAutoCycling((prev) => !prev);
            }}
          >
            {isAutoCycling && selected !== "center" && !highlightedCapability
              ? "Pause"
              : "Auto"}
          </button>
        </div>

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
          className={styles.radialWrap}
          aria-label="Interactive 3-ring architecture: Record of Truth at center, AI Thought Partner ring, and 8 project spokes"
        >
          <svg
            className={styles.radialSvg}
            viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
            role="presentation"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="hubCoreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#a85a3a" stopOpacity="0.2" />
                <stop offset="55%" stopColor="#a85a3a" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#a85a3a" stopOpacity="0" />
              </radialGradient>

              <filter
                id="packetGlow"
                x="-60%"
                y="-60%"
                width="220%"
                height="220%"
              >
                <feGaussianBlur stdDeviation="2.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <path
                id="aiRingTextPath"
                d={`M ${CENTER}, ${CENTER - AI_RING_RADIUS} A ${AI_RING_RADIUS},${AI_RING_RADIUS} 0 1,1 ${CENTER - 0.1},${CENTER - AI_RING_RADIUS}`}
              />
            </defs>

            <circle cx={CENTER} cy={CENTER} r="168" fill="url(#hubCoreGlow)" />

            <circle
              cx={CENTER}
              cy={CENTER}
              r={ORBIT_RADIUS}
              fill="none"
              stroke="#d6ccbe"
              strokeWidth="1"
              strokeDasharray="2 6"
            />

            <circle
              cx={CENTER}
              cy={CENTER}
              r={AI_RING_RADIUS}
              fill="rgba(168, 90, 58, 0.03)"
              stroke="#cfa996"
              strokeWidth="1"
              strokeDasharray="6 6"
              className={styles.aiRingSpin}
            />

            <text className={styles.aiRingLabel}>
              <textPath href="#aiRingTextPath" startOffset="4%">
                AI THOUGHT PARTNER &middot; UPKEEP &middot; SYNTHESIS &middot;
                CONTEXT &middot;
              </textPath>
            </text>

            {Array.from({ length: 24 }).map((_, i) => {
              const rad = (i * 15 * Math.PI) / 180;
              const isMajor = i % 6 === 0;
              const r1 = ORBIT_RADIUS + 14;
              const r2 = ORBIT_RADIUS + (isMajor ? 24 : 19);
              return (
                <line
                  key={i}
                  x1={CENTER + r1 * Math.cos(rad)}
                  y1={CENTER + r1 * Math.sin(rad)}
                  x2={CENTER + r2 * Math.cos(rad)}
                  y2={CENTER + r2 * Math.sin(rad)}
                  stroke={isMajor ? "#b9ae9e" : "#dcd3c6"}
                  strokeWidth={isMajor ? "1.2" : "0.9"}
                />
              );
            })}

            {PROJECTS.map((project, idx) => {
              const geo = getSpokeGeometry(idx, PROJECTS.length);
              const matchesFilter =
                !highlightedCapability ||
                project.capabilities.includes(highlightedCapability);
              const isPrimary = selected === idx;
              const isHighlighted =
                isPrimary ||
                selected === "center" ||
                (Boolean(highlightedCapability) && matchesFilter);
              const outId = `arc-out-${project.id}`;
              const inId = `arc-in-${project.id}`;

              return (
                <g key={project.id} opacity={matchesFilter ? 1 : 0.25}>
                  <path
                    id={outId}
                    d={geo.outPath}
                    fill="none"
                    stroke={
                      isPrimary
                        ? "#a85a3a"
                        : isHighlighted
                          ? "#c9967e"
                          : "#d9d0c3"
                    }
                    strokeWidth={isPrimary ? "2.2" : isHighlighted ? "1.5" : "1"}
                    className={styles.spokeLine}
                  />
                  <path id={inId} d={geo.inPath} fill="none" stroke="none" />

                  {isPrimary && (
                    <path
                      d={flowMode === "in" ? geo.inPath : geo.outPath}
                      fill="none"
                      stroke={flowMode === "in" ? "#1f1d1a" : "#a85a3a"}
                      strokeWidth="2.4"
                      strokeDasharray="5 8"
                      className={styles.spokeFlow}
                    />
                  )}

                  {!isPrimary && matchesFilter && showOut && (
                    <circle r="2.2" fill="#a85a3a" opacity="0.45">
                      <animateMotion
                        dur={`${4.2 + (idx % 3) * 1.1}s`}
                        begin={`${idx * 0.4}s`}
                        repeatCount="indefinite"
                      >
                        <mpath href={`#${outId}`} />
                      </animateMotion>
                    </circle>
                  )}

                  {!isPrimary && matchesFilter && flowMode === "in" && (
                    <circle r="2.2" fill="#1f1d1a" opacity="0.45">
                      <animateMotion
                        dur={`${4.0 + (idx % 3) * 0.9}s`}
                        begin={`${idx * 0.35}s`}
                        repeatCount="indefinite"
                      >
                        <mpath href={`#${inId}`} />
                      </animateMotion>
                    </circle>
                  )}

                  {isPrimary && showOut && (
                    <circle r="4.6" fill="#a85a3a" filter="url(#packetGlow)">
                      <animateMotion dur="1.8s" repeatCount="indefinite">
                        <mpath href={`#${outId}`} />
                      </animateMotion>
                    </circle>
                  )}
                  {isPrimary && showIn && (
                    <circle r="3.8" fill="#1f1d1a" filter="url(#packetGlow)">
                      <animateMotion
                        dur="1.8s"
                        begin="0.9s"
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

          {/* Tappable Center Hub Medallion */}
          <button
            type="button"
            className={`${styles.centerHub} ${selected === "center" ? styles.centerHubSelected : ""}`}
            onClick={selectCenter}
            aria-pressed={selected === "center"}
            aria-label="Inspect the Center Record of Truth"
          >
            <span className={styles.centerHubPulse} aria-hidden="true" />
            <span className={styles.centerHubEyebrow}>CORE · WIKI</span>
            <strong className={styles.centerHubTitle}>Record of Truth</strong>
            <span className={styles.centerHubSub}>Tap to inspect</span>
          </button>

          {/* 8 Interactive Project Spoke Nodes */}
          {PROJECTS.map((project, idx) => {
            const geo = getSpokeGeometry(idx, PROJECTS.length);
            const matchesFilter =
              !highlightedCapability ||
              project.capabilities.includes(highlightedCapability);
            const isPrimary = selected === idx;
            return (
              <button
                key={project.id}
                type="button"
                className={`${styles.spokeNode} ${isPrimary ? styles.spokeNodeActive : ""} ${!matchesFilter ? styles.spokeNodeDimmed : ""}`}
                style={{ left: geo.leftPct, top: geo.topPct }}
                onClick={() => selectSpoke(idx)}
                onMouseEnter={() => {
                  if (selected !== "center") selectSpoke(idx);
                }}
                aria-pressed={isPrimary}
                aria-label={`Project ${project.index}: ${project.title}`}
              >
                <span className={styles.spokeIdx}>{project.index}</span>
                <span className={styles.spokeLabel}>{project.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile Scrollable Project-Name Strip (makes all 8 names immediately scannable on iPhone) */}
        <div
          className={styles.mobileSpokeStrip}
          role="tablist"
          aria-label="Select project spoke"
        >
          {PROJECTS.map((project, idx) => {
            const isPrimary = selected === idx;
            const matchesFilter =
              !highlightedCapability ||
              project.capabilities.includes(highlightedCapability);
            return (
              <button
                key={project.id}
                type="button"
                role="tab"
                aria-selected={isPrimary}
                className={`${styles.mobileStripPill} ${isPrimary ? styles.mobileStripPillActive : ""} ${!matchesFilter ? styles.spokeNodeDimmed : ""}`}
                onClick={() => selectSpoke(idx)}
              >
                <span className={styles.spokeIdx}>{project.index}</span>
                <span>{project.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.hubLegend} aria-hidden="true">
          <span className={styles.legendItem}>
            <span className={styles.legendDotOut} />
            Context out
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendDotIn} />
            Learnings back
          </span>
          <span className={styles.legendHint}>Tap center or any spoke</span>
        </div>
      </div>

      {/* Right/Bottom: Live Informational Inspector Card (No modal — direct link to dedicated project page) */}
      {selected === "center" ? (
        <div className={styles.hubDetailCard}>
          <div className={styles.hubDetailMeta}>
            <span className={styles.monoIndex}>CORE LAYER</span>
            <span className={styles.spreadCategory}>Always-Current Wiki</span>
          </div>

          <h3 className={styles.hubDetailTitle}>One living record of truth</h3>
          <p className={styles.hubDetailSummary}>
            Everything I work on connects here. AI keeps it clean and current so
            I never start a project from a blank page.
          </p>

          <div className={styles.hubLoopList}>
            {CENTER_PILLARS.map((pillar) => (
              <div key={pillar.label} className={styles.hubLoopRow}>
                <span className={styles.hubLoopLabel}>{pillar.label}</span>
                <p className={styles.hubLoopText}>{pillar.detail}</p>
              </div>
            ))}
          </div>
        </div>
      ) : activeProject ? (
        <div className={styles.hubDetailCard}>
          <div className={styles.hubDetailMeta}>
            <span className={styles.monoIndex}>SPOKE {activeProject.index}</span>
            <span className={styles.spreadCategory}>
              {activeProject.category}
            </span>
            <span className={styles.monoYear}>{activeProject.year}</span>
          </div>

          <h3 className={styles.hubDetailTitle}>{activeProject.title}</h3>
          <p className={styles.hubDetailSummary}>{activeProject.summary}</p>

          <div className={styles.hubLoopList}>
            <div
              className={`${styles.hubLoopRow} ${flowMode === "out" ? styles.hubLoopRowHighlight : ""}`}
            >
              <span className={styles.hubLoopLabel}>
                Context from center &rarr;
              </span>
              <p className={styles.hubLoopText}>
                {activeProject.hubLoop.contextIn}
              </p>
            </div>
            <div
              className={`${styles.hubLoopRow} ${flowMode === "in" ? styles.hubLoopRowHighlight : ""}`}
            >
              <span className={styles.hubLoopLabel}>
                &larr; Learnings written back
              </span>
              <p className={styles.hubLoopText}>
                {activeProject.hubLoop.learningsBack}
              </p>
            </div>
          </div>

          <div className={styles.hubDetailActions}>
            <Link
              href={`/labs/01-warm-editorial/projects/${activeProject.id}`}
              className={styles.primaryBtn}
            >
              Open project page &rarr;
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
