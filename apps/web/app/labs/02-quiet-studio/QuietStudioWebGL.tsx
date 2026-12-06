"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./quiet-studio.module.css";

export type StudioCapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export interface StudioCapability {
  id: StudioCapabilityId;
  index: string;
  title: string;
  summary: string;
}

export interface StudioProject {
  id: string;
  index: string;
  year: string;
  category: string;
  title: string;
  shortLabel: string;
  role: string;
  summary: string;
  capabilities: StudioCapabilityId[];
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
}

export const STUDIO_CAPABILITIES: StudioCapability[] = [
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

export const STUDIO_PROJECTS: StudioProject[] = [
  {
    id: "meridian-workspace",
    index: "01",
    year: "2025",
    category: "Redesign",
    title: "Six tools down to one",
    shortLabel: "Unified Queue",
    role: "Lead Product & Design",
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
        "Cut daily review time in half across 120+ staff and reduced routine support tickets.",
    },
    guidePrompt: "What did Oscar do on Unified Queue?",
    guideReply:
      "Turned a 6-tab operations workflow into one daily queue. Led interviews, built the working prototype, and shipped with engineering—cutting review time in half across 120+ staff.",
  },
  {
    id: "atelier-guide",
    index: "02",
    year: "2025",
    category: "AI Product",
    title: "Page-aware AI guide",
    shortLabel: "AI Guide",
    role: "Product & Builder",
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
        "A quiet, hideable guide tied directly to page context—short answers paired with one-click links to real evidence.",
      owned: [
        "Interaction model and hideable UI",
        "Context-aware prompts and jump links",
        "Working prototype and answer testing",
      ],
      outcome:
        "Visitors get tailored answers in seconds without cluttering the reading experience.",
    },
    guidePrompt: "How did Oscar build the AI Guide?",
    guideReply:
      "Kept it hidden by default, grounded it in structured context from the Record of Truth, and linked replies straight to real project evidence.",
  },
  {
    id: "northstar-launch",
    index: "03",
    year: "2024",
    category: "0 to 1",
    title: "v1 shipped on time",
    shortLabel: "v1 Launch",
    role: "Founding Product Partner",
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
      outcome: "Shipped in 8 weeks with 14 early design partners.",
    },
    guidePrompt: "Tell me about the v1 Launch project.",
    guideReply:
      "Trimmed an oversized concept down to one core loop, prototyped in week 2, and shipped v1 in 8 weeks with 14 early design partners.",
  },
  {
    id: "clarity-sprint",
    index: "04",
    year: "2025",
    category: "Advisory",
    title: "Two-week roadmap reset",
    shortLabel: "Roadmap Reset",
    role: "Advisor",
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
      outcome: "Team exited with one shared plan and calmer weekly execution.",
    },
    guidePrompt: "What was the Roadmap Reset sprint?",
    guideReply:
      "A two-week advisory sprint that aligned product, design, and engineering around one clear quarterly plan with named owners.",
  },
  {
    id: "executive-briefing-suite",
    index: "05",
    year: "2024",
    category: "Reporting",
    title: "Two-minute weekly briefs",
    shortLabel: "Weekly Briefs",
    role: "Product & UX",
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
        "Meetings shifted from decoding charts to making decisions quickly.",
    },
    guidePrompt: "Tell me about the Weekly Briefs project.",
    guideReply:
      "Replaced raw spreadsheet exports with a scannable two-minute visual brief built around decisions, not raw tables.",
  },
  {
    id: "agentic-ops-playbook",
    index: "06",
    year: "2025",
    category: "AI Systems",
    title: "Internal AI review workflow",
    shortLabel: "AI Ops",
    role: "Systems & UX",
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
      outcome: "Cut prep time dramatically while keeping the quality bar high.",
    },
    guidePrompt: "How does Oscar set up AI Ops workflows?",
    guideReply:
      "Automates repetitive prep using structured context templates while keeping crisp human review gates on final calls.",
  },
  {
    id: "onboarding-renewal",
    index: "07",
    year: "2024",
    category: "Onboarding",
    title: "Two-minute first run",
    shortLabel: "Onboarding",
    role: "Product Lead",
    summary: "Cut a 12-field setup form so new users saw value right away.",
    capabilities: ["hands-on-craft", "zero-to-one"],
    hubLoop: {
      contextIn:
        "Used activation drop-off notes from prior launches stored in the hub.",
      learningsBack:
        "Added a first-run defaults checklist to the central knowledge base.",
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
      outcome: "More users reached their first real win on day one.",
    },
    guidePrompt: "Tell me about the Onboarding project.",
    guideReply:
      "Trimmed a 12-field setup form down to a two-step start with smart defaults so new users saw value right away.",
  },
  {
    id: "multi-team-design-foundation",
    index: "08",
    year: "2023",
    category: "Systems",
    title: "15-component UI kit",
    shortLabel: "UI Kit",
    role: "Lead Partner",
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
      outcome: "Products felt unified and squads shipped significantly faster.",
    },
    guidePrompt: "Tell me about the UI Kit project.",
    guideReply:
      "Built 15 solid, accessible building blocks with concise docs so three product squads shipped cohesive UI faster.",
  },
];

interface QuietStudioWebGLProps {
  highlightedCapability: StudioCapabilityId | null;
  onClearCapability: () => void;
  onAskRecordOfTruth: (prompt: string, contextLabel?: string) => void;
}

