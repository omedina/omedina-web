"use client";

import { useState } from "react";
import type { MockupKind } from "./projects-data";
import styles from "./warm-editorial.module.css";

interface ProjectMockupProps {
  kind: MockupKind;
  projectTitle: string;
}

const CONCIERGE_MODES = [
  {
    id: "recruiter",
    label: "Recruiter",
    question: "Is Oscar a fit for a hands-on product leadership role?",
    answer:
      "Yes — thrives at the intersection of clear product direction, hands-on prototyping, and calm cross-functional execution.",
    evidence: "Jump to Full-Time Roles & 3 Flagship Case Studies",
  },
  {
    id: "founder",
    label: "Founder",
    question: "Can he help us simplify our v1 before launch?",
    answer:
      "Yes — runs focused clarity sprints and advisory engagements to cut scope noise and ship a trustworthy first release.",
    evidence: "Jump to Consulting & Advisory",
  },
  {
    id: "project",
    label: "Project Context",
    question: "What did Oscar actually own on this redesign?",
    answer:
      "Customer discovery, clickable workflow prototype, and rollout sequencing with engineering.",
    evidence: "Open full ownership breakdown",
  },
] as const;

const RELEASE_STAGES = [
  {
    id: "discover",
    step: "01",
    label: "Discovery",
    headline: "14 customer interviews distilled into 1 core loop",
    detail:
      "Cut 11 speculative features so the team focused entirely on the workflow customers repeated every morning.",
    artifact: "Artifact: Plain-English Problem Brief",
  },
  {
    id: "prototype",
    step: "02",
    label: "Prototype",
    headline: "Interactive clickable flow tested in week 2",
    detail:
      "Validated language, layout, and edge cases with real users before engineering wrote production code.",
    artifact: "Artifact: Interactive Browser Prototype",
  },
  {
    id: "launch",
    step: "03",
    label: "Launch",
    headline: "Calm weekly releases with real customer feedback",
    detail:
      "Shipped v1 on schedule, then refined onboarding and defaults based on live usage.",
    artifact: "Artifact: Shipped v1 + Team Cadence",
  },
] as const;

