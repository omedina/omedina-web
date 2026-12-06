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
    question: "Is Oscar a fit for a lead product role?",
    answer:
      "Yes. He handles direction, hands-on prototyping, and shipping without layers of process.",
    evidence: "See full-time fit",
  },
  {
    id: "founder",
    label: "Founder",
    question: "Can he help simplify our v1 before launch?",
    answer:
      "Yes. Short sprints to trim scope, tighten UX, and get a clean first version out the door.",
    evidence: "See advisory options",
  },
  {
    id: "project",
    label: "Project",
    question: "What did Oscar actually own here?",
    answer:
      "User interviews, working prototype, and rollout plan with engineering.",
    evidence: "Read case study",
  },
] as const;

const RELEASE_STAGES = [
  {
    id: "discover",
    step: "01",
    label: "Scope",
    headline: "14 user calls cut down to 1 core loop",
    detail: "Dropped 11 nice-to-haves so the first release did one job well.",
    artifact: "Week 1 · Problem brief",
  },
  {
    id: "prototype",
    step: "02",
    label: "Build",
    headline: "Working browser prototype in week 2",
    detail: "Tested real copy and flows with users before writing production code.",
    artifact: "Week 2 · Live prototype",
  },
  {
    id: "launch",
    step: "03",
    label: "Ship",
    headline: "Clean v1 out on time, weekly updates after",
    detail: "Real customer feedback drove every change after launch.",
    artifact: "Week 6 · Shipped v1",
  },
] as const;

export function ProjectMockup({ kind, projectTitle }: ProjectMockupProps) {
  const [workflowMode, setWorkflowMode] = useState<"after" | "before">("after");
  const [conciergeIdx, setConciergeIdx] = useState(0);
  const [stageIdx, setStageIdx] = useState(1);

  if (kind === "before-after") {
    return (
      <div className={styles.mockupOuter} aria-label={`${projectTitle} interactive mockup`}>
        <div className={styles.mockupToggleWrap}>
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

        <div className={styles.mockupMat}>
          {workflowMode === "before" ? (
            <div className={styles.fragmentedGrid}>
              {[
                "Inbox (42)",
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
          ) : (
            <div className={styles.appWindow}>
              <div className={styles.appSidebar}>
                <div className={styles.windowDots} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <span className={styles.appSidebarBrand}>Workspace</span>
                <div className={styles.appNavList}>
                  <span className={styles.appNavActive}>Overview</span>
                  <span className={styles.appNavItem}>Reviews</span>
                  <span className={styles.appNavItem}>Updates</span>
                  <span className={styles.appNavItem}>Settings</span>
                </div>
              </div>
              <div className={styles.appMain}>
                <div className={styles.appMainHeader}>
                  <span className={styles.appMainTitle}>Priority Queue</span>
                  <span className={styles.unifiedPill}>3 ready</span>
                </div>
                <div className={styles.appQueueList}>
                  <div className={styles.appQueueItem}>
                    <span className={styles.queueNum}>1</span>
                    <div className={styles.queueText}>
                      <strong>Q3 launch check</strong>
                      <span>Ready for sign-off</span>
                    </div>
                    <span className={styles.queueChevron}>&rsaquo;</span>
                  </div>
                  <div className={styles.appQueueItem}>
                    <span className={styles.queueNumAccent}>2</span>
                    <div className={styles.queueText}>
                      <strong>Onboarding refresh</strong>
                      <span>Your turn</span>
                    </div>
                    <span className={styles.queueChevron}>&rsaquo;</span>
                  </div>
                  <div className={styles.appQueueItem}>
                    <span className={styles.queueNum}>3</span>
                    <div className={styles.queueText}>
                      <strong>Weekly summary</strong>
                      <span>Scheduled</span>
                    </div>
                    <span className={styles.queueChevron}>&rsaquo;</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (kind === "ai-concierge") {
    const active = CONCIERGE_MODES[conciergeIdx] ?? CONCIERGE_MODES[0];
    return (
      <div className={styles.mockupOuter} aria-label={`${projectTitle} interactive mockup`}>
        <div className={styles.mockupToggleWrap}>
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

        <div className={styles.mockupMat}>
          <div className={styles.conciergeCard}>
            <p className={styles.conciergeQuestion}>“{active.question}”</p>
            <p className={styles.conciergeAnswer}>{active.answer}</p>
            <span className={styles.conciergeEvidence}>{active.evidence} &rarr;</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === "release-arc") {
    const activeStage = RELEASE_STAGES[stageIdx] ?? RELEASE_STAGES[0];
    return (
      <div className={styles.mockupOuter} aria-label={`${projectTitle} interactive mockup`}>
        <div className={styles.mockupToggleWrap}>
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

        <div className={styles.mockupMat}>
          <div className={styles.arcCard}>
            <span className={styles.arcBadge}>{activeStage.artifact}</span>
            <h4 className={styles.arcHeadline}>{activeStage.headline}</h4>
            <p className={styles.arcDetail}>{activeStage.detail}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.mockupOuter} aria-label={`${projectTitle} visual placeholder`}>
      <div className={styles.mockupMat}>
        <div className={styles.archivePlate}>
          <span className={styles.archivePlateEyebrow}>Media Slot</span>
          <p className={styles.archivePlateTitle}>{projectTitle}</p>
          <p className={styles.archivePlateSub}>
            Drop in a screenshot or short clip when filling in this project.
          </p>
        </div>
      </div>
    </div>
  );
}