/* ── Minimal 3D Matrix & Vector Math (Zero Dependencies) ─────────────────── */

type Mat4 = Float32Array;
type Vec3 = [number, number, number];

function mat4Perspective(
  fovRad: number,
  aspect: number,
  near: number,
  far: number,
): Mat4 {
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4Multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        (a[0 * 4 + row] ?? 0) * (b[col * 4 + 0] ?? 0) +
        (a[1 * 4 + row] ?? 0) * (b[col * 4 + 1] ?? 0) +
        (a[2 * 4 + row] ?? 0) * (b[col * 4 + 2] ?? 0) +
        (a[3 * 4 + row] ?? 0) * (b[col * 4 + 3] ?? 0);
    }
  }
  return out;
}

function mat4Translate(x: number, y: number, z: number): Mat4 {
  const out = new Float32Array(16);
  out[0] = 1;
  out[5] = 1;
  out[10] = 1;
  out[15] = 1;
  out[12] = x;
  out[13] = y;
  out[14] = z;
  return out;
}

function mat4RotateX(rad: number): Mat4 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const out = new Float32Array(16);
  out[0] = 1;
  out[5] = c;
  out[6] = s;
  out[9] = -s;
  out[10] = c;
  out[15] = 1;
  return out;
}

function mat4RotateY(rad: number): Mat4 {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const out = new Float32Array(16);
  out[0] = c;
  out[2] = -s;
  out[5] = 1;
  out[8] = s;
  out[10] = c;
  out[15] = 1;
  return out;
}

function mat4Scale(x: number, y: number, z: number): Mat4 {
  const out = new Float32Array(16);
  out[0] = x;
  out[5] = y;
  out[10] = z;
  out[15] = 1;
  return out;
}

function projectPoint(
  p: Vec3,
  vp: Mat4,
  width: number,
  height: number,
): { x: number; y: number; depth: number } {
  const x = p[0];
  const y = p[1];
  const z = p[2];
  const clipX =
    (vp[0] ?? 0) * x + (vp[4] ?? 0) * y + (vp[8] ?? 0) * z + (vp[12] ?? 0);
  const clipY =
    (vp[1] ?? 0) * x + (vp[5] ?? 0) * y + (vp[9] ?? 0) * z + (vp[13] ?? 0);
  const clipZ =
    (vp[2] ?? 0) * x + (vp[6] ?? 0) * y + (vp[10] ?? 0) * z + (vp[14] ?? 0);
  const clipW =
    (vp[3] ?? 0) * x + (vp[7] ?? 0) * y + (vp[11] ?? 0) * z + (vp[15] ?? 0);
  const w = Math.abs(clipW) > 1e-5 ? clipW : 1e-5;
  const ndcX = clipX / w;
  const ndcY = clipY / w;
  const ndcZ = clipZ / w;
  return {
    x: (ndcX * 0.5 + 0.5) * width,
    y: (0.5 - ndcY * 0.5) * height,
    depth: ndcZ,
  };
}

/* ── Geometry Builders ───────────────────────────────────────────────────── */

function buildOctahedronFaces(): Float32Array {
  const top: Vec3 = [0, 1.08, 0];
  const bot: Vec3 = [0, -1.08, 0];
  const px: Vec3 = [0.82, 0, 0];
  const nx: Vec3 = [-0.82, 0, 0];
  const pz: Vec3 = [0, 0, 0.82];
  const nz: Vec3 = [0, 0, -0.82];

  const tris: [Vec3, Vec3, Vec3][] = [
    [top, pz, px],
    [top, px, nz],
    [top, nz, nx],
    [top, nx, pz],
    [bot, px, pz],
    [bot, nz, px],
    [bot, nx, nz],
    [bot, pz, nx],
  ];

  // Interleaved: pos(3) + normal(3)
  const data: number[] = [];
  for (const [a, b, c] of tris) {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    let nmx = uy * vz - uz * vy;
    let nmy = uz * vx - ux * vz;
    let nmz = ux * vy - uy * vx;
    const len = Math.hypot(nmx, nmy, nmz) || 1;
    nmx /= len;
    nmy /= len;
    nmz /= len;
    for (const v of [a, b, c]) {
      data.push(v[0], v[1], v[2], nmx, nmy, nmz);
    }
  }
  return new Float32Array(data);
}

function buildOctahedronEdges(): Float32Array {
  const top: Vec3 = [0, 1.08, 0];
  const bot: Vec3 = [0, -1.08, 0];
  const px: Vec3 = [0.82, 0, 0];
  const nx: Vec3 = [-0.82, 0, 0];
  const pz: Vec3 = [0, 0, 0.82];
  const nz: Vec3 = [0, 0, -0.82];

  const pairs: [Vec3, Vec3][] = [
    [top, px],
    [top, nx],
    [top, pz],
    [top, nz],
    [bot, px],
    [bot, nx],
    [bot, pz],
    [bot, nz],
    [px, pz],
    [pz, nx],
    [nx, nz],
    [nz, px],
  ];

  const data: number[] = [];
  for (const [a, b] of pairs) {
    data.push(a[0], a[1], a[2], b[0], b[1], b[2]);
  }
  return new Float32Array(data);
}