export function ProjectMockup({ kind, projectTitle }: ProjectMockupProps) {
  const [workflowMode, setWorkflowMode] = useState<"after" | "before">("after");
  const [conciergeIdx, setConciergeIdx] = useState(0);
  const [stageIdx, setStageIdx] = useState(1);

  if (kind === "before-after") {
    return (
      <div className={styles.mockupStage} aria-label={`${projectTitle} interactive mockup`}>
        <div className={styles.mockupTopBar}>
          <span className={styles.mockupPlateLabel}>Interactive Mockup · Toggle State</span>
          <div className={styles.segmented} role="tablist" aria-label="Workflow comparison">
            <button
              type="button"
              role="tab"
              aria-selected={workflowMode === "before"}
              className={`${styles.segBtn} ${workflowMode === "before" ? styles.segBtnActive : ""}`}
              onClick={() => setWorkflowMode("before")}
            >
              Before (6 tools)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={workflowMode === "after"}
              className={`${styles.segBtn} ${workflowMode === "after" ? styles.segBtnActive : ""}`}
              onClick={() => setWorkflowMode("after")}
            >
              After (1 flow)
            </button>
          </div>
        </div>

        {workflowMode === "before" ? (
          <div className={styles.mockupBody}>
            <div className={styles.fragmentedGrid}>
              {[
                "Inbox (42 unread)",
                "Sheet v4_FINAL",
                "Legacy Portal",
                "Status Doc",
                "Approval Form",
                "Slack Thread",
              ].map((tab) => (
                <div key={tab} className={styles.fragmentedTile}>
                  <span className={styles.fragmentedDot} />
                  <span>{tab}</span>
                </div>
              ))}
            </div>
            <p className={styles.mockupCaption}>
              Before: Context scattered across 6 tabs with duplicate data entry and unclear ownership.
            </p>
          </div>
        ) : (
          <div className={styles.mockupBody}>
            <div className={styles.unifiedWindow}>
              <div className={styles.unifiedHeader}>
                <span className={styles.unifiedTitle}>Today’s Priority Queue</span>
                <span className={styles.unifiedPill}>3 ready for review</span>
              </div>
              <div className={styles.unifiedRows}>
                <div className={styles.unifiedRow}>
                  <span className={styles.unifiedCheck} />
                  <span>Q3 launch readiness brief</span>
                  <span className={styles.unifiedTag}>Approved</span>
                </div>
                <div className={styles.unifiedRow}>
                  <span className={styles.unifiedDotActive} />
                  <span>Customer onboarding simplification</span>
                  <span className={styles.unifiedTagAccent}>Your turn</span>
                </div>
                <div className={styles.unifiedRow}>
                  <span className={styles.unifiedDotMuted} />
                  <span>Weekly partner summary</span>
                  <span className={styles.unifiedTag}>Scheduled</span>
                </div>
              </div>
            </div>
            <p className={styles.mockupCaption}>
              After: One calm daily queue with plain-language statuses and zero tab-switching.
            </p>
          </div>
        )}
      </div>
    );
  }

  if (kind === "ai-concierge") {
    const active = CONCIERGE_MODES[conciergeIdx] ?? CONCIERGE_MODES[0];
    return (
      <div className={styles.mockupStage} aria-label={`${projectTitle} interactive mockup`}>
        <div className={styles.mockupTopBar}>
          <span className={styles.mockupPlateLabel}>Interactive Mockup · Context Mode</span>
          <div className={styles.segmented} role="tablist" aria-label="Audience context">
            {CONCIERGE_MODES.map((mode, idx) => (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={conciergeIdx === idx}
                className={`${styles.segBtn} ${conciergeIdx === idx ? styles.segBtnActive : ""}`}
                onClick={() => setConciergeIdx(idx)}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.mockupBody}>
          <div className={styles.conciergeCard}>
            <p className={styles.conciergeQuestion}>“{active.question}”</p>
            <p className={styles.conciergeAnswer}>{active.answer}</p>
            <span className={styles.conciergeEvidence}>{active.evidence} &rarr;</span>
          </div>
          <p className={styles.mockupCaption}>
            Contextual guidance adapts to the reader’s intent and links straight to real evidence.
          </p>
        </div>
      </div>
    );
  }

  if (kind === "release-arc") {
    const activeStage = RELEASE_STAGES[stageIdx] ?? RELEASE_STAGES[0];
    return (
      <div className={styles.mockupStage} aria-label={`${projectTitle} interactive mockup`}>
        <div className={styles.mockupTopBar}>
          <span className={styles.mockupPlateLabel}>Interactive Mockup · 0→1 Arc</span>
          <div className={styles.segmented} role="tablist" aria-label="Launch milestones">
            {RELEASE_STAGES.map((stage, idx) => (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={stageIdx === idx}
                className={`${styles.segBtn} ${stageIdx === idx ? styles.segBtnActive : ""}`}
                onClick={() => setStageIdx(idx)}
              >
                {stage.step} {stage.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.mockupBody}>
          <div className={styles.arcCard}>
            <span className={styles.arcBadge}>{activeStage.artifact}</span>
            <h4 className={styles.arcHeadline}>{activeStage.headline}</h4>
            <p className={styles.arcDetail}>{activeStage.detail}</p>
          </div>
          <p className={styles.mockupCaption}>
            Click through each phase to preview how a 0-to-1 story unfolds from sketch to ship.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.mockupStage} aria-label={`${projectTitle} visual placeholder`}>
      <div className={styles.mockupTopBar}>
        <span className={styles.mockupPlateLabel}>Media Slot · Ready for Screenshot or Demo</span>
      </div>
      <div className={styles.mockupBody}>
        <div className={styles.archivePlate}>
          <span className={styles.archivePlateEyebrow}>Placeholder Artifact Frame</span>
          <p className={styles.archivePlateTitle}>{projectTitle}</p>
          <p className={styles.archivePlateSub}>
            Drop in a product screenshot, before/after visual, or short silent walkthrough clip when
            filling in this project.
          </p>
        </div>
      </div>
    </div>
  );
}
