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

// 4 rows aligned at 12.5%, 37.5%, 62.5%, 87.5% of viewBox height (400)
const ROW_Y = [50, 150, 250, 350] as const;

function buildCurvePaths(side: "left" | "right", rowIdx: number) {
  const y = ROW_Y[rowIdx] ?? 200;
  const cx = 300;
  const cy = 200;
  const endX = side === "left" ? 196 : 404;
  const c1x = side === "left" ? 256 : 344;
  const c2x = side === "left" ? 236 : 364;

  return {
    outPath: `M ${cx} ${cy} C ${c1x} ${cy}, ${c2x} ${y}, ${endX} ${y}`,
    inPath: `M ${endX} ${y} C ${c2x} ${y}, ${c1x} ${cy}, ${cx} ${cy}`,
    endX,
    y,
  };
}

export function SystemHubDiagram({
  highlightedCapability = null,
  onClearCapability,
}: SystemHubDiagramProps) {
  const [selected, setSelected] = useState<"center" | number>(0);
  const [flowMode, setFlowMode] = useState<FlowMode>("loop");
  const [isAutoCycling, setIsAutoCycling] = useState(true);

  const leftProjects = PROJECTS.slice(0, 4);
  const rightProjects = PROJECTS.slice(4, 8);

  const activeCapabilityObj = highlightedCapability
    ? (CAPABILITIES.find((c) => c.id === highlightedCapability) ?? null)
    : null;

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
      {/* World-Class Architectural Constellation Stage */}
      <div className={styles.hubStageCard}>
        {/* Top Control Bar */}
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
              Context &rarr;
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={flowMode === "in"}
              className={`${styles.hubModeBtn} ${flowMode === "in" ? styles.hubModeBtnActive : ""}`}
              onClick={() => setFlowMode("in")}
            >
              &larr; Learnings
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

        {/* Constellation Canvas: 4 Left Project Nodes <-> Compact Core Wiki <-> 4 Right Project Nodes */}
        <div
          className={styles.constellationWrap}
          aria-label="Interactive architecture: Living Record of Truth at center feeding 8 projects"
        >
          {/* Precision S-Curve SVG Traces */}
          <svg
            className={styles.constellationSvg}
            viewBox="0 0 600 400"
            preserveAspectRatio="none"
            role="presentation"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="coreHaloGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#a85a3a" stopOpacity="0.22" />
                <stop offset="55%" stopColor="#a85a3a" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#a85a3a" stopOpacity="0" />
              </radialGradient>
              <filter
                id="traceGlow"
                x="-40%"
                y="-40%"
                width="180%"
                height="180%"
              >
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Warm ambient center glow */}
            <ellipse cx="300" cy="200" rx="115" ry="125" fill="url(#coreHaloGrad)" />

            {/* Subtle vertical axis & AI abstraction halo */}
            <line
              x1="300"
              y1="20"
              x2="300"
              y2="380"
              stroke="#e5ddd0"
              strokeWidth="1"
              strokeDasharray="2 6"
            />

            {PROJECTS.map((project, idx) => {
              const side = idx < 4 ? "left" : "right";
              const rowIdx = idx < 4 ? idx : idx - 4;
              const { outPath, inPath, endX, y } = buildCurvePaths(side, rowIdx);
              const matchesFilter =
                !highlightedCapability ||
                project.capabilities.includes(highlightedCapability);
              const isPrimary = selected === idx;
              const isAllLit = selected === "center";
              const outId = `c-out-${project.id}`;
              const inId = `c-in-${project.id}`;

              return (
                <g key={project.id} opacity={matchesFilter ? 1 : 0.2}>
                  {/* Base curved fiber */}
                  <path
                    id={outId}
                    d={outPath}
                    fill="none"
                    stroke={
                      isPrimary
                        ? "#a85a3a"
                        : isAllLit
                          ? "#c68b70"
                          : "#d9d0c2"
                    }
                    strokeWidth={isPrimary ? "2.4" : isAllLit ? "1.5" : "1.15"}
                    vectorEffect="non-scaling-stroke"
                    className={styles.spokeLine}
                  />
                  <path id={inId} d={inPath} fill="none" stroke="none" />

                  {/* Connection terminal dot at card edge */}
                  <circle
                    cx={endX}
                    cy={y}
                    r={isPrimary ? "3.5" : "2.2"}
                    fill={isPrimary ? "#a85a3a" : "#c6bba9"}
                  />

                  {/* Animated flow dash on primary path */}
                  {isPrimary && (
                    <path
                      d={flowMode === "in" ? inPath : outPath}
                      fill="none"
                      stroke={flowMode === "in" ? "#1f1d1a" : "#a85a3a"}
                      strokeWidth="2.5"
                      strokeDasharray="6 9"
                      vectorEffect="non-scaling-stroke"
                      className={styles.spokeFlow}
                    />
                  )}

                  {/* Quiet ambient packets on inactive lines */}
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

                  {/* Luminous glowing packets on active line */}
                  {isPrimary && showOut && (
                    <circle r="4.5" fill="#a85a3a" filter="url(#traceGlow)">
                      <animateMotion dur="1.6s" repeatCount="indefinite">
                        <mpath href={`#${outId}`} />
                      </animateMotion>
                    </circle>
                  )}
                  {isPrimary && showIn && (
                    <circle r="3.6" fill="#1f1d1a" filter="url(#traceGlow)">
                      <animateMotion
                        dur="1.6s"
                        begin="0.8s"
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

          {/* 3-Column Interactive Grid: Left 4 Projects | Compact Core Wiki | Right 4 Projects */}
          <div className={styles.constellationGrid}>
            {/* Left Column (Projects 01-04) */}
            <div className={styles.constellationCol}>
              {leftProjects.map((project, idx) => {
                const isPrimary = selected === idx;
                const matchesFilter =
                  !highlightedCapability ||
                  project.capabilities.includes(highlightedCapability);
                return (
                  <button
                    key={project.id}
                    type="button"
                    className={`${styles.projectNodeCard} ${isPrimary ? styles.projectNodeCardActive : ""} ${!matchesFilter ? styles.spokeNodeDimmed : ""}`}
                    onClick={() => selectSpoke(idx)}
                    onMouseEnter={() => {
                      if (selected !== "center") selectSpoke(idx);
                    }}
                    aria-pressed={isPrimary}
                  >
                    <span className={styles.projectNodeTop}>
                      <span className={styles.projectNodeIdx}>
                        {project.index}
                      </span>
                      <span className={styles.projectNodeCat}>
                        {project.category}
                      </span>
                    </span>
                    <span className={styles.projectNodeName}>
                      {project.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Center Column: Compact Jewel-Like Record of Truth Core */}
            <div className={styles.constellationCenterCol}>
              <button
                type="button"
                className={`${styles.coreJewel} ${selected === "center" ? styles.coreJewelActive : ""}`}
                onClick={selectCenter}
                aria-pressed={selected === "center"}
                aria-label="Inspect the Center Record of Truth"
              >
                <span className={styles.coreRingOuter} aria-hidden="true" />
                <span className={styles.coreRingInner} aria-hidden="true" />
                <span className={styles.coreMicro}>WIKI</span>
                <strong className={styles.coreName}>Truth</strong>
              </button>
              <span className={styles.coreCaption}>AI Context Layer</span>
            </div>

            {/* Right Column (Projects 05-08) */}
            <div className={styles.constellationCol}>
              {rightProjects.map((project, offset) => {
                const idx = offset + 4;
                const isPrimary = selected === idx;
                const matchesFilter =
                  !highlightedCapability ||
                  project.capabilities.includes(highlightedCapability);
                return (
                  <button
                    key={project.id}
                    type="button"
                    className={`${styles.projectNodeCard} ${styles.projectNodeCardRight} ${isPrimary ? styles.projectNodeCardActive : ""} ${!matchesFilter ? styles.spokeNodeDimmed : ""}`}
                    onClick={() => selectSpoke(idx)}
                    onMouseEnter={() => {
                      if (selected !== "center") selectSpoke(idx);
                    }}
                    aria-pressed={isPrimary}
                  >
                    <span className={styles.projectNodeTop}>
                      <span className={styles.projectNodeIdx}>
                        {project.index}
                      </span>
                      <span className={styles.projectNodeCat}>
                        {project.category}
                      </span>
                    </span>
                    <span className={styles.projectNodeName}>
                      {project.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Clean Legend */}
        <div className={styles.hubLegend} aria-hidden="true">
          <span className={styles.legendItem}>
            <span className={styles.legendDotOut} />
            Context out
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendDotIn} />
            Learnings back
          </span>
          <span className={styles.legendHint}>Tap any project or core</span>
        </div>
      </div>

      {/* Bottom/Right: Live Informational Readout Panel */}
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
            <span className={styles.monoIndex}>PROJECT {activeProject.index}</span>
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