function buildRingLines(radius: number, segments: number): Float32Array {
  const data: number[] = [];
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = ((i + 1) / segments) * Math.PI * 2;
    data.push(
      Math.cos(a0) * radius,
      0,
      Math.sin(a0) * radius,
      Math.cos(a1) * radius,
      0,
      Math.sin(a1) * radius,
    );
  }
  return new Float32Array(data);
}

function buildGlassPlaneFaces(): Float32Array {
  // Centered architectural slab (w=0.44, h=0.58) facing +Z
  const w = 0.22;
  const h = 0.29;
  const verts: Vec3[] = [
    [-w, -h, 0],
    [w, -h, 0],
    [w, h, 0],
    [-w, -h, 0],
    [w, h, 0],
    [-w, h, 0],
  ];
  const data: number[] = [];
  for (const v of verts) {
    data.push(v[0], v[1], v[2], 0, 0, 1);
  }
  return new Float32Array(data);
}

function buildGlassPlaneEdges(): Float32Array {
  const w = 0.22;
  const h = 0.29;
  const bl: Vec3 = [-w, -h, 0];
  const br: Vec3 = [w, -h, 0];
  const tr: Vec3 = [w, h, 0];
  const tl: Vec3 = [-w, h, 0];
  return new Float32Array([
    ...bl,
    ...br,
    ...br,
    ...tr,
    ...tr,
    ...tl,
    ...tl,
    ...bl,
  ]);
}

function buildCardinalAxes(innerR: number, outerR: number): Float32Array {
  const data: number[] = [];
  const angles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
  for (const a of angles) {
    const c = Math.cos(a);
    const s = Math.sin(a);
    data.push(c * innerR, 0, s * innerR, c * outerR, 0, s * outerR);
  }
  return new Float32Array(data);
}

function buildMicroDust(count: number): Float32Array {
  // Deterministic architectural micro-dust field (pos3 + size1 + phase1)
  const data: number[] = [];
  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    const radius = 1.6 + nextRand() * 3.8;
    const theta = nextRand() * Math.PI * 2;
    const y = (nextRand() - 0.5) * 2.4;
    const size = 1.6 + nextRand() * 2.2;
    const phase = nextRand() * Math.PI * 2;
    data.push(Math.cos(theta) * radius, y, Math.sin(theta) * radius, size, phase);
  }
  return new Float32Array(data);
}

/* ── Shaders ─────────────────────────────────────────────────────────────── */

const LIT_VERT = `
  attribute vec3 aPos;
  attribute vec3 aNorm;
  uniform mat4 uMVP;
  uniform mat4 uModel;
  varying vec3 vNorm;
  void main() {
    vNorm = normalize(mat3(uModel) * aNorm);
    gl_Position = uMVP * vec4(aPos, 1.0);
  }
`;

const LIT_FRAG = `
  precision mediump float;
  varying vec3 vNorm;
  uniform vec4 uBaseColor;
  uniform vec3 uHighlightColor;
  uniform float uPulse;
  void main() {
    vec3 lightDir = normalize(vec3(0.55, 0.85, 0.72));
    vec3 n = normalize(vNorm);
    float diff = abs(dot(n, lightDir));
    float spec = pow(max(0.0, dot(n, normalize(vec3(0.35, 0.65, 0.9)))), 14.0);
    float rim = pow(1.0 - abs(n.z), 2.2);
    vec3 col = mix(uBaseColor.rgb, uHighlightColor, diff * 0.52 + rim * 0.36 + spec * 0.42 + uPulse * 0.36);
    gl_FragColor = vec4(col, uBaseColor.a);
  }
`;

const LINE_VERT = `
  attribute vec3 aPos;
  uniform mat4 uMVP;
  void main() {
    gl_Position = uMVP * vec4(aPos, 1.0);
  }
`;

const LINE_FRAG = `
  precision mediump float;
  uniform vec4 uColor;
  void main() {
    gl_FragColor = uColor;
  }
`;

const DUST_VERT = `
  attribute vec3 aPos;
  attribute float aSize;
  attribute float aPhase;
  uniform mat4 uMVP;
  uniform float uTime;
  uniform float uDpr;
  varying float vAlpha;
  void main() {
    vec3 p = aPos;
    p.y += sin(uTime * 0.45 + aPhase) * 0.08;
    gl_Position = uMVP * vec4(p, 1.0);
    gl_PointSize = aSize * uDpr;
    vAlpha = 0.24 + 0.28 * (0.5 + 0.5 * sin(uTime * 0.9 + aPhase));
  }
`;

