"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  ARCHIVAL_PROJECTS,
  type ArchivalCapabilityId,
  type ArchivalProject,
  type PlateVariant,
} from "./data";
import styles from "./archival-index.module.css";

interface ArchivalVitrineProps {
  readonly selectedCapability: ArchivalCapabilityId | null;
  readonly activeProject: ArchivalProject | null;
  readonly onSelectProject: (project: ArchivalProject | null) => void;
  readonly onQueryProject: (project: ArchivalProject) => void;
}

function PlateMicroInterface({ variant }: { readonly variant: PlateVariant }) {
  switch (variant) {
    case "queue":
      return (
        <div className={styles.uiWindowBody}>
          <div className={styles.uiSidebar}>
            <span className={styles.uiNavActive} />
            <span className={styles.uiNavLine} />
            <span className={styles.uiNavLineShort} />
            <span className={styles.uiNavLine} />
            <span className={styles.uiNavFoot} />
          </div>
          <div className={styles.uiMainPane}>
            <div className={styles.uiTopRow}>
              <span className={styles.uiPaneTitle}>Unified Queue</span>
              <span className={styles.uiPillBronze}>12 Priority</span>
            </div>
            <div className={styles.uiSearchBar} />
            <div className={styles.uiListRow}>
              <span className={styles.uiDotBronze} />
              <div className={styles.uiRowLines}>
                <span className={styles.uiLineMed} />
                <span className={styles.uiLineSub} />
              </div>
              <span className={styles.uiChevron}>›</span>
            </div>
            <div className={styles.uiListRow}>
              <span className={styles.uiDotMuted} />
              <div className={styles.uiRowLines}>
                <span className={styles.uiLineLong} />
                <span className={styles.uiLineSub} />
              </div>
              <span className={styles.uiChevron}>›</span>
            </div>
          </div>
        </div>
      );

    case "guide":
      return (
        <div className={styles.uiCenteredPane}>
          <div className={styles.uiGuideOrb}>
            <span className={styles.uiGuideGlyph} />
          </div>
          <span className={styles.uiGuideHeading}>Record of Truth</span>
          <span className={styles.uiGuideSub} />
          <div className={styles.uiGuideInput}>
            <span className={styles.uiDotBronze} />
            <span className={styles.uiGuidePlaceholder}>
              Ask about any plate…
            </span>
          </div>
        </div>
      );

    case "launch":
      return (
        <div className={styles.uiStackPane}>
          <div className={styles.uiTopRow}>
            <span className={styles.uiPaneTitle}>v1 Core Loop</span>
            <span className={styles.uiPillBronze}>Wk 08 · Live</span>
          </div>
          <div className={styles.uiTimelineRail}>
            <span className={styles.uiNodeDone} />
            <span className={styles.uiRailSeg} />
            <span className={styles.uiNodeDone} />
            <span className={styles.uiRailSeg} />
            <span className={styles.uiNodeActive} />
          </div>
          <div className={styles.uiTwoColMini}>
            <div className={styles.uiMiniCard}>
              <span className={styles.uiMetricNum}>14</span>
              <span className={styles.uiMetricLabel}>Partners</span>
            </div>
            <div className={styles.uiMiniCard}>
              <span className={styles.uiMetricNum}>1</span>
              <span className={styles.uiMetricLabel}>Core Loop</span>
            </div>
          </div>
        </div>
      );

    case "roadmap":
      return (
        <div className={styles.uiStackPane}>
          <div className={styles.uiTopRow}>
            <span className={styles.uiPaneTitle}>Q3 Plan</span>
            <span className={styles.uiPillMuted}>3 → 1</span>
          </div>
          <div className={styles.uiRoadmapCols}>
            <div className={styles.uiRoadmapCol}>
              <span className={styles.uiColBarBronze} />
              <span className={styles.uiLineLong} />
              <span className={styles.uiLineSub} />
            </div>
            <div className={styles.uiRoadmapCol}>
              <span className={styles.uiColBarMuted} />
              <span className={styles.uiLineMed} />
              <span className={styles.uiLineSub} />
            </div>
          </div>
        </div>
      );

    case "briefs":
      return (
        <div className={styles.uiStackPane}>
          <div className={styles.uiTopRow}>
            <span className={styles.uiPaneTitle}>Weekly Brief</span>
            <span className={styles.uiPillBronze}>2 min</span>
          </div>
          <div className={styles.uiSparkRow}>
            <span className={styles.uiBarH1} />
            <span className={styles.uiBarH2} />
            <span className={styles.uiBarH3} />
            <span className={styles.uiBarH4} />
            <span className={styles.uiBarH5} />
          </div>
          <span className={styles.uiLineLong} />
          <span className={styles.uiLineSub} />
        </div>
      );

    case "ops":
      return (
        <div className={styles.uiStackPane}>
          <div className={styles.uiTopRow}>
            <span className={styles.uiPaneTitle}>AI Review Gate</span>
            <span className={styles.uiPillBronze}>Human OK</span>
          </div>
          <div className={styles.uiPipeRow}>
            <span className={styles.uiPipeBox}>Docs</span>
            <span className={styles.uiPipeArrow}>→</span>
            <span className={styles.uiPipeBox}>Prep</span>
            <span className={styles.uiPipeArrow}>→</span>
            <span className={styles.uiPipeBoxActive}>Review</span>
          </div>
          <span className={styles.uiLineMed} />
        </div>
      );

    case "onboarding":
      return (
        <div className={styles.uiCenteredPane}>
          <div className={styles.uiStepBar}>
            <span className={styles.uiStepFill} />
          </div>
          <span className={styles.uiGuideHeading}>Step 1 of 2</span>
          <span className={styles.uiGuideSub} />
          <div className={styles.uiStartBtn}>Begin with defaults →</div>
        </div>
      );

    case "uikit":
      return (
        <div className={styles.uiStackPane}>
          <div className={styles.uiTopRow}>
            <span className={styles.uiPaneTitle}>Foundation</span>
            <span className={styles.uiPillMuted}>15 Blocks</span>
          </div>
          <div className={styles.uiKitGrid}>
            <span className={styles.uiKitCellActive} />
            <span className={styles.uiKitCell} />
            <span className={styles.uiKitCell} />
            <span className={styles.uiKitCell} />
            <span className={styles.uiKitCell} />
            <span className={styles.uiKitCellActive} />
          </div>
        </div>
      );
  }
}

