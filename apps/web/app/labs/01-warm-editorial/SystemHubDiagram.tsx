"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PROJECTS, type ProjectItem } from "./projects-data";
import styles from "./warm-editorial.module.css";

interface SpokeCoord {
  x: number;
  y: number;
  leftPct: string;
  topPct: string;
}

const VIEW_SIZE = 440;
const CENTER = 220;
const ORBIT_RADIUS = 160;

function getSpokeCoords(index: number, total: number): SpokeCoord {
  const angleDeg = -90 + (360 / total) * index;
  const rad = (angleDeg * Math.PI) / 180;
  const x = CENTER + ORBIT_RADIUS * Math.cos(rad);
  const y = CENTER + ORBIT_RADIUS * Math.sin(rad);
  return {
    x,
    y,
    leftPct: `${((x / VIEW_SIZE) * 100).toFixed(2)}%`,
    topPct: `${((y / VIEW_SIZE) * 100).toFixed(2)}%`,
  };
}

export function SystemHubDiagram() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isAutoCycling, setIsAutoCycling] = useState(true);

  useEffect(() => {
    if (!isAutoCycling) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PROJECTS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [isAutoCycling]);

  const activeProject: ProjectItem = PROJECTS[activeIdx] ?? PROJECTS[0]!;

  const selectSpoke = (idx: number) => {
    setIsAutoCycling(false);
    setActiveIdx(idx);
  };

  return (
    <div className={styles.hubShell}>
      {/* World-Class Radial Hub & Spoke Stage (Renders on BOTH mobile & desktop) */}
      <div className={styles.hubVisualPane}>
        <div className={styles.hubStageHeader}>
          <span className={styles.hubLiveBadge}>
            <span className={styles.hubLiveDot} aria-hidden="true" />
            Living Context Loop
          </span>
          <button
            type="button"
            className={styles.hubCycleBtn}
            onClick={() => setIsAutoCycling((prev) => !prev)}
          >
            {isAutoCycling ? "Pause flow" : "Auto flow"}
          </button>
        </div>

        <div
          className={styles.radialWrap}
          aria-label="Interactive hub and spoke diagram: Living Record of Truth at center with 8 project spokes"
        >
          <svg
            className={styles.radialSvg}
            viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
            role="presentation"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="hubAmbientGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#a85a3a" stopOpacity="0.16" />
                <stop offset="65%" stopColor="#a85a3a" stopOpacity="0.03" />
                <stop offset="100%" stopColor="#a85a3a" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Warm radial glow behind center */}
            <circle cx={CENTER} cy={CENTER} r="135" fill="url(#hubAmbientGlow)" />

            {/* Architectural concentric orbit rings */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={ORBIT_RADIUS}
              fill="none"
              stroke="#d5cbbd"
              strokeWidth="1"
              strokeDasharray="2 5"
            />
            <circle
              cx={CENTER}
              cy={CENTER}
              r="112"
              fill="none"
              stroke="#e1d9cc"
              strokeWidth="1"
            />
            <circle
              cx={CENTER}
              cy={CENTER}
              r="76"
              fill="none"
              stroke="#d5cbbd"
              strokeWidth="1"
            />

            {/* Subtle compass ticks */}
            {[0, 90, 180, 270].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = CENTER + 178 * Math.cos(rad);
              const y1 = CENTER + 178 * Math.sin(rad);
              const x2 = CENTER + 188 * Math.cos(rad);
              const y2 = CENTER + 188 * Math.sin(rad);
              return (
                <line
                  key={deg}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#c8bfb0"
                  strokeWidth="1"
                />
              );
            })}

            {/* Spokes + Animated Bidirectional Data Packets */}
            {PROJECTS.map((project, idx) => {
              const coord = getSpokeCoords(idx, PROJECTS.length);
              const isActive = idx === activeIdx;
              const outPathId = `spoke-out-${project.id}`;
              const inPathId = `spoke-in-${project.id}`;

              return (
                <g key={project.id}>
                  <path
                    id={outPathId}
                    d={`M ${CENTER} ${CENTER} L ${coord.x} ${coord.y}`}
                    fill="none"
                    stroke={isActive ? "#a85a3a" : "#d8cfc2"}
                    strokeWidth={isActive ? "2" : "1"}
                    className={styles.spokeLine}
                  />
                  <path
                    id={inPathId}
                    d={`M ${coord.x} ${coord.y} L ${CENTER} ${CENTER}`}
                    fill="none"
                    stroke="none"
                  />

                  {/* Subtle ambient pulse on inactive spokes so the system feels alive */}
                  {!isActive && (
                    <circle r="2.2" fill="#b7aa98" opacity="0.55">
                      <animateMotion
                        dur={`${4.5 + (idx % 3) * 1.1}s`}
                        begin={`${idx * 0.45}s`}
                        repeatCount="indefinite"
                      >
                        <mpath href={`#${outPathId}`} />
                      </animateMotion>
                    </circle>
                  )}

                  {/* Active spoke: dashed stream + bright outward (context) & inward (learnings) pulses */}
                  {isActive && (
                    <>
                      <line
                        x1={CENTER}
                        y1={CENTER}
                        x2={coord.x}
                        y2={coord.y}
                        stroke="#a85a3a"
                        strokeWidth="2.5"
                        strokeDasharray="4 7"
                        className={styles.spokeFlow}
                      />
                      <circle r="4.5" fill="#a85a3a">
                        <animateMotion dur="1.7s" repeatCount="indefinite">
                          <mpath href={`#${outPathId}`} />
                        </animateMotion>
                      </circle>
                      <circle r="3.5" fill="#1f1d1a">
                        <animateMotion
                          dur="1.7s"
                          begin="0.85s"
                          repeatCount="indefinite"
                        >
                          <mpath href={`#${inPathId}`} />
                        </animateMotion>
                      </circle>
                    </>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Center Hub Medallion */}
          <div className={styles.centerHub}>
            <span className={styles.centerHubPulse} aria-hidden="true" />
            <span className={styles.centerHubEyebrow}>WIKI · TRUTH</span>
            <strong className={styles.centerHubTitle}>Record of Truth</strong>
            <span className={styles.centerHubSub}>Always-current context</span>
          </div>

          {/* 8 Interactive Spoke Nodes */}
          {PROJECTS.map((project, idx) => {
            const coord = getSpokeCoords(idx, PROJECTS.length);
            const isActive = idx === activeIdx;
            return (
              <button
                key={project.id}
                type="button"
                className={`${styles.spokeNode} ${isActive ? styles.spokeNodeActive : ""}`}
                style={{ left: coord.leftPct, top: coord.topPct }}
                onClick={() => selectSpoke(idx)}
                onMouseEnter={() => selectSpoke(idx)}
                aria-pressed={isActive}
                aria-label={`Project ${project.index}: ${project.title}`}
              >
                <span className={styles.spokeIdx}>{project.index}</span>
                <span className={styles.spokeLabel}>{project.shortLabel}</span>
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
          <span className={styles.legendHint}>Tap any spoke</span>
        </div>
      </div>

      {/* Active Spoke Readout Card */}
      <div className={styles.hubDetailCard}>
        <div className={styles.hubDetailMeta}>
          <span className={styles.monoIndex}>SPOKE {activeProject.index}</span>
          <span className={styles.spreadCategory}>{activeProject.category}</span>
          <span className={styles.monoYear}>{activeProject.year}</span>
        </div>

        <h3 className={styles.hubDetailTitle}>{activeProject.title}</h3>
        <p className={styles.hubDetailSummary}>{activeProject.summary}</p>

        <div className={styles.hubLoopList}>
          <div className={styles.hubLoopRow}>
            <span className={styles.hubLoopLabel}>Context from center &rarr;</span>
            <p className={styles.hubLoopText}>{activeProject.hubLoop.contextIn}</p>
          </div>
          <div className={styles.hubLoopRow}>
            <span className={styles.hubLoopLabel}>&larr; Learnings back</span>
            <p className={styles.hubLoopText}>{activeProject.hubLoop.learningsBack}</p>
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
    </div>
  );
}