const DUST_FRAG = `
  precision mediump float;
  varying float vAlpha;
  uniform vec3 uColor;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, d);
    gl_FragColor = vec4(uColor, soft * vAlpha);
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

function createProgram(
  gl: WebGLRenderingContext,
  vertSrc: string,
  fragSrc: string,
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

/* ── Component ───────────────────────────────────────────────────────────── */

export function QuietStudioWebGL({
  highlightedCapability,
  onClearCapability,
  onAskRecordOfTruth,
}: QuietStudioWebGLProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const centerBtnRef = useRef<HTMLButtonElement | null>(null);
  const nodeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalProject, setModalProject] = useState<StudioProject | null>(null);
  const [pulseCount, setPulseCount] = useState(0);
  const [webglReady, setWebglReady] = useState(true);

  const hoveredIdRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string | null>(null);
  const capRef = useRef<StudioCapabilityId | null>(highlightedCapability);
  const pulseStartRef = useRef<number>(-10);
  const pointerTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragOffsetRef = useRef<number>(0);
  const draggingRef = useRef<{ active: boolean; lastX: number }>({
    active: false,
    lastX: 0,
  });

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    capRef.current = highlightedCapability;
  }, [highlightedCapability]);

  useEffect(() => {
    if (!modalProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalProject]);

  const selectedProject =
    STUDIO_PROJECTS.find((p) => p.id === selectedId) ?? null;

  const activeCapability = STUDIO_CAPABILITIES.find(
    (c) => c.id === highlightedCapability,
  );

  const handleCenterClick = useCallback(() => {
    pulseStartRef.current = performance.now() * 0.001;
    setPulseCount((c) => c + 1);
    onAskRecordOfTruth(
      "Give me an overview of Oscar’s Record of Truth and how his 8 projects connect.",
      "Record of Truth · Center Prism",
    );
  }, [onAskRecordOfTruth]);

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

    const litProgram = gl ? createProgram(gl, LIT_VERT, LIT_FRAG) : null;
    const lineProgram = gl ? createProgram(gl, LINE_VERT, LINE_FRAG) : null;
    const dustProgram = gl ? createProgram(gl, DUST_VERT, DUST_FRAG) : null;
    const hasGL = Boolean(gl && litProgram && lineProgram);

    if (!hasGL) {
      setWebglReady(false);
    }

    let octFaceBuf: WebGLBuffer | null = null;
    let octEdgeBuf: WebGLBuffer | null = null;
    let outerRingBuf: WebGLBuffer | null = null;
    let innerRingBuf: WebGLBuffer | null = null;
    let axesBuf: WebGLBuffer | null = null;
    let pulseRingBuf: WebGLBuffer | null = null;
    let planeFaceBuf: WebGLBuffer | null = null;
    let planeEdgeBuf: WebGLBuffer | null = null;
    let dustBuf: WebGLBuffer | null = null;
    let rayBuf: WebGLBuffer | null = null;

    const octFaceData = buildOctahedronFaces();
    const octEdgeData = buildOctahedronEdges();
    const outerRingData = buildRingLines(3.18, 96);
    const innerRingData = buildRingLines(1.56, 64);
    const axesData = buildCardinalAxes(1.56, 3.42);
    const pulseRingData = buildRingLines(1.0, 64);
    const planeFaceData = buildGlassPlaneFaces();
    const planeEdgeData = buildGlassPlaneEdges();
    const dustData = buildMicroDust(64);

    if (gl && hasGL) {
      const makeBuf = (arr: Float32Array) => {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
        return b;
      };
      octFaceBuf = makeBuf(octFaceData);
      octEdgeBuf = makeBuf(octEdgeData);
      outerRingBuf = makeBuf(outerRingData);
      innerRingBuf = makeBuf(innerRingData);
      axesBuf = makeBuf(axesData);
      pulseRingBuf = makeBuf(pulseRingData);
      planeFaceBuf = makeBuf(planeFaceData);
      planeEdgeBuf = makeBuf(planeEdgeData);
      dustBuf = makeBuf(dustData);
      rayBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, rayBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(6), gl.DYNAMIC_DRAW);
    }

    let width = stage.clientWidth || 800;
    let height = stage.clientHeight || 560;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = stage.clientWidth || 800;
      height = stage.clientHeight || 560;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      if (gl && hasGL) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    let rafId = 0;
    let orbitAngle = 0.25;
    let lastTime = performance.now() * 0.001;
    let smoothTiltX = 0;
    let smoothTiltY = 0;
    let smoothLift = 0;

    const litPosLoc =
      gl && litProgram ? gl.getAttribLocation(litProgram, "aPos") : -1;
    const litNormLoc =
      gl && litProgram ? gl.getAttribLocation(litProgram, "aNorm") : -1;
    const litMVPLoc =
      gl && litProgram ? gl.getUniformLocation(litProgram, "uMVP") : null;
    const litModelLoc =
      gl && litProgram ? gl.getUniformLocation(litProgram, "uModel") : null;
    const litBaseLoc =
      gl && litProgram ? gl.getUniformLocation(litProgram, "uBaseColor") : null;
    const litHiLoc =
      gl && litProgram
        ? gl.getUniformLocation(litProgram, "uHighlightColor")
        : null;
    const litPulseLoc =
      gl && litProgram ? gl.getUniformLocation(litProgram, "uPulse") : null;

    const linePosLoc =
      gl && lineProgram ? gl.getAttribLocation(lineProgram, "aPos") : -1;
    const lineMVPLoc =
      gl && lineProgram ? gl.getUniformLocation(lineProgram, "uMVP") : null;
    const lineColorLoc =
      gl && lineProgram ? gl.getUniformLocation(lineProgram, "uColor") : null;

    const dustPosLoc =
      gl && dustProgram ? gl.getAttribLocation(dustProgram, "aPos") : -1;
    const dustSizeLoc =
      gl && dustProgram ? gl.getAttribLocation(dustProgram, "aSize") : -1;
    const dustPhaseLoc =
      gl && dustProgram ? gl.getAttribLocation(dustProgram, "aPhase") : -1;
    const dustMVPLoc =
      gl && dustProgram ? gl.getUniformLocation(dustProgram, "uMVP") : null;
    const dustTimeLoc =
      gl && dustProgram ? gl.getUniformLocation(dustProgram, "uTime") : null;
    const dustDprLoc =
      gl && dustProgram ? gl.getUniformLocation(dustProgram, "uDpr") : null;
    const dustColorLoc =
      gl && dustProgram ? gl.getUniformLocation(dustProgram, "uColor") : null;

    const drawLines = (
      buf: WebGLBuffer | null,
      count: number,
      mvp: Mat4,
      color: [number, number, number, number],
    ) => {
      if (!gl || !lineProgram || !buf || linePosLoc < 0) return;
      gl.useProgram(lineProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(linePosLoc);
      gl.vertexAttribPointer(linePosLoc, 3, gl.FLOAT, false, 0, 0);
      gl.uniformMatrix4fv(lineMVPLoc, false, mvp);
      gl.uniform4f(lineColorLoc, color[0], color[1], color[2], color[3]);
      gl.drawArrays(gl.LINES, 0, count);
    };

    const drawLit = (
      buf: WebGLBuffer | null,
      count: number,
      mvp: Mat4,
      model: Mat4,
      base: [number, number, number, number],
      hi: [number, number, number],
      pulse: number,
    ) => {
      if (!gl || !litProgram || !buf || litPosLoc < 0 || litNormLoc < 0) return;
      gl.useProgram(litProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(litPosLoc);
      gl.vertexAttribPointer(litPosLoc, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(litNormLoc);
      gl.vertexAttribPointer(litNormLoc, 3, gl.FLOAT, false, 24, 12);
      gl.uniformMatrix4fv(litMVPLoc, false, mvp);
      gl.uniformMatrix4fv(litModelLoc, false, model);
      gl.uniform4f(litBaseLoc, base[0], base[1], base[2], base[3]);
      gl.uniform3f(litHiLoc, hi[0], hi[1], hi[2]);
      gl.uniform1f(litPulseLoc, pulse);
      gl.drawArrays(gl.TRIANGLES, 0, count);
    };

    const renderFrame = (nowMs: number) => {
      const now = nowMs * 0.001;
      const dt = Math.min(0.05, Math.max(0, now - lastTime));
      lastTime = now;

      const isPaused =
        prefersReducedMotion ||
        Boolean(selectedIdRef.current) ||
        Boolean(hoveredIdRef.current) ||
        draggingRef.current.active;

      if (!isPaused) {
        orbitAngle += dt * 0.13;
      }

      // Silky critically-damped lerp for pointer parallax & selection vertical lift
      const damp = 1 - Math.exp(-dt * 6.5);
      smoothTiltX += (pointerTiltRef.current.y - smoothTiltX) * damp;
      smoothTiltY += (pointerTiltRef.current.x - smoothTiltY) * damp;
      const targetLift = selectedIdRef.current ? 1 : 0;
      smoothLift += (targetLift - smoothLift) * damp;

      const totalOrbit = orbitAngle + dragOffsetRef.current;
      const pulseElapsed = now - pulseStartRef.current;
      const pulseActive = pulseElapsed >= 0 && pulseElapsed < 1.5;
      const pulseT = pulseActive ? pulseElapsed / 1.5 : 0;
      const centerGlow = pulseActive ? Math.sin(pulseT * Math.PI) : 0;

      const aspect = Math.max(0.5, width / Math.max(1, height));
      const isCompact = width < 640;
      const camDist = isCompact ? 9.8 : 8.15;
      const baseTiltX = isCompact ? 0.56 : 0.44;
      const tiltX = baseTiltX + smoothTiltX * 0.075;
      const tiltY = smoothTiltY * 0.115;
      const liftY = (isCompact ? 0.12 : 0.08) + smoothLift * (isCompact ? 0.58 : 0.34);

      const proj = mat4Perspective((42 * Math.PI) / 180, aspect, 0.1, 40);
      const view = mat4Multiply(
        mat4Translate(0, liftY, -camDist),
        mat4Multiply(mat4RotateX(tiltX), mat4RotateY(tiltY)),
      );
      const vp = mat4Multiply(proj, view);

      // Compute 3D positions of the 8 orbiting architectural glass planes
      const ringRadius = 3.18;
      const projectWorlds: Array<{
        project: StudioProject;
        pos: Vec3;
        angle: number;
      }> = STUDIO_PROJECTS.map((project, idx) => {
        const angle = totalOrbit + (idx / STUDIO_PROJECTS.length) * Math.PI * 2;
        const px = Math.cos(angle) * ringRadius;
        const pz = Math.sin(angle) * ringRadius;
        const py =
          Math.sin(angle * 2 + now * 0.6) * (prefersReducedMotion ? 0 : 0.13);
        return { project, pos: [px, py, pz], angle };
      });

      if (gl && hasGL) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        // Floating architectural jade/alabaster micro-dust particles
        if (
          dustProgram &&
          dustBuf &&
          dustPosLoc >= 0 &&
          dustSizeLoc >= 0 &&
          dustPhaseLoc >= 0
        ) {
          gl.depthMask(false);
          gl.useProgram(dustProgram);
          gl.bindBuffer(gl.ARRAY_BUFFER, dustBuf);
          gl.enableVertexAttribArray(dustPosLoc);
          gl.vertexAttribPointer(dustPosLoc, 3, gl.FLOAT, false, 20, 0);
          gl.enableVertexAttribArray(dustSizeLoc);
          gl.vertexAttribPointer(dustSizeLoc, 1, gl.FLOAT, false, 20, 12);
          gl.enableVertexAttribArray(dustPhaseLoc);
          gl.vertexAttribPointer(dustPhaseLoc, 1, gl.FLOAT, false, 20, 16);
          const dustRot = mat4RotateY(prefersReducedMotion ? 0 : now * 0.03);
          gl.uniformMatrix4fv(dustMVPLoc, false, mat4Multiply(vp, dustRot));
          gl.uniform1f(dustTimeLoc, prefersReducedMotion ? 0 : now);
          gl.uniform1f(dustDprLoc, dpr);
          gl.uniform3f(dustColorLoc, 0.72, 0.91, 0.82);
          gl.drawArrays(gl.POINTS, 0, dustData.length / 5);
          gl.depthMask(true);
        }

        // Architectural calibration rings + cardinal axes
        drawLines(outerRingBuf, outerRingData.length / 3, vp, [
          0.43,
          0.72,
          0.58,
          0.34,
        ]);
        drawLines(innerRingBuf, innerRingData.length / 3, vp, [
          0.98,
          0.98,
          0.98,
          0.16,
        ]);
        drawLines(axesBuf, axesData.length / 3, vp, [0.98, 0.98, 0.98, 0.11]);

        // Dual harmonic expanding jade pulse wave when center prism is clicked
        if (pulseActive) {
          const s1 = 1.0 + pulseT * 2.95;
          const a1 = Math.pow(1 - pulseT, 1.4) * 0.82;
          drawLines(
            pulseRingBuf,
            pulseRingData.length / 3,
            mat4Multiply(vp, mat4Scale(s1, 1, s1)),
            [0.43, 0.72, 0.58, a1],
          );
          if (pulseT > 0.16) {
            const t2 = (pulseT - 0.16) / 0.84;
            const s2 = 1.0 + t2 * 2.55;
            const a2 = Math.pow(1 - t2, 1.5) * 0.52;
            drawLines(
              pulseRingBuf,
              pulseRingData.length / 3,
              mat4Multiply(vp, mat4Scale(s2, 1, s2)),
              [0.98, 0.98, 0.98, a2],
            );
          }
        }

        // Center rotating octahedral monolith prism
        const prismRotY = prefersReducedMotion ? 0.6 : now * 0.46;
        const prismRotX = prefersReducedMotion ? 0.2 : Math.sin(now * 0.35) * 0.15;
        const prismScale = 0.88 + centerGlow * 0.11;
        const prismModel = mat4Multiply(
          mat4Multiply(mat4RotateY(prismRotY), mat4RotateX(prismRotX)),
          mat4Scale(prismScale, prismScale, prismScale),
        );
        const prismMVP = mat4Multiply(vp, prismModel);

        // Translucent jade-sage facets
        drawLit(
          octFaceBuf,
          octFaceData.length / 6,
          prismMVP,
          prismModel,
          [0.18, 0.38, 0.28, 0.74],
          [0.78, 0.96, 0.86],
          centerGlow,
        );

        // Crisp alabaster wireframe edges
        drawLines(octEdgeBuf, octEdgeData.length / 3, prismMVP, [
          0.98,
          0.98,
          0.98,
          0.9,
        ]);

        // Counter-rotating inner architectural core wireframe
        const innerCoreModel = mat4Multiply(
          mat4RotateY(-prismRotY * 1.4),
          mat4Scale(0.46, 0.46, 0.46),
        );
        drawLines(
          octEdgeBuf,
          octEdgeData.length / 3,
          mat4Multiply(vp, innerCoreModel),
          [0.43, 0.72, 0.58, 0.82],
        );

        // Orbiting glass planes + connective vectors
        const activeCap = capRef.current;
        for (const item of projectWorlds) {
          const isSelected = selectedIdRef.current === item.project.id;
          const isHovered = hoveredIdRef.current === item.project.id;
          const matchesCap =
            !activeCap || item.project.capabilities.includes(activeCap);

          const planeModel = mat4Multiply(
            mat4Translate(item.pos[0], item.pos[1], item.pos[2]),
            mat4Multiply(
              mat4RotateY(-item.angle + Math.PI / 2),
              mat4Scale(
                isSelected || isHovered ? 1.24 : 1.0,
                isSelected || isHovered ? 1.24 : 1.0,
                1.0,
              ),
            ),
          );
          const planeMVP = mat4Multiply(vp, planeModel);

          const faceAlpha = !matchesCap
            ? 0.12
            : isSelected || isHovered
              ? 0.54
              : 0.28;
          drawLit(
            planeFaceBuf,
            planeFaceData.length / 6,
            planeMVP,
            planeModel,
            isSelected
              ? [0.43, 0.72, 0.58, faceAlpha]
              : [0.22, 0.42, 0.32, faceAlpha],
            [0.98, 0.98, 0.98],
            isSelected ? 0.55 : 0.12,
          );

          const edgeAlpha = !matchesCap
            ? 0.18
            : isSelected || isHovered
              ? 0.96
              : 0.58;
          drawLines(
            planeEdgeBuf,
            planeEdgeData.length / 3,
            planeMVP,
            isSelected
              ? [0.98, 0.98, 0.98, edgeAlpha]
              : [0.43, 0.72, 0.58, edgeAlpha],
          );

          // Connective vector ray from center prism to selected/hovered/filtered plane
          if (rayBuf && (isSelected || isHovered || (activeCap && matchesCap))) {
            gl.bindBuffer(gl.ARRAY_BUFFER, rayBuf);
            gl.bufferSubData(
              gl.ARRAY_BUFFER,
              0,
              new Float32Array([0, 0, 0, item.pos[0], item.pos[1], item.pos[2]]),
            );
            drawLines(
              rayBuf,
              2,
              vp,
              isSelected
                ? [0.98, 0.98, 0.98, 0.78]
                : [0.43, 0.72, 0.58, 0.48],
            );
          }
        }
      }

      // Sync center button with projected 3D origin
      const centerScreen = projectPoint([0, 0, 0], vp, width, height);
      if (centerBtnRef.current) {
        centerBtnRef.current.style.left = `${centerScreen.x.toFixed(1)}px`;
        centerBtnRef.current.style.top = `${centerScreen.y.toFixed(1)}px`;
      }

      // Project 8 orbiting labels to screen space with HARD SCREEN-SPACE RADIAL EXCLUSION GUARD
      // + strict bottom safe zone so labels NEVER collide with the bottom blurb bar
      const minExclusionRadius = isCompact
        ? Math.max(88, Math.min(width, height) * 0.245)
        : Math.max(134, Math.min(width, height) * 0.27);
      const padX = isCompact ? 68 : 94;
      const padTop = 58;
      const padBottom = selectedIdRef.current ? (isCompact ? 186 : 128) : 54;

      for (let i = 0; i < projectWorlds.length; i++) {
        const el = nodeRefs.current[i];
        const world = projectWorlds[i];
        if (!el || !world) continue;

        const projected = projectPoint(world.pos, vp, width, height);
        let sx = projected.x;
        let sy = projected.y;

        // 1. Hard screen-space radial exclusion guard around center prism
        let dx = sx - centerScreen.x;
        let dy = sy - centerScreen.y;
        let dist = Math.hypot(dx, dy);

        if (dist < minExclusionRadius) {
          if (dist < 0.001) {
            dx = Math.cos(world.angle);
            dy = Math.sin(world.angle);
            dist = 1;
          }
          const scale = minExclusionRadius / dist;
          sx = centerScreen.x + dx * scale;
          sy = centerScreen.y + dy * scale;
        }

        // 2. Viewport & bottom blurb-bar safety clamp
        sx = Math.max(padX, Math.min(width - padX, sx));
        sy = Math.max(padTop, Math.min(height - padBottom, sy));

        // 3. Re-enforce hard radial exclusion after viewport clamp
        const cdx = sx - centerScreen.x;
        const cdy = sy - centerScreen.y;
        const cdist = Math.hypot(cdx, cdy);
        if (cdist < minExclusionRadius) {
          const fallbackAngle = Math.atan2(dy, dx);
          const nx = cdist > 0.001 ? cdx / cdist : Math.cos(fallbackAngle);
          const ny = cdist > 0.001 ? cdy / cdist : Math.sin(fallbackAngle);
          sx = Math.max(
            padX,
            Math.min(width - padX, centerScreen.x + nx * minExclusionRadius),
          );
          sy = Math.max(
            padTop,
            Math.min(
              height - padBottom,
              centerScreen.y + ny * minExclusionRadius,
            ),
          );
        }

        const depthScale = Math.max(
          0.9,
          Math.min(1.06, 1.0 - projected.depth * 0.08),
        );
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${depthScale.toFixed(3)})`;
        el.style.zIndex = String(Math.round((1 - projected.depth) * 20) + 10);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      if (gl) {
        for (const buf of [
          octFaceBuf,
          octEdgeBuf,
          outerRingBuf,
          innerRingBuf,
          axesBuf,
          pulseRingBuf,
          planeFaceBuf,
          planeEdgeBuf,
          dustBuf,
          rayBuf,
        ]) {
          if (buf) gl.deleteBuffer(buf);
        }
        if (litProgram) gl.deleteProgram(litProgram);
        if (lineProgram) gl.deleteProgram(lineProgram);
        if (dustProgram) gl.deleteProgram(dustProgram);
      }
    };
  }, []);

  return (
    <div className={styles.webglWrap}>
      <div
        ref={stageRef}
        className={styles.webglStage}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
          const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
          pointerTiltRef.current = { x: nx, y: ny };
          if (draggingRef.current.active) {
            const deltaX = e.clientX - draggingRef.current.lastX;
            draggingRef.current.lastX = e.clientX;
            dragOffsetRef.current += deltaX * 0.0065;
          }
        }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button, a")) return;
          draggingRef.current = { active: true, lastX: e.clientX };
        }}
        onPointerUp={() => {
          draggingRef.current.active = false;
        }}
        onPointerLeave={() => {
          draggingRef.current.active = false;
          pointerTiltRef.current = { x: 0, y: 0 };
        }}
      >
        {/* WebGL 3D Canvas */}
        <canvas
          ref={canvasRef}
          className={styles.webglCanvas}
          aria-hidden="true"
        />

        {/* Graceful non-WebGL architectural ring fallback */}
        {!webglReady && (
          <div className={styles.webglFallbackRings} aria-hidden="true" />
        )}

        {/* Top HUD inside viewport */}
        <div className={styles.webglHudTop}>
          <span className={styles.webglHudTag}>
            <span className={styles.webglLiveDot} aria-hidden="true" />
            CONSTELLATION &middot; 8 PROJECTS
          </span>

          <div className={styles.webglHudRight}>
            {activeCapability ? (
              <div className={styles.webglFilterPill}>
                <span>Filter: {activeCapability.title}</span>
                <button
                  type="button"
                  className={styles.webglFilterClear}
                  onClick={onClearCapability}
                >
                  Clear &times;
                </button>
              </div>
            ) : (
              <span className={styles.webglHudHint}>
                Drag to orbit &middot; Select any plane
              </span>
            )}
          </div>
        </div>

        {/* Center Interactive Octahedron Target */}
        <button
          type="button"
          className={styles.webglCenterBtn}
          onClick={handleCenterClick}
          aria-label="Record of Truth — Ask AI"
          data-pulse={pulseCount}
        >
          <span className={styles.webglCenterKicker}>Record of Truth</span>
          <span className={styles.webglCenterAction}>Ask AI &rarr;</span>
        </button>

        {/* 8 Orbiting Project Nodes (positioned via hard radial exclusion guard) */}
        <div
          className={styles.webglNodesLayer}
          role="group"
          aria-label="Orbiting projects"
        >
          {STUDIO_PROJECTS.map((project, index) => {
            const isSelected = selectedId === project.id;
            const isDimmed =
              Boolean(highlightedCapability) &&
              !project.capabilities.includes(
                highlightedCapability as StudioCapabilityId,
              );

            return (
              <button
                key={project.id}
                ref={(el) => {
                  nodeRefs.current[index] = el;
                }}
                type="button"
                className={`${styles.webglProjectNode} ${
                  isSelected ? styles.webglProjectNodeActive : ""
                } ${isDimmed ? styles.webglProjectNodeDimmed : ""}`}
                aria-pressed={isSelected}
                onMouseEnter={() => {
                  hoveredIdRef.current = project.id;
                }}
                onMouseLeave={() => {
                  if (hoveredIdRef.current === project.id) {
                    hoveredIdRef.current = null;
                  }
                }}
                onClick={() => {
                  setSelectedId((prev) =>
                    prev === project.id ? null : project.id,
                  );
                }}
              >
                <span className={styles.webglNodeIndex}>{project.index}</span>
                <span className={styles.webglNodeLabel}>
                  {project.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sleek Compact Blurb Bar Inside the WebGL Viewport */}
        {selectedProject && (
          <div
            className={styles.webglBlurbBar}
            role="region"
            aria-label={`Selected project: ${selectedProject.shortLabel}`}
          >
            <div className={styles.webglBlurbInfo}>
              <div className={styles.webglBlurbMeta}>
                <span className={styles.webglBlurbIndex}>
                  {selectedProject.index}
                </span>
                <span>{selectedProject.category}</span>
                <span>&middot;</span>
                <span>{selectedProject.year}</span>
              </div>
              <p className={styles.webglBlurbText}>
                <strong>{selectedProject.shortLabel}</strong> &mdash;{" "}
                {selectedProject.summary}
              </p>
            </div>

            <div className={styles.webglBlurbActions}>
              <button
                type="button"
                className={styles.webglBlurbPrimary}
                onClick={() => setModalProject(selectedProject)}
              >
                Open details
              </button>
              <button
                type="button"
                className={styles.webglBlurbSecondary}
                onClick={() =>
                  onAskRecordOfTruth(
                    selectedProject.guidePrompt,
                    `${selectedProject.index} · ${selectedProject.shortLabel}`,
                  )
                }
              >
                Ask AI
              </button>
              <button
                type="button"
                className={styles.webglBlurbClose}
                onClick={() => setSelectedId(null)}
                aria-label="Close project preview"
              >
                &times;
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Crisp Swiss Project Details Modal */}
      {modalProject && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setModalProject(null)}
        >
          <section
            className={styles.swissModal}
            role="dialog"
            aria-modal="true"
            aria-label={`${modalProject.shortLabel} details`}
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <p className={styles.modalKicker}>
                  <span>{modalProject.index}</span> &middot;{" "}
                  {modalProject.category} &middot; {modalProject.year}
                </p>
                <h3 className={styles.modalTitle}>{modalProject.title}</h3>
                <p className={styles.modalSub}>{modalProject.role}</p>
              </div>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setModalProject(null)}
              >
                Close
              </button>
            </header>

            <div className={styles.modalGrid}>
              <div className={styles.modalCell}>
                <span className={styles.modalLabel}>Before</span>
                <p className={styles.modalBody}>{modalProject.caseStudy.before}</p>
              </div>
              <div className={styles.modalCell}>
                <span className={styles.modalLabel}>After</span>
                <p className={styles.modalBody}>{modalProject.caseStudy.after}</p>
              </div>
            </div>

            <div className={styles.modalBand}>
              <span className={styles.modalLabel}>What I Owned</span>
              <ul className={styles.modalList}>
                {modalProject.caseStudy.owned.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className={styles.modalOutcome}>
              <span className={styles.modalLabel}>Outcome</span>
              <p className={styles.modalOutcomeText}>
                {modalProject.caseStudy.outcome}
              </p>
            </div>

            <footer className={styles.modalFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${modalProject.id}`}
                className={styles.primaryBtn}
              >
                Open full case study &rarr;
              </Link>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => {
                  const target = modalProject;
                  setModalProject(null);
                  onAskRecordOfTruth(
                    target.guidePrompt,
                    `${target.index} · ${target.shortLabel}`,
                  );
                }}
              >
                Ask AI about this
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
