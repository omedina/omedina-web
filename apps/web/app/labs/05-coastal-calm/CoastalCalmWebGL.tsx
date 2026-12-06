"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./coastal-calm.module.css";

export type CoastalCapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export interface CoastalCapability {
  id: CoastalCapabilityId;
  index: string;
  title: string;
  summary: string;
}

export interface CoastalProject {
  id: string;
  index: string;
  tier: "flagship" | "archive";
  year: string;
  category: string;
  title: string;
  shortLabel: string;
  role: string;
  summary: string;
  capabilities: CoastalCapabilityId[];
  hubLoop: {
    contextIn: string;
    learningsBack: string;
  };
  caseStudy: {
    before: string;
    after: string;
    owned: string[];
    outcome: string;
  };
  guidePrompt: string;
  guideReply: string;
  /** Initial orbital angle in radians around the horizon ring */
  orbitAngle: number;
  /** Slight radial multiplier so buoys feel organic on the tide */
  orbitScale: number;
  /** Subtle bobbing phase offset */
  bobPhase: number;
}

export const COASTAL_CAPABILITIES: CoastalCapability[] = [
  {
    id: "product-direction",
    index: "01",
    title: "Product direction",
    summary: "Decide what to build. Cut the rest.",
  },
  {
    id: "hands-on-craft",
    index: "02",
    title: "Prototyping",
    summary: "Build working software early.",
  },
  {
    id: "ai-workflows",
    index: "03",
    title: "AI workflows",
    summary: "Practical AI systems that save time.",
  },
  {
    id: "zero-to-one",
    index: "04",
    title: "0 to 1",
    summary: "Take an idea from sketch to launch.",
  },
];