export function ArchivalVitrine({
  selectedCapability,
  activeProject,
  onSelectProject,
  onQueryProject,
}: ArchivalVitrineProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
    moved: boolean;
  }>({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onSelectProject(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProject, onSelectProject]);

  const handleStagePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width - 0.5;
      const relY = (event.clientY - rect.top) / rect.height - 0.5;
      stage.style.setProperty("--vitrine-tilt-y", `${(relX * 5).toFixed(2)}deg`);
      stage.style.setProperty(
        "--vitrine-tilt-x",
        `${(-relY * 3.5).toFixed(2)}deg`,
      );
    },
    [],
  );

  const handleStagePointerLeave = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.style.setProperty("--vitrine-tilt-y", "0deg");
    stage.style.setProperty("--vitrine-tilt-x", "0deg");
  }, []);

  const handleTrackPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const track = trackRef.current;
      if (!track || event.pointerType === "touch") return;
      dragStateRef.current = {
        isDown: true,
        startX: event.clientX,
        scrollLeft: track.scrollLeft,
        moved: false,
      };
      setIsDragging(true);
    },
    [],
  );

  const handleTrackPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const track = trackRef.current;
      const drag = dragStateRef.current;
      if (!track || !drag.isDown) return;
      const deltaX = event.clientX - drag.startX;
      if (Math.abs(deltaX) > 6) {
        drag.moved = true;
      }
      track.scrollLeft = drag.scrollLeft - deltaX;
    },
    [],
  );

  const endTrackDrag = useCallback(() => {
    if (!dragStateRef.current.isDown) return;
    dragStateRef.current.isDown = false;
    setIsDragging(false);
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 60);
  }, []);

  const scrollTrackBy = useCallback((direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const distance = Math.max(260, Math.round(track.clientWidth * 0.58));
    track.scrollBy({ left: direction * distance, behavior: "smooth" });
  }, []);

  const handlePlateClick = useCallback(
    (project: ArchivalProject) => {
      if (dragStateRef.current.moved) return;
      onSelectProject(project);
    },
    [onSelectProject],
  );

  return (
    <section
      id="vitrine"
      className={styles.vitrineSection}
      aria-label="Archival exhibition vitrine"
    >
      <div
        ref={stageRef}
        className={styles.vitrineStage}
        onPointerMove={handleStagePointerMove}
        onPointerLeave={handleStagePointerLeave}
      >
        <div className={styles.vitrineSlabWrap}>
          {/* Architectural back bronze-and-obsidian backing plate for realistic depth */}
          <div className={styles.vitrineBackPlate} aria-hidden="true" />

          {/* Main front obsidian-and-brushed-bronze glass vitrine */}
          <div className={styles.vitrineFrontSlab}>
            <div className={styles.vitrineSpecularSheen} aria-hidden="true" />

            <div
              ref={trackRef}
              className={`${styles.vitrineTrack} ${
                isDragging ? styles.vitrineTrackDragging : ""
              }`}
              onPointerDown={handleTrackPointerDown}
              onPointerMove={handleTrackPointerMove}
              onPointerUp={endTrackDrag}
              onPointerCancel={endTrackDrag}
              onPointerLeave={endTrackDrag}
            >
              {ARCHIVAL_PROJECTS.map((project) => {
                const isHighlighted =
                  selectedCapability !== null &&
                  project.capabilities.includes(selectedCapability);
                const isDimmed =
                  selectedCapability !== null && !isHighlighted;

                return (
                  <button
                    key={project.slug}
                    type="button"
                    className={`${styles.vitrinePlate} ${
                      isHighlighted ? styles.vitrinePlateHighlighted : ""
                    } ${isDimmed ? styles.vitrinePlateDimmed : ""}`}
                    onClick={() => handlePlateClick(project)}
                    aria-label={`Inspect plate ${project.index}: ${project.shortLabel}`}
                  >
                    <div className={styles.plateWindow}>
                      <div className={styles.plateWindowChrome}>
                        <span className={styles.trafficDotRed} />
                        <span className={styles.trafficDotAmber} />
                        <span className={styles.trafficDotGreen} />
                      </div>
                      <PlateMicroInterface variant={project.plateVariant} />
                    </div>

                    <div className={styles.plateCaptionRow}>
                      <span className={styles.plateCaption}>
                        <span className={styles.plateNumber}>
                          {project.index}
                        </span>{" "}
                        {project.shortLabel}
                      </span>
                      <span className={styles.plateCategoryTag}>
                        {project.category}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Subtle architectural gallery controls beneath the vitrine */}
      <div className={styles.vitrineControlsBar}>
        <p className={styles.vitrineCaptionNote}>
          EXHIBITION PLATES 01 — 08 &middot; DRAG OR SELECT ANY PLATE TO INSPECT
        </p>
        <div className={styles.vitrineNavButtons}>
          <button
            type="button"
            className={styles.vitrineNavBtn}
            onClick={() => scrollTrackBy(-1)}
            aria-label="Scroll exhibition plates left"
          >
            &larr;
          </button>
          <button
            type="button"
            className={styles.vitrineNavBtn}
            onClick={() => scrollTrackBy(1)}
            aria-label="Scroll exhibition plates right"
          >
            &rarr;
          </button>
        </div>
      </div>

      {/* Museum-Catalogue Modal */}
      {activeProject ? (
        <div
          className={styles.modalBackdrop}
          role="presentation"
          onClick={() => onSelectProject(null)}
        >
          <div
            className={styles.catalogueModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalogue-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.modalEyebrow}>
                  PLATE {activeProject.index} / 08 &middot;{" "}
                  {activeProject.category.toUpperCase()} &middot;{" "}
                  {activeProject.year}
                </p>
                <h2 id="catalogue-modal-title" className={styles.modalTitle}>
                  {activeProject.shortLabel} &mdash;{" "}
                  <span className={styles.modalTitleItalic}>
                    {activeProject.title}
                  </span>
                </h2>
                <p className={styles.modalRole}>{activeProject.role}</p>
              </div>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => onSelectProject(null)}
                aria-label="Close catalogue plate"
              >
                Close &times;
              </button>
            </div>

            <div className={styles.modalBody}>
              <p className={styles.modalSummary}>{activeProject.summary}</p>

              <div className={styles.beforeAfterGrid}>
                <div className={styles.beforeAfterCell}>
                  <p className={styles.ledgerLabel}>Before</p>
                  <p className={styles.ledgerCopy}>{activeProject.before}</p>
                </div>
                <div className={styles.beforeAfterCell}>
                  <p className={styles.ledgerLabelBronze}>After</p>
                  <p className={styles.ledgerCopy}>{activeProject.after}</p>
                </div>
              </div>

              <div className={styles.truthLoopPanel}>
                <p className={styles.truthLoopHeading}>Record of Truth Loop</p>
                <div className={styles.truthLoopGrid}>
                  <div>
                    <span className={styles.truthLoopTag}>Context In</span>
                    <p className={styles.truthLoopCopy}>
                      {activeProject.recordOfTruth.contextIn}
                    </p>
                  </div>
                  <div>
                    <span className={styles.truthLoopTag}>Learnings Back</span>
                    <p className={styles.truthLoopCopy}>
                      {activeProject.recordOfTruth.learningsBack}
                    </p>
                  </div>
                </div>
              </div>

              <div className={styles.outcomeRow}>
                <span className={styles.ledgerLabel}>Outcome</span>
                <p className={styles.outcomeCopy}>{activeProject.outcome}</p>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${activeProject.slug}`}
                className={styles.modalPrimaryLink}
              >
                Open full case study &rarr;
              </Link>
              <button
                type="button"
                className={styles.modalQueryBtn}
                onClick={() => {
                  const target = activeProject;
                  onSelectProject(null);
                  onQueryProject(target);
                }}
              >
                Query AI
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
