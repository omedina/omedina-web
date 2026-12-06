"use client";

import Link from "next/link";
import { useState } from "react";
import { PROJECTS, type ProjectItem } from "./projects-data";
import styles from "./warm-editorial.module.css";

interface SpokeCoord {
  x: number;
  y: number;
  leftPct: string;
  topPct: string;
}

const CENTER_X = 220;
const CENTER_Y = 220;
const ORBIT_RADIUS = 162;

function getSpokeCoords(index: number, total: number): SpokeCoord {
  const angleDeg = -90 + (360 / total) * index;
  const rad = (angleDeg * Math.PI) / 180;
  const x = CENTER_X + ORBIT_RADIUS * Math.cos(rad);
  const y = CENTER_Y + ORBIT_RADIUS * Math.sin(rad);
  return {
    x,
    y,
    leftPct: `${((x / 440) * 100).toFixed(2)}%`,
    topPct: `${((y / 440) * 100).toFixed(2)}%`,
  };
}

export function SystemHubDiagram() {
  const [activeId, setActiveId] = useState<string>(PROJECTS[0]?.id ?? "");
  const activeProject: ProjectItem =
    PROJECTS.find((p) => p.id === activeId) ?? PROJECTS[0]!;

  return (
    <div className={styles.hubShell}>
      {/* Interactive Radial Diagram (Desktop & Tablet) + Clean Mobile Hub */}
      <div className={styles.hubVisualPane}>
        <div className={styles.radialWrap} aria-label="Record of truth hub and project spokes">
          <svg
            className={styles.radialSvg}
            viewBox="0 0 440 440"
            role="presentation"
            aria-hidden="true"
          >
            {/* Outer guide ring */}
            <circle
              cx={CENTER_X}
              cy={CENTER_Y}
              r={ORBIT_RADIUS}
              fill="none"
              stroke="var(--rule)"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            {/* Inner subtle ring */}
            <circle
              cx={CENTER_X}
              cy={CENTER_Y}
              r={74}
              fill="none"
              stroke="var(--rule)"
              strokeWidth="1"
            />
            {/* Spokes */}
            {PROJECTS.map((project, idx) => {
              const coord = getSpokeCoords(idx, PROJECTS.length);
              const isActive = project.id === activeProject.id;
              return (
                <g key={project.id}>
                  <line
                    x1={CENTER_X}
                    y1={CENTER_Y}
                    x2={coord.x}
                    y2={coord.y}
                    stroke={isActive ? "var(--accent)" : "#d8cfc2"}
                    strokeWidth={isActive ? "2" : "1"}
                    className={isActive ? styles.spokeLineActive : styles.spokeLine}
                  />
                  {isActive && (
                    <line
                      x1={CENTER_X}
                      y1={CENTER_Y}
                      x2={coord.x}
                      y2={coord.y}
                      stroke="var(--accent)"
                      strokeWidth="2.5"
                      strokeDasharray="5 7"
                      className={styles.spokeFlow}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Center Hub Node */}
          <div className={styles.centerHub}>
            <span className={styles.centerHubPulse} aria-hidden="true" />
            <span className={styles.centerHubEyebrow}>CENTER</span>
            <strong className={styles.centerHubTitle}>Record of Truth</strong>
            <span className={styles.centerHubSub}>Living wiki &middot; AI memory</span>
          </div>

          {/* Interactive Project Spoke Nodes */}
          {PROJECTS.map((project, idx) => {
            const coord = getSpokeCoords(idx, PROJECTS.length);
            const isActive = project.id === activeProject.id;
            return (
              <button
                key={project.id}
                type="button"
                className={`${styles.spokeNode} ${isActive ? styles.spokeNodeActive : ""}`}
                style={{ left: coord.leftPct, top: coord.topPct }}
                onClick={() => setActiveId(project.id)}
                onMouseEnter={() => setActiveId(project.id)}
                aria-pressed={isActive}
              >
                <span className={styles.spokeIdx}>{project.index}</span>
                <span className={styles.spokeLabel}>{project.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile Compact Hub + Spoke Selector */}
        <div className={styles.mobileHubWrap}>
          <div className={styles.mobileHubCenter}>
            <span className={styles.centerHubEyebrow}>CENTER</span>
            <strong className={styles.mobileHubTitle}>Record of Truth</strong>
            <span className={styles.centerHubSub}>
              Always-current wiki &middot; AI thought partner
            </span>
          </div>
          <div className={styles.mobileHubConnector} aria-hidden="true">
            <span className={styles.mobileConnectorLine} />
            <span className={styles.mobileConnectorTag}>Context &harr; Learnings</span>
          </div>
          <div className={styles.mobileSpokeGrid} role="tablist" aria-label="Projects">
            {PROJECTS.map((project) => {
              const isActive = project.id === activeProject.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`${styles.mobileSpokeBtn} ${isActive ? styles.mobileSpokeBtnActive : ""}`}
                  onClick={() => setActiveId(project.id)}
                >
                  <span className={styles.spokeIdx}>{project.index}</span>
                  <span>{project.shortLabel}</span>
                </button>
              );
            })}
          </div>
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