export const COASTAL_PROJECTS: CoastalProject[] = [
  {
    id: "meridian-workspace",
    index: "01",
    tier: "flagship",
    year: "2025",
    category: "Redesign",
    title: "Six tools down to one",
    shortLabel: "Unified Queue",
    role: "Lead Product & Design (Placeholder)",
    summary: "Replaced six disconnected tabs with one daily queue.",
    capabilities: ["product-direction", "hands-on-craft"],
    hubLoop: {
      contextIn:
        "Pulled user-interview notes and recurring friction patterns from the hub.",
      learningsBack:
        "Fed back a reusable queue-and-drawer UX pattern for future builds.",
    },
    caseStudy: {
      before:
        "Routine daily reviews were spread across six tabs, spreadsheets, and Slack threads. New hires took weeks to learn the steps.",
      after:
        "One prioritized daily queue with plain-English statuses and a quick side drawer. Everything needed for a decision sits in one place.",
      owned: [
        "User interviews and workflow audit",
        "Working prototype tested with early teams",
        "Rollout plan with engineering",
      ],
      outcome:
        "Sample result: Cut daily review time in half across 120+ staff and reduced routine support tickets.",
    },
    guidePrompt: "What did Oscar do on Six tools down to one?",
    guideReply:
      "Turned a 6-tab workflow into one calm daily queue. Led interviews, built the working prototype, and shipped with engineering—cutting daily review time in half across 120+ staff.",
    orbitAngle: -Math.PI * 0.78,
    orbitScale: 1.0,
    bobPhase: 0.2,
  },
  {
    id: "atelier-guide",
    index: "02",
    tier: "flagship",
    year: "2025",
    category: "AI Product",
    title: "Page-aware AI guide",
    shortLabel: "AI Guide",
    role: "Product & Builder (Placeholder)",
    summary:
      "A hideable guide that knows what you’re viewing and links to real proof.",
    capabilities: ["ai-workflows", "hands-on-craft"],
    hubLoop: {
      contextIn:
        "Grounded directly in the central record of truth so answers stay accurate.",
      learningsBack:
        "Established voice rules and jump-link patterns reused across every site.",
    },
    caseStudy: {
      before:
        "Standard chat pop-ups interrupted readers, gave vague generic replies, and had no awareness of the page.",
      after:
        "A quiet, hideable guide tied directly to the page context—short answers paired with one-click links to real evidence.",
      owned: [
        "Interaction model and hideable UI",
        "Context-aware prompts and jump links",
        "Working prototype and answer testing",
      ],
      outcome:
        "Sample result: Visitors got tailored answers in seconds without cluttering the reading experience.",
    },
    guidePrompt: "How did Oscar build the AI guide?",
    guideReply:
      "Kept it hideable by default, grounded it in structured context from the Record of Truth, and linked replies straight to real sections.",
    orbitAngle: -Math.PI * 0.48,
    orbitScale: 0.96,
    bobPhase: 1.1,
  },
  {
    id: "northstar-launch",
    index: "03",
    tier: "flagship",
    year: "2024",
    category: "0 to 1",
    title: "v1 shipped on time",
    shortLabel: "v1 Launch",
    role: "Founding Product Partner (Placeholder)",
    summary: "Trimmed a wide concept into one clean v1 and got it live.",
    capabilities: ["zero-to-one", "product-direction"],
    hubLoop: {
      contextIn:
        "Started from a shared 0-to-1 scoping template and decision log in the hub.",
      learningsBack:
        "Captured weekly launch checklists and onboarding lessons back into the wiki.",
    },
    caseStudy: {
      before:
        "An early idea had twenty possible features, shifting specs, and a tight window to prove customer demand.",
      after:
        "A focused v1 built around one core user loop—prototyped in week 2 and shipped on schedule with weekly updates.",
      owned: [
        "Cut scope to the single core loop",
        "Clickable prototype for early customer calls",
        "Weekly shipping cadence with the team",
      ],
      outcome:
        "Sample result: Shipped in 8 weeks with 14 early design partners.",
    },
    guidePrompt: "Tell me about the v1 launch project.",
    guideReply:
      "Trimmed an oversized 20-feature concept down to one core loop, prototyped in week 2, and shipped v1 in 8 weeks with 14 early design partners.",
    orbitAngle: -Math.PI * 0.2,
    orbitScale: 1.04,
    bobPhase: 2.0,
  },
  {
    id: "clarity-sprint",
    index: "04",
    tier: "archive",
    year: "2025",
    category: "Advisory",
    title: "Two-week roadmap reset",
    shortLabel: "Roadmap Reset",
    role: "Advisor (Placeholder)",
    summary: "Turned three competing plans into one clear quarterly list.",
    capabilities: ["product-direction"],
    hubLoop: {
      contextIn:
        "Synthesized stakeholder notes and prior roadmap attempts into one brief.",
      learningsBack:
        "Saved a repeatable 2-week alignment playbook to the central wiki.",
    },
    caseStudy: {
      before:
        "Product, design, and engineering were pulling toward three different quarterly goals.",
      after:
        "One plain-English quarterly plan with named owners and clear cut lines.",
      owned: [
        "Leadership working sessions",
        "One-page quarterly plan with clear owners",
      ],
      outcome:
        "Sample result: Team exited with one shared plan and calmer weeks.",
    },
    guidePrompt: "What was the two-week roadmap reset?",
    guideReply:
      "A two-week advisory sprint that aligned product, design, and engineering around one plain-English quarterly plan with named owners.",
    orbitAngle: Math.PI * 0.12,
    orbitScale: 1.0,
    bobPhase: 2.8,
  },
  {
    id: "executive-briefing-suite",
    index: "05",
    tier: "archive",
    year: "2024",
    category: "Reporting",
    title: "Two-minute weekly briefs",
    shortLabel: "Weekly Briefs",
    role: "Product & UX (Placeholder)",
    summary: "Replaced raw spreadsheet exports with a clean weekly summary.",
    capabilities: ["hands-on-craft", "product-direction"],
    hubLoop: {
      contextIn:
        "Pulled live project status directly from the central record of truth.",
      learningsBack:
        "Automated weekly synthesis so updates stayed current with zero manual copy-paste.",
    },
    caseStudy: {
      before:
        "Leadership spent hours reading raw tables before every weekly review.",
      after:
        "A scannable two-minute visual brief with takeaways up top and raw data one click away.",
      owned: [
        "Redesigned layout around decisions, not raw rows",
        "Tested drafts in live weekly meetings",
      ],
      outcome:
        "Sample result: Meetings shifted from decoding charts to making decisions.",
    },
    guidePrompt: "Tell me about the weekly briefs project.",
    guideReply:
      "Replaced dense raw spreadsheet exports with a scannable two-minute visual brief so leadership meetings focused on decisions.",
    orbitAngle: Math.PI * 0.42,
    orbitScale: 0.96,
    bobPhase: 3.6,
  },
  {
    id: "agentic-ops-playbook",
    index: "06",
    tier: "archive",
    year: "2025",
    category: "AI Systems",
    title: "Internal AI review workflow",
    shortLabel: "AI Ops",
    role: "Systems & UX (Placeholder)",
    summary: "Reusable AI prep templates with human review built in.",
    capabilities: ["ai-workflows", "zero-to-one"],
    hubLoop: {
      contextIn:
        "Connected AI workflows directly to structured team docs instead of blank prompts.",
      learningsBack:
        "Turned working templates into shared living standards in the hub.",
    },
    caseStudy: {
      before:
        "Ad-hoc AI drafts produced uneven output that took longer to clean up than write from scratch.",
      after:
        "Structured templates grounded in shared context with crisp human review gates.",
      owned: [
        "Reusable templates and review checks",
        "Simple interface for non-technical teammates",
      ],
      outcome:
        "Sample result: Cut prep time while keeping the quality bar high.",
    },
    guidePrompt: "How does Oscar set up AI workflows?",
    guideReply:
      "Grounds reusable prep templates in structured team docs so AI handles the repetitive setup while humans keep review gates and final calls.",
    orbitAngle: Math.PI * 0.7,
    orbitScale: 1.02,
    bobPhase: 4.5,
  },
  {
    id: "onboarding-renewal",
    index: "07",
    tier: "archive",
    year: "2024",
    category: "Onboarding",
    title: "Two-minute first run",
    shortLabel: "Onboarding",
    role: "Product Lead (Placeholder)",
    summary: "Cut a 12-field setup form so new users saw value right away.",
    capabilities: ["hands-on-craft", "zero-to-one"],
    hubLoop: {
      contextIn:
        "Used activation drop-off notes from prior launches stored in the hub.",
      learningsBack:
        "Added first-run defaults checklist to the central knowledge base.",
    },
    caseStudy: {
      before:
        "New signups hit a 12-field configuration form before ever seeing the product.",
      after:
        "A two-step start with smart defaults so people experienced the product immediately.",
      owned: [
        "Drop-off audit and new two-step start",
        "Smart defaults so optional settings stay out of the way",
      ],
      outcome:
        "Sample result: More users reached their first real win on day one.",
    },
    guidePrompt: "Tell me about the onboarding project.",
    guideReply:
      "Trimmed a 12-field setup form down to a calm two-step start with smart defaults so new users saw value on day one.",
    orbitAngle: Math.PI * 0.94,
    orbitScale: 1.02,
    bobPhase: 5.2,
  },
  {
    id: "multi-team-design-foundation",
    index: "08",
    tier: "archive",
    year: "2023",
    category: "Systems",
    title: "15-component UI kit",
    shortLabel: "UI Kit",
    role: "Lead Partner (Placeholder)",
    summary:
      "Shared building blocks that kept three teams looking like one product.",
    capabilities: ["hands-on-craft", "product-direction"],
    hubLoop: {
      contextIn: "Cataloged recurring UI patterns across projects in the hub.",
      learningsBack:
        "Kept component docs synced automatically as squads shipped updates.",
    },
    caseStudy: {
      before:
        "Three product squads were rebuilding buttons, tables, and spacing from scratch every sprint.",
      after:
        "Fifteen solid, accessible building blocks with short docs teams actually read.",
      owned: [
        "15 core components built with engineering",
        "Short, practical docs teams actually used",
      ],
      outcome:
        "Sample result: Products felt unified and squads shipped faster.",
    },
    guidePrompt: "Tell me about the UI kit project.",
    guideReply:
      "Built 15 accessible, shared UI components with engineering and short docs so three product squads shipped cohesive software faster.",
    orbitAngle: -Math.PI * 0.97,
    orbitScale: 0.98,
    bobPhase: 5.9,
  },
];

interface CoastalCalmWebGLProps {
  highlightedCapability: CoastalCapabilityId | null;
  onClearCapability: () => void;
  onAskRecordOfTruth: (prompt: string, contextLabel?: string) => void;
}

const VERTEX_SHADER_SOURCE = `
  attribute vec3 aPos;
  uniform float uTime;
  uniform float uAspect;
  uniform vec2 uTilt;
  uniform float uPulseAge;
  uniform vec2 uPulseOrigin;
  uniform float uPointMode;

  varying float vElevation;
  varying float vDepth;
  varying float vPulseGlow;
  varying float vWorldX;
  varying float vCenterDist;
  varying float vShimmer;

  void main() {
    vec3 p = aPos;

    // Unhurried multi-octave coastal swells
    float swellA = sin(p.x * 1.35 + uTime * 0.56 + p.z * 0.82) * 0.125;
    float swellB = cos(p.z * 2.05 - uTime * 0.44 + p.x * 0.55) * 0.085;
    float swellC = sin((p.x - p.z) * 2.95 + uTime * 0.82) * 0.036;
    float waveY = swellA + swellB + swellC;

    // Expanding sunlit tide-ring pulse from lighthouse center or clicked buoy
    float pulseGlow = 0.0;
    if (uPulseAge >= 0.0 && uPulseAge < 3.8) {
      float distFromOrigin = length(p.xz - uPulseOrigin);
      float ringRadius = uPulseAge * 1.55;
      float ringBand = exp(-pow((distFromOrigin - ringRadius) * 2.25, 2.0));
      float fade = 1.0 - smoothstep(0.0, 3.8, uPulseAge);
      pulseGlow = ringBand * fade;
      waveY += pulseGlow * 0.15 * sin((distFromOrigin - ringRadius) * 5.6);
    }

    p.y += waveY;

    // Gentle coastal pointer parallax
    float rx = 0.45 + uTilt.y * 0.05;
    float ry = uTilt.x * 0.08;

    float cy = cos(ry);
    float sy = sin(ry);
    vec3 rotY = vec3(p.x * cy - p.z * sy, p.y, p.x * sy + p.z * cy);

    float cx = cos(rx);
    float sx = sin(rx);
    vec3 rotX = vec3(rotY.x, rotY.y * cx - rotY.z * sx, rotY.y * sx + rotY.z * cx);

    vec3 viewPos = rotX + vec3(0.0, -0.34, -3.55);

    float fov = 1.46;
    float nearZ = max(0.35, -viewPos.z);
    vec2 proj = vec2(
      (viewPos.x * fov) / (nearZ * uAspect),
      (viewPos.y * fov) / nearZ
    );

    float ndcZ = clamp((nearZ - 0.5) / 7.5, -1.0, 1.0);
    gl_Position = vec4(proj, ndcZ * 0.5, 1.0);

    float shimmer = 0.5 + 0.5 * sin(p.x * 5.2 + p.z * 4.1 + uTime * 1.65);

    if (uPointMode > 0.5) {
      float crestBoost = smoothstep(0.02, 0.22, waveY) * 3.0;
      gl_PointSize = clamp((2.6 + crestBoost + pulseGlow * 3.8 + shimmer * 0.9) * (2.6 / nearZ), 1.4, 6.4);
    }

    vElevation = waveY;
    vDepth = clamp((nearZ - 1.2) / 5.4, 0.0, 1.0);
    vPulseGlow = pulseGlow;
    vWorldX = aPos.x;
    vCenterDist = length(aPos.xz);
    vShimmer = shimmer;
  }
`;

const FRAGMENT_SHADER_SOURCE = `
  precision mediump float;

  uniform float uPointMode;
  varying float vElevation;
  varying float vDepth;
  varying float vPulseGlow;
  varying float vWorldX;
  varying float vCenterDist;
  varying float vShimmer;

  void main() {
    // Deep coastal indigo -> sunlit sea-glass cyan -> warm sunlit foam
    vec3 deepTrough = vec3(0.082, 0.192, 0.278);
    vec3 seaGlass = vec3(0.494, 0.710, 0.820);   // #7EB5D1
    vec3 sunlitFoam = vec3(0.973, 0.976, 0.980); // #F8F9FA

    float crestFactor = smoothstep(-0.14, 0.20, vElevation);

    // Sunlit horizon reflection corridor dancing across wave crests
    float sunCorridor = exp(-pow(vWorldX * 0.68, 2.0)) * smoothstep(-0.04, 0.18, vElevation);
    // Calm radial lighthouse illumination over the water
    float beaconGlow = exp(-vCenterDist * 0.62) * 0.28;

    vec3 color = mix(deepTrough, seaGlass, clamp(crestFactor + beaconGlow, 0.0, 1.0));
    color = mix(color, sunlitFoam, clamp(smoothstep(0.09, 0.22, vElevation) * 0.62 + sunCorridor * 0.45 * vShimmer, 0.0, 0.95));

    // Expanding tide-ring pulse highlight
    color = mix(color, sunlitFoam, clamp(vPulseGlow * 0.92, 0.0, 1.0));

    float depthFade = 1.0 - smoothstep(0.16, 0.98, vDepth);
    float alpha = (0.22 + crestFactor * 0.34 + beaconGlow * 0.25 + sunCorridor * 0.18 + vPulseGlow * 0.5) * depthFade;

    if (uPointMode > 0.5) {
      vec2 cxy = 2.0 * gl_PointCoord - 1.0;
      float r = dot(cxy, cxy);
      if (r > 1.0) discard;
      float soft = pow(1.0 - r, 1.75);
      float foamSparkle = smoothstep(0.04, 0.21, vElevation) * (0.65 + 0.35 * vShimmer);
      alpha = soft * (0.28 + foamSparkle * 0.58 + sunCorridor * 0.34 + vPulseGlow * 0.55) * depthFade;
      color = mix(seaGlass, sunlitFoam, clamp(0.48 + foamSparkle * 0.45 + vPulseGlow * 0.5, 0.0, 1.0));
    }

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.94));
  }
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function CoastalCalmWebGL({
  highlightedCapability,
  onClearCapability,
  onAskRecordOfTruth,
}: CoastalCalmWebGLProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const beaconRef = useRef<HTMLButtonElement | null>(null);
  const blurbRef = useRef<HTMLDivElement | null>(null);
  const buoyRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tetherRefs = useRef<Array<SVGLineElement | null>>([]);

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null,
  );
  const [modalProject, setModalProject] = useState<CoastalProject | null>(null);
  const [pulseCount, setPulseCount] = useState(0);
  const [webglReady, setWebglReady] = useState(true);

  const selectedIdRef = useRef<string | null>(null);
  const pointerTiltRef = useRef<{ targetX: number; targetY: number; x: number; y: number }>({
    targetX: 0,
    targetY: 0,
    x: 0,
    y: 0,
  });
  const pulseRef = useRef<{ startSec: number; originX: number; originZ: number }>({
    startSec: -10,
    originX: 0,
    originZ: 0,
  });
  const clockSecRef = useRef(0);

  useEffect(() => {
    selectedIdRef.current = selectedProjectId;
  }, [selectedProjectId]);

  const triggerTidePulse = useCallback((originX = 0, originZ = 0) => {
    pulseRef.current = {
      startSec: clockSecRef.current,
      originX,
      originZ,
    };
    setPulseCount((c) => c + 1);
  }, []);

  // Close modal on Escape
  useEffect(() => {
    if (!modalProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setModalProject(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalProject]);

  // WebGL 3D Sunlit Ocean Tide + 60fps Orbiting Horizon Buoys with Hard Radial Exclusion Guard
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });

    let program: WebGLProgram | null = null;
    let vertexBuffer: WebGLBuffer | null = null;
    let lineIndexBuffer: WebGLBuffer | null = null;
    let lineIndexCount = 0;
    let totalVertices = 0;

    let aPosLoc = -1;
    let uTimeLoc: WebGLUniformLocation | null = null;
    let uAspectLoc: WebGLUniformLocation | null = null;
    let uTiltLoc: WebGLUniformLocation | null = null;
    let uPulseAgeLoc: WebGLUniformLocation | null = null;
    let uPulseOriginLoc: WebGLUniformLocation | null = null;
    let uPointModeLoc: WebGLUniformLocation | null = null;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
      if (vs && fs) {
        program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.deleteProgram(program);
            program = null;
          }
        }
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }

      if (program) {
        // Build 3D Ocean Wave Mesh (cols x rows)
        const cols = 48;
        const rows = 32;
        totalVertices = cols * rows;
        const vertices = new Float32Array(totalVertices * 3);
        let vIdx = 0;
        for (let r = 0; r < rows; r += 1) {
          const tz = r / (rows - 1);
          const z = -2.5 + tz * 4.7;
          for (let c = 0; c < cols; c += 1) {
            const tx = c / (cols - 1);
            const x = -3.6 + tx * 7.2;
            vertices[vIdx] = x;
            vertices[vIdx + 1] = 0;
            vertices[vIdx + 2] = z;
            vIdx += 3;
          }
        }

        // Grid line indices (horizontal wave contours + subtle cross-swell lines)
        const indices: number[] = [];
        for (let r = 0; r < rows; r += 1) {
          for (let c = 0; c < cols - 1; c += 1) {
            const i = r * cols + c;
            indices.push(i, i + 1);
          }
        }
        for (let r = 0; r < rows - 1; r += 1) {
          for (let c = 0; c < cols; c += 2) {
            const i = r * cols + c;
            indices.push(i, i + cols);
          }
        }
        lineIndexCount = indices.length;

        vertexBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        lineIndexBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lineIndexBuffer);
        gl.bufferData(
          gl.ELEMENT_ARRAY_BUFFER,
          new Uint16Array(indices),
          gl.STATIC_DRAW,
        );

        aPosLoc = gl.getAttribLocation(program, "aPos");
        uTimeLoc = gl.getUniformLocation(program, "uTime");
        uAspectLoc = gl.getUniformLocation(program, "uAspect");
        uTiltLoc = gl.getUniformLocation(program, "uTilt");
        uPulseAgeLoc = gl.getUniformLocation(program, "uPulseAge");
        uPulseOriginLoc = gl.getUniformLocation(program, "uPulseOrigin");
        uPointModeLoc = gl.getUniformLocation(program, "uPointMode");

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      } else {
        setWebglReady(false);
      }
    } else {
      setWebglReady(false);
    }

    let width = stage.clientWidth || 960;
    let height = stage.clientHeight || 580;

    const handleResize = () => {
      width = stage.clientWidth || 960;
      height = stage.clientHeight || 580;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    const startMs = performance.now();
    let rafId = 0;

    const renderFrame = (nowMs: number) => {
      const elapsedSec = prefersReducedMotion ? 0 : (nowMs - startMs) * 0.001;
      clockSecRef.current = elapsedSec;

      // Smooth pointer parallax easing
      const tilt = pointerTiltRef.current;
      tilt.x += (tilt.targetX - tilt.x) * 0.05;
      tilt.y += (tilt.targetY - tilt.y) * 0.05;

      // 1) Draw WebGL 3D Sunlit Ocean Wave Field
      if (gl && program && vertexBuffer && lineIndexBuffer && aPosLoc >= 0) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);

        gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
        gl.enableVertexAttribArray(aPosLoc);
        gl.vertexAttribPointer(aPosLoc, 3, gl.FLOAT, false, 0, 0);

        const aspect = Math.max(0.5, width / Math.max(1, height));
        const pulseAge = elapsedSec - pulseRef.current.startSec;

        gl.uniform1f(uTimeLoc, elapsedSec);
        gl.uniform1f(uAspectLoc, aspect);
        gl.uniform2f(uTiltLoc, tilt.x, tilt.y);
        gl.uniform1f(uPulseAgeLoc, pulseAge);
        gl.uniform2f(
          uPulseOriginLoc,
          pulseRef.current.originX,
          pulseRef.current.originZ,
        );

        // Pass 1: Ocean wave contour mesh
        gl.uniform1f(uPointModeLoc, 0.0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, lineIndexBuffer);
        gl.drawElements(gl.LINES, lineIndexCount, gl.UNSIGNED_SHORT, 0);

        // Pass 2: Sunlit foam crest points
        gl.uniform1f(uPointModeLoc, 1.0);
        gl.drawArrays(gl.POINTS, 0, totalVertices);
      }

      // 2) Position the 8 floating horizon buoys with HARD screen-space radial exclusion guard
      //    and dynamic bottom sea-glass blurb bar collision avoidance
      const isCompact = width < 640;
      const liveBlurbH =
        selectedIdRef.current && blurbRef.current
          ? blurbRef.current.offsetHeight
          : 0;
      const blurbOffsetBottom = isCompact ? 12 : 16;
      const blurbCeiling =
        liveBlurbH > 0 ? height - (liveBlurbH + blurbOffsetBottom + 18) : height - 24;

      const cx = width * 0.5;
      // Gently lift the effective center when the bottom blurb bar is open so lower buoys stay spacious
      const baseCy = height * 0.5;
      const cy = liveBlurbH > 0 ? Math.min(baseCy, (68 + blurbCeiling) * 0.5) : baseCy;

      if (beaconRef.current) {
        beaconRef.current.style.top = `${cy.toFixed(1)}px`;
      }

      const liveBeaconRadius = beaconRef.current
        ? beaconRef.current.offsetWidth * 0.5
        : isCompact
          ? 48
          : 70;

      const padTop = isCompact ? 68 : 74;
      const orbitSpeed = 0.048;

      for (let i = 0; i < COASTAL_PROJECTS.length; i += 1) {
        const project = COASTAL_PROJECTS[i];
        const buoyEl = buoyRefs.current[i];
        if (!project || !buoyEl) continue;

        const buoyHalfW = Math.max(42, (buoyEl.offsetWidth || 104) * 0.5);
        const buoyHalfH = Math.max(15, (buoyEl.offsetHeight || 32) * 0.5);
        const padX = buoyHalfW + (isCompact ? 10 : 18);
        const minY = padTop + buoyHalfH;
        const maxY = Math.max(minY + 12, blurbCeiling - buoyHalfH);

        const angle = project.orbitAngle + elapsedSec * orbitSpeed;
        const bobY = Math.sin(elapsedSec * 1.05 + project.bobPhase) * 4.5;
        const bobX = Math.cos(elapsedSec * 0.68 + project.bobPhase) * 3.0;

        // Directional bounding-box clearance from the center beacon circle
        const dirCos = Math.abs(Math.cos(angle));
        const dirSin = Math.abs(Math.sin(angle));
        const directionalBuoyExtent = Math.hypot(
          buoyHalfW * dirCos,
          buoyHalfH * dirSin,
        );
        const hardMinExclusionPx =
          liveBeaconRadius + directionalBuoyExtent + (isCompact ? 14 : 22);

        const availRx = Math.max(hardMinExclusionPx, width * 0.5 - padX);
        const availRy = Math.max(
          hardMinExclusionPx * 0.92,
          Math.min(cy - minY, maxY - cy),
        );

        const targetRx =
          Math.min(availRx, Math.max(hardMinExclusionPx + 10, width * 0.37)) *
          project.orbitScale;
        const targetRy =
          Math.min(availRy, Math.max(hardMinExclusionPx + 8, height * 0.35)) *
          project.orbitScale;

        let px = cx + Math.cos(angle) * targetRx + bobX + tilt.x * 8;
        let py = cy + Math.sin(angle) * targetRy + bobY + tilt.y * 6;

        // Clamp within stage & above open sea-glass blurb bar
        px = Math.max(padX, Math.min(width - padX, px));
        py = Math.max(minY, Math.min(maxY, py));

        // HARD SCREEN-SPACE RADIAL EXCLUSION GUARD:
        // Guarantee NO pixel of any buoy pill enters the center lighthouse-beacon circle
        let dx = px - cx;
        let dy = py - cy;
        let dist = Math.hypot(dx, dy);

        const actualAngle = dist > 0.001 ? Math.atan2(dy, dx) : angle;
        const exactClearance =
          liveBeaconRadius +
          Math.hypot(
            buoyHalfW * Math.abs(Math.cos(actualAngle)),
            buoyHalfH * Math.abs(Math.sin(actualAngle)),
          ) +
          (isCompact ? 12 : 20);

        if (dist < exactClearance) {
          px = cx + Math.cos(actualAngle) * exactClearance;
          py = cy + Math.sin(actualAngle) * exactClearance;

          // If top/bottom (or open blurb bar) constrains py, push horizontally outside exclusion circle
          if (py < minY || py > maxY) {
            const clampedY = Math.max(minY, Math.min(maxY, py));
            const remainingY = clampedY - cy;
            const neededX = Math.sqrt(
              Math.max(0, exactClearance * exactClearance - remainingY * remainingY),
            );
            const signX = dx >= 0 ? 1 : -1;
            px = Math.max(padX, Math.min(width - padX, cx + signX * neededX));
            py = clampedY;
          }

          // Final horizontal safety clamp
          px = Math.max(padX, Math.min(width - padX, px));

          dx = px - cx;
          dy = py - cy;
          dist = Math.hypot(dx, dy);
        }

        buoyEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;

        // Update subtle SVG tether line stopping cleanly outside the beacon outer halo
        const lineEl = tetherRefs.current[i];
        if (lineEl && dist > 1) {
          const ux = dx / dist;
          const uy = dy / dist;
          const startR = liveBeaconRadius + 10;
          const endR = Math.max(startR + 6, dist - buoyHalfH - 8);
          lineEl.setAttribute("x1", (cx + ux * startR).toFixed(1));
          lineEl.setAttribute("y1", (cy + uy * startR).toFixed(1));
          lineEl.setAttribute("x2", (cx + ux * endR).toFixed(1));
          lineEl.setAttribute("y2", (cy + uy * endR).toFixed(1));
        }
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      if (gl) {
        if (vertexBuffer) gl.deleteBuffer(vertexBuffer);
        if (lineIndexBuffer) gl.deleteBuffer(lineIndexBuffer);
        if (program) gl.deleteProgram(program);
      }
    };
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    pointerTiltRef.current.targetX = Math.max(-1, Math.min(1, nx));
    pointerTiltRef.current.targetY = Math.max(-1, Math.min(1, ny));
  };

  const handlePointerLeave = () => {
    pointerTiltRef.current.targetX = 0;
    pointerTiltRef.current.targetY = 0;
  };

  const selectedProject =
    COASTAL_PROJECTS.find((p) => p.id === selectedProjectId) ?? null;

  const activeCapabilityObj =
    COASTAL_CAPABILITIES.find((c) => c.id === highlightedCapability) ?? null;

  const handleSelectBuoy = (project: CoastalProject) => {
    setSelectedProjectId((prev) => (prev === project.id ? null : project.id));
    // Trigger a calm sunlit wave ring from the buoy's approximate ocean sector
    triggerTidePulse(
      Math.cos(project.orbitAngle) * 1.15,
      Math.sin(project.orbitAngle) * 0.9,
    );
  };

  const handleBeaconClick = () => {
    triggerTidePulse(0, 0);
    onAskRecordOfTruth(
      "Walk me through Oscar's Record of Truth system and how each project builds on it.",
      "Record of Truth",
    );
  };

  return (
    <div className={styles.webglShell}>
      {/* Deep Coastal-Indigo Stage */}
      <div
        ref={stageRef}
        className={styles.webglStage}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {/* Horizon Sunlit Atmosphere */}
        <div className={styles.horizonGlow} aria-hidden="true" />

        {/* WebGL 3D Sunlit Ocean Tide Canvas */}
        <canvas
          ref={canvasRef}
          className={styles.webglCanvas}
          aria-hidden="true"
        />
        {!webglReady && <div className={styles.webglFallback} aria-hidden="true" />}

        {/* Top HUD inside Stage */}
        <div className={styles.stageTopBar}>
          <span className={styles.stageBadge}>
            <span className={styles.stageBadgeDot} aria-hidden="true" />
            SUNLIT TIDE FIELD &middot; 8 HORIZON BUOYS
          </span>

          {activeCapabilityObj ? (
            <button
              type="button"
              className={styles.stageFilterPill}
              onClick={onClearCapability}
            >
              <span>Filter: {activeCapabilityObj.title}</span>
              <span aria-hidden="true">&times;</span>
            </button>
          ) : (
            <span className={styles.stageHint}>
              Select a buoy or tap the beacon
            </span>
          )}
        </div>

        {/* Subtle SVG Tether Lines (stopping outside beacon halo) */}
        <svg className={styles.tetherSvg} aria-hidden="true">
          {COASTAL_PROJECTS.map((project, index) => {
            const isSelected = selectedProjectId === project.id;
            const isCapabilityMatch =
              !highlightedCapability ||
              project.capabilities.includes(highlightedCapability);

            return (
              <line
                key={project.id}
                ref={(el) => {
                  tetherRefs.current[index] = el;
                }}
                className={`${styles.tetherLine} ${
                  isSelected ? styles.tetherLineActive : ""
                } ${!isCapabilityMatch ? styles.tetherLineDim : ""}`}
              />
            );
          })}
        </svg>

        {/* Luminous Lighthouse-Beacon Center */}
        <button
          type="button"
          className={styles.beaconButton}
          onClick={handleBeaconClick}
          aria-label="Open Record of Truth AI guide and emit sunlit tide pulse"
        >
          <span className={styles.beaconSweep} aria-hidden="true" />
          <span className={styles.beaconRingOuter} aria-hidden="true" />
          {pulseCount > 0 && (
            <span
              key={pulseCount}
              className={styles.beaconPulseRing}
              aria-hidden="true"
            />
          )}
          <span className={styles.beaconCore}>
            <span className={styles.beaconEyebrow}>Record of Truth</span>
            <span className={styles.beaconLabel}>Ask AI</span>
          </span>
        </button>

        {/* 8 Floating Horizon Buoys */}
        <div className={styles.buoysLayer} role="list" aria-label="Projects">
          {COASTAL_PROJECTS.map((project, index) => {
            const isSelected = selectedProjectId === project.id;
            const isCapabilityMatch =
              !highlightedCapability ||
              project.capabilities.includes(highlightedCapability);

            return (
              <button
                key={project.id}
                ref={(el) => {
                  buoyRefs.current[index] = el;
                }}
                type="button"
                role="listitem"
                aria-pressed={isSelected}
                className={`${styles.buoyButton} ${
                  project.tier === "flagship" ? styles.buoyFlagship : ""
                } ${isSelected ? styles.buoySelected : ""} ${
                  !isCapabilityMatch ? styles.buoyDimmed : ""
                }`}
                onClick={() => handleSelectBuoy(project)}
              >
                <span className={styles.buoyIndex}>{project.index}</span>
                <span className={styles.buoyLabel}>{project.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Sleek Compact Sea-Glass Blurb Bar inside WebGL Viewport */}
        {selectedProject && (
          <div
            className={styles.blurbBar}
            role="region"
            aria-label={`${selectedProject.title} quick summary`}
          >
            <div className={styles.blurbCopy}>
              <div className={styles.blurbMeta}>
                <span className={styles.blurbIndex}>
                  {selectedProject.index}
                </span>
                <span>{selectedProject.category}</span>
                <span>&middot;</span>
                <span>{selectedProject.year}</span>
              </div>
              <p className={styles.blurbTitle}>
                <strong>{selectedProject.title}</strong> &mdash;{" "}
                {selectedProject.summary}
              </p>
            </div>

            <div className={styles.blurbActions}>
              <button
                type="button"
                className={styles.blurbPrimaryBtn}
                onClick={() => setModalProject(selectedProject)}
              >
                Open details
              </button>
              <button
                type="button"
                className={styles.blurbSecondaryBtn}
                onClick={() =>
                  onAskRecordOfTruth(
                    selectedProject.guidePrompt,
                    selectedProject.shortLabel,
                  )
                }
              >
                Ask AI
              </button>
              <button
                type="button"
                className={styles.blurbCloseBtn}
                onClick={() => setSelectedProjectId(null)}
                aria-label="Close project preview"
              >
                &times;
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Calm Coastal Project Details Modal */}
      {modalProject && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setModalProject(null)}
        >
          <section
            className={styles.projectModal}
            role="dialog"
            aria-modal="true"
            aria-label={`${modalProject.title} details`}
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>{modalProject.index}</span>{" "}
                  &middot; {modalProject.category} &middot; {modalProject.year}
                </p>
                <h3 className={styles.modalTitle}>{modalProject.title}</h3>
                <p className={styles.modalRole}>{modalProject.role}</p>
              </div>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => setModalProject(null)}
              >
                Close
              </button>
            </header>

            <div className={styles.modalGrid}>
              <div className={styles.modalCard}>
                <span className={styles.modalCardLabel}>Before</span>
                <p className={styles.modalCardText}>
                  {modalProject.caseStudy.before}
                </p>
              </div>
              <div className={styles.modalCard}>
                <span className={styles.modalCardLabel}>After</span>
                <p className={styles.modalCardText}>
                  {modalProject.caseStudy.after}
                </p>
              </div>
            </div>

            <div className={styles.modalSection}>
              <span className={styles.modalCardLabel}>What I owned</span>
              <ul className={styles.modalList}>
                {modalProject.caseStudy.owned.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className={styles.modalOutcomeBox}>
              <span className={styles.modalCardLabel}>Outcome</span>
              <p className={styles.modalCardText}>
                {modalProject.caseStudy.outcome}
              </p>
            </div>

            <div className={styles.modalLoopGrid}>
              <div>
                <span className={styles.modalCardLabel}>
                  Context from Record of Truth
                </span>
                <p className={styles.modalLoopText}>
                  {modalProject.hubLoop.contextIn}
                </p>
              </div>
              <div>
                <span className={styles.modalCardLabel}>
                  Compounded back to Hub
                </span>
                <p className={styles.modalLoopText}>
                  {modalProject.hubLoop.learningsBack}
                </p>
              </div>
            </div>

            <footer className={styles.modalFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${modalProject.id}`}
                className={styles.primaryBtn}
                onClick={() => setModalProject(null)}
              >
                Read full case study &rarr;
              </Link>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => {
                  const p = modalProject;
                  setModalProject(null);
                  onAskRecordOfTruth(p.guidePrompt, p.shortLabel);
                }}
              >
                Ask AI about {modalProject.shortLabel}
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
