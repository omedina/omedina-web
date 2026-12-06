"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./split-portrait.module.css";

export type SplitCapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export interface SplitProjectItem {
  id: string;
  index: string;
  tier: "flagship" | "archive";
  year: string;
  category: string;
  title: string;
  shortLabel: string;
  role: string;
  summary: string;
  capabilities: SplitCapabilityId[];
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

interface SplitPortraitWebGLProps {
  projects: SplitProjectItem[];
  highlightedCapability: SplitCapabilityId | null;
  capabilityLabel: string | null;
  onClearCapability: () => void;
  onOpenProjectDetails: (project: SplitProjectItem) => void;
  onAskAboutProject: (project: SplitProjectItem) => void;
  onWakeCenterAI: () => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface PulseWave {
  startTime: number;
  duration: number;
}

// ---------------------------------------------------------------------------
// Minimal 4x4 matrix math (column-major for WebGL)
// ---------------------------------------------------------------------------
function createMat4(): Float32Array {
  const out = new Float32Array(16);
  out[0] = 1;
  out[5] = 1;
  out[10] = 1;
  out[15] = 1;
  return out;
}

function matAt(m: Float32Array, idx: number): number {
  return m[idx] ?? 0;
}

function perspectiveMat4(
  fovRad: number,
  aspect: number,
  near: number,
  far: number,
): Float32Array {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function multiplyMat4(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        matAt(a, 0 * 4 + row) * matAt(b, col * 4 + 0) +
        matAt(a, 1 * 4 + row) * matAt(b, col * 4 + 1) +
        matAt(a, 2 * 4 + row) * matAt(b, col * 4 + 2) +
        matAt(a, 3 * 4 + row) * matAt(b, col * 4 + 3);
    }
  }
  return out;
}

function rotationYMat4(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const out = createMat4();
  out[0] = c;
  out[2] = -s;
  out[8] = s;
  out[10] = c;
  return out;
}

function rotationXMat4(rad: number): Float32Array {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const out = createMat4();
  out[5] = c;
  out[6] = s;
  out[9] = -s;
  out[10] = c;
  return out;
}

function translationMat4(x: number, y: number, z: number): Float32Array {
  const out = createMat4();
  out[12] = x;
  out[13] = y;
  out[14] = z;
  return out;
}

function projectPoint(
  pt: Vec3,
  mvp: Float32Array,
  width: number,
  height: number,
): { x: number; y: number; depth: number; visible: boolean } {
  const cx =
    matAt(mvp, 0) * pt.x +
    matAt(mvp, 4) * pt.y +
    matAt(mvp, 8) * pt.z +
    matAt(mvp, 12);
  const cy =
    matAt(mvp, 1) * pt.x +
    matAt(mvp, 5) * pt.y +
    matAt(mvp, 9) * pt.z +
    matAt(mvp, 13);
  const cz =
    matAt(mvp, 2) * pt.x +
    matAt(mvp, 6) * pt.y +
    matAt(mvp, 10) * pt.z +
    matAt(mvp, 14);
  const cw =
    matAt(mvp, 3) * pt.x +
    matAt(mvp, 7) * pt.y +
    matAt(mvp, 11) * pt.z +
    matAt(mvp, 15);

  if (cw <= 0.001) {
    return { x: width * 0.5, y: height * 0.5, depth: 0, visible: false };
  }

  const ndcX = cx / cw;
  const ndcY = cy / cw;
  const ndcZ = cz / cw;

  return {
    x: (ndcX * 0.5 + 0.5) * width,
    y: (1 - (ndcY * 0.5 + 0.5)) * height,
    depth: ndcZ,
    visible: true,
  };
}

// ---------------------------------------------------------------------------
// Geometry builders for the Sculpted Double-Helix Bronze & Cream Ribbons
// ---------------------------------------------------------------------------
function buildHelixRibbonGeometry(
  strandPhase: number,
  strandId: number,
  segments = 220,
): {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  strandIds: Float32Array;
  vertexCount: number;
} {
  const vertexCount = (segments + 1) * 2;
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const strandIds = new Float32Array(vertexCount);

  const turns = 2.65;
  const majorRadius = 1.66;
  const heightSpan = 2.48;
  const ribbonHalfWidth = 0.185;

  let pIdx = 0;
  let nIdx = 0;
  let uvIdx = 0;
  let sIdx = 0;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = t * Math.PI * 2 * turns + strandPhase;

    // Sculpted hourglass waist framing the central Record of Truth core
    const waist = 0.84 + 0.28 * Math.pow((t - 0.5) * 2, 2);
    const r = majorRadius * waist;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    const y = (t - 0.5) * heightSpan;

    // Tangent along helix
    const dt = 0.002;
    const t2 = Math.min(1, t + dt);
    const a2 = t2 * Math.PI * 2 * turns + strandPhase;
    const w2 = 0.84 + 0.28 * Math.pow((t2 - 0.5) * 2, 2);
    const r2 = majorRadius * w2;
    let tx = Math.cos(a2) * r2 - x;
    let ty = (t2 - 0.5) * heightSpan - y;
    let tz = Math.sin(a2) * r2 - z;
    const tLen = Math.hypot(tx, ty, tz) || 1;
    tx /= tLen;
    ty /= tLen;
    tz /= tLen;

    const rx = Math.cos(angle);
    const rz = Math.sin(angle);

    // Graceful sculptural twist catching directional gallery light
    const twist = angle * 0.62 + strandPhase * 0.5;
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);

    let bx = rx * sinT;
    let by = cosT;
    let bz = rz * sinT;
    const bLen = Math.hypot(bx, by, bz) || 1;
    bx /= bLen;
    by /= bLen;
    bz /= bLen;

    let nx = ty * bz - tz * by;
    let ny = tz * bx - tx * bz;
    let nz = tx * by - ty * bx;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen;
    ny /= nLen;
    nz /= nLen;

    const endTaper = Math.sin(t * Math.PI);
    const halfW = ribbonHalfWidth * (0.24 + 0.76 * Math.pow(endTaper, 0.52));

    // Left edge vertex
    positions[pIdx++] = x - bx * halfW;
    positions[pIdx++] = y - by * halfW;
    positions[pIdx++] = z - bz * halfW;
    normals[nIdx++] = nx;
    normals[nIdx++] = ny;
    normals[nIdx++] = nz;
    uvs[uvIdx++] = t;
    uvs[uvIdx++] = 0;
    strandIds[sIdx++] = strandId;

    // Right edge vertex
    positions[pIdx++] = x + bx * halfW;
    positions[pIdx++] = y + by * halfW;
    positions[pIdx++] = z + bz * halfW;
    normals[nIdx++] = nx;
    normals[nIdx++] = ny;
    normals[nIdx++] = nz;
    uvs[uvIdx++] = t;
    uvs[uvIdx++] = 1;
    strandIds[sIdx++] = strandId;
  }

  return { positions, normals, uvs, strandIds, vertexCount };
}

function buildCrossRungsGeometry(rungCount = 28): Float32Array {
  const turns = 2.65;
  const majorRadius = 1.66;
  const heightSpan = 2.48;
  const positions = new Float32Array(rungCount * 2 * 3);
  let idx = 0;

  for (let i = 0; i < rungCount; i++) {
    const t = (i + 0.5) / rungCount;
    const waist = 0.84 + 0.28 * Math.pow((t - 0.5) * 2, 2);
    const r = majorRadius * waist * 0.95;
    const y = (t - 0.5) * heightSpan;
    const a1 = t * Math.PI * 2 * turns;
    const a2 = a1 + Math.PI;

    positions[idx++] = Math.cos(a1) * r;
    positions[idx++] = y;
    positions[idx++] = Math.sin(a1) * r;

    positions[idx++] = Math.cos(a2) * r;
    positions[idx++] = y;
    positions[idx++] = Math.sin(a2) * r;
  }

  return positions;
}

function buildMeridianRingGeometry(radius = 1.18, segments = 88): Float32Array {
  const positions = new Float32Array(segments * 2 * 3);
  let idx = 0;
  for (let i = 0; i < segments; i++) {
    const a1 = (i / segments) * Math.PI * 2;
    const a2 = ((i + 1) / segments) * Math.PI * 2;
    positions[idx++] = Math.cos(a1) * radius;
    positions[idx++] = Math.sin(a1) * 0.16;
    positions[idx++] = Math.sin(a1) * radius;

    positions[idx++] = Math.cos(a2) * radius;
    positions[idx++] = Math.sin(a2) * 0.16;
    positions[idx++] = Math.sin(a2) * radius;
  }
  return positions;
}

function buildDustMotes(count = 140): {
  positions: Float32Array;
  seeds: Float32Array;
} {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);

  let s = 48271;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let i = 0; i < count; i++) {
    const radius = 1.15 + rand() * 2.3;
    const theta = rand() * Math.PI * 2;
    const y = (rand() - 0.5) * 3.1;
    positions[i * 3 + 0] = Math.cos(theta) * radius;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(theta) * radius;
    seeds[i] = rand();
  }

  return { positions, seeds };
}

function buildPulseRingGeometry(segments = 96): Float32Array {
  const verts = new Float32Array((segments + 1) * 2 * 3);
  let idx = 0;
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    verts[idx++] = c;
    verts[idx++] = 0;
    verts[idx++] = s;

    verts[idx++] = c;
    verts[idx++] = 1;
    verts[idx++] = s;
  }
  return verts;
}

// ---------------------------------------------------------------------------
// GLSL Shaders (Sculpted Brushed Bronze & Warm Linen Cream)
// ---------------------------------------------------------------------------
const RIBBON_VERT = `
  attribute vec3 aPosition;
  attribute vec3 aNormal;
  attribute vec2 aUv;
  attribute float aStrand;

  uniform mat4 uMvp;
  uniform mat4 uModelView;
  uniform float uTime;
  uniform float uPulseStrength;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;
  varying float vStrand;
  varying float vDistFromCenter;

  void main() {
    float breathe = sin(aUv.x * 12.56637 - uTime * 1.2 + aStrand * 3.14159) * 0.03;
    vec3 displaced = aPosition + aNormal * (breathe + uPulseStrength * 0.065);

    vec4 mvPos = uModelView * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(mat3(uModelView) * aNormal);
    vUv = aUv;
    vStrand = aStrand;
    vDistFromCenter = length(aPosition.xz);

    gl_Position = uMvp * vec4(displaced, 1.0);
  }
`;

const RIBBON_FRAG = `
  precision mediump float;

  uniform float uTime;
  uniform float uPulseProgress;
  uniform float uPulseActive;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;
  varying float vStrand;
  varying float vDistFromCenter;

  void main() {
    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vViewPos);

    // Three-point warm gallery studio lighting
    vec3 L1 = normalize(vec3(0.7, 0.82, 0.85));
    vec3 L2 = normalize(vec3(-0.78, -0.25, 0.6));
    vec3 L3 = normalize(vec3(0.0, -0.85, 0.45));

    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);
    float diff3 = max(dot(N, L3), 0.0);

    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);
    float spec1 = pow(max(dot(N, H1), 0.0), 42.0);
    float spec2 = pow(max(dot(N, H2), 0.0), 22.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.3);

    // Strand 0: Sculpted Burnished Bronze (#C49574 / #3B2418 / #F7DFC4)
    // Strand 1: Warm Linen Cream (#F6F3EE / #7B6B5C / #FFFDF9)
    vec3 bronzeBase = vec3(0.769, 0.584, 0.455);
    vec3 bronzeShadow = vec3(0.24, 0.15, 0.10);
    vec3 bronzeHighlight = vec3(0.98, 0.87, 0.74);

    vec3 creamBase = vec3(0.965, 0.953, 0.933);
    vec3 creamShadow = vec3(0.46, 0.39, 0.33);
    vec3 creamHighlight = vec3(1.0, 0.99, 0.96);

    vec3 baseCol = mix(bronzeBase, creamBase, vStrand);
    vec3 shadowCol = mix(bronzeShadow, creamShadow, vStrand);
    vec3 hiCol = mix(bronzeHighlight, creamHighlight, vStrand);

    // Sculpted chamfered ribbon edge bevel + subtle brushed metallic grain
    float crossDist = abs(vUv.y - 0.5) * 2.0;
    float edgeBevel = smoothstep(0.76, 0.98, crossDist);
    float brushed = 0.95 + 0.05 * sin(vUv.y * 95.0 + vUv.x * 16.0);

    // Traveling luminous energy pulse along each ribbon
    float wavePos = fract(uTime * 0.13 + vStrand * 0.5);
    float waveDist = abs(vUv.x - wavePos);
    waveDist = min(waveDist, 1.0 - waveDist);
    float shimmer = exp(-waveDist * 19.0) * 0.6;

    // Expanding center core pulse boost
    float pulseBoost = 0.0;
    if (uPulseActive > 0.5) {
      float ringRadius = uPulseProgress * 2.45;
      float band = exp(-pow((vDistFromCenter - ringRadius) * 4.2, 2.0));
      pulseBoost = band * (1.0 - uPulseProgress) * 0.92;
    }

    vec3 col = mix(shadowCol, baseCol, (0.24 + diff1 * 0.62 + diff2 * 0.24 + diff3 * 0.12) * brushed);
    col += hiCol * (spec1 * 0.78 + spec2 * 0.24 + fresnel * 0.42 + shimmer * 0.48 + edgeBevel * 0.24 + pulseBoost * 0.78);

    float tipFade = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
    float depthFog = clamp((length(vViewPos) - 3.3) / 5.4, 0.0, 0.52);
    vec3 fogCol = vec3(0.105, 0.088, 0.078);
    col = mix(col, fogCol, depthFog);

    float alpha = (0.82 + edgeBevel * 0.16 + shimmer * 0.06) * tipFade;
    gl_FragColor = vec4(col, alpha);
  }
`;

const LINE_VERT = `
  attribute vec3 aPosition;
  uniform mat4 uMvp;
  void main() {
    gl_Position = uMvp * vec4(aPosition, 1.0);
  }
`;

const LINE_FRAG = `
  precision mediump float;
  uniform float uAlpha;
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, uAlpha);
  }
`;

const DUST_VERT = `
  attribute vec3 aPosition;
  attribute float aSeed;
  uniform mat4 uMvp;
  uniform float uTime;
  uniform float uDpr;
  varying float vAlpha;

  void main() {
    vec3 p = aPosition;
    p.y += sin(uTime * (0.38 + aSeed * 0.46) + aSeed * 6.2831) * 0.12;
    p.x += cos(uTime * 0.28 + aSeed * 12.0) * 0.05;
    vec4 clip = uMvp * vec4(p, 1.0);
    gl_Position = clip;
    float size = (1.5 + aSeed * 2.3) * uDpr * (4.2 / max(clip.w, 1.0));
    gl_PointSize = clamp(size, 1.5, 6.8);
    vAlpha = 0.2 + 0.36 * (0.5 + 0.5 * sin(uTime * 1.3 + aSeed * 18.0));
  }
`;

const DUST_FRAG = `
  precision mediump float;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.05, d);
    vec3 col = mix(vec3(0.769, 0.584, 0.455), vec3(0.965, 0.953, 0.933), soft * 0.5);
    gl_FragColor = vec4(col, soft * vAlpha);
  }
`;

const PULSE_VERT = `
  attribute vec3 aPosition;
  uniform mat4 uMvp;
  uniform float uInnerRadius;
  uniform float uOuterRadius;
  varying float vEdge;

  void main() {
    float r = mix(uInnerRadius, uOuterRadius, aPosition.y);
    vec3 world = vec3(aPosition.x * r, 0.0, aPosition.z * r);
    vEdge = aPosition.y;
    gl_Position = uMvp * vec4(world, 1.0);
  }
`;

const PULSE_FRAG = `
  precision mediump float;
  uniform float uOpacity;
  varying float vEdge;
  void main() {
    float band = sin(vEdge * 3.14159);
    vec3 col = mix(vec3(0.769, 0.584, 0.455), vec3(0.965, 0.93, 0.86), band);
    gl_FragColor = vec4(col, band * uOpacity);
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
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export function SplitPortraitWebGL({
  projects,
  highlightedCapability,
  capabilityLabel,
  onClearCapability,
  onOpenProjectDetails,
  onAskAboutProject,
  onWakeCenterAI,
}: SplitPortraitWebGLProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coreBtnRef = useRef<HTMLButtonElement | null>(null);
  const blurbBarRef = useRef<HTMLDivElement | null>(null);
  const tetherLineRef = useRef<SVGLineElement | null>(null);
  const nodeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pulsesRef = useRef<PulseWave[]>([]);
  const selectedIdRef = useRef<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [centerPulsing, setCenterPulsing] = useState(false);
  const [webglReady, setWebglReady] = useState(true);

  const selectedProject =
    projects.find((item) => item.id === selectedId) ?? null;

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  const triggerCenterPulse = useCallback(() => {
    const nowSec = performance.now() / 1000;
    pulsesRef.current = [
      ...pulsesRef.current.slice(-3),
      { startTime: nowSec, duration: 1.55 },
      { startTime: nowSec + 0.22, duration: 1.55 },
    ];
    setCenterPulsing(true);
    window.setTimeout(() => setCenterPulsing(false), 900);
    onWakeCenterAI();
  }, [onWakeCenterAI]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const gl =
      canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      }) ??
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);

    let rafId = 0;
    let isDisposed = false;

    let targetTiltX = 0.25;
    let currentTiltX = 0.25;
    let targetYawOffset = 0;
    let currentYawOffset = 0;
    let spinAccum = 0.35;
    let isDragging = false;
    let lastDragX = 0;

    let ribbonProg: WebGLProgram | null = null;
    let lineProg: WebGLProgram | null = null;
    let dustProg: WebGLProgram | null = null;
    let pulseProg: WebGLProgram | null = null;

    let strandA: ReturnType<typeof buildHelixRibbonGeometry> | null = null;
    let strandB: ReturnType<typeof buildHelixRibbonGeometry> | null = null;
    let rungCountVerts = 0;
    let meridianCountVerts = 0;
    let dustCount = 0;
    let pulseVertCount = 0;

    const buffers: WebGLBuffer[] = [];
    const makeBuffer = (data: Float32Array): WebGLBuffer | null => {
      if (!gl) return null;
      const buf = gl.createBuffer();
      if (!buf) return null;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      buffers.push(buf);
      return buf;
    };

    let strandABufs: {
      pos: WebGLBuffer | null;
      norm: WebGLBuffer | null;
      uv: WebGLBuffer | null;
      strand: WebGLBuffer | null;
    } | null = null;
    let strandBBufs: {
      pos: WebGLBuffer | null;
      norm: WebGLBuffer | null;
      uv: WebGLBuffer | null;
      strand: WebGLBuffer | null;
    } | null = null;
    let rungBuf: WebGLBuffer | null = null;
    let meridianBuf: WebGLBuffer | null = null;
    let dustPosBuf: WebGLBuffer | null = null;
    let dustSeedBuf: WebGLBuffer | null = null;
    let pulseBuf: WebGLBuffer | null = null;

    if (gl) {
      ribbonProg = createProgram(gl, RIBBON_VERT, RIBBON_FRAG);
      lineProg = createProgram(gl, LINE_VERT, LINE_FRAG);
      dustProg = createProgram(gl, DUST_VERT, DUST_FRAG);
      pulseProg = createProgram(gl, PULSE_VERT, PULSE_FRAG);

      if (ribbonProg && lineProg && dustProg && pulseProg) {
        strandA = buildHelixRibbonGeometry(0, 0, 220);
        strandB = buildHelixRibbonGeometry(Math.PI, 1, 220);

        strandABufs = {
          pos: makeBuffer(strandA.positions),
          norm: makeBuffer(strandA.normals),
          uv: makeBuffer(strandA.uvs),
          strand: makeBuffer(strandA.strandIds),
        };
        strandBBufs = {
          pos: makeBuffer(strandB.positions),
          norm: makeBuffer(strandB.normals),
          uv: makeBuffer(strandB.uvs),
          strand: makeBuffer(strandB.strandIds),
        };

        const rungs = buildCrossRungsGeometry(28);
        rungCountVerts = rungs.length / 3;
        rungBuf = makeBuffer(rungs);

        const meridian = buildMeridianRingGeometry(1.18, 88);
        meridianCountVerts = meridian.length / 3;
        meridianBuf = makeBuffer(meridian);

        const dust = buildDustMotes(140);
        dustCount = dust.seeds.length;
        dustPosBuf = makeBuffer(dust.positions);
        dustSeedBuf = makeBuffer(dust.seeds);

        const pulseGeo = buildPulseRingGeometry(96);
        pulseVertCount = pulseGeo.length / 3;
        pulseBuf = makeBuffer(pulseGeo);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
      } else {
        setWebglReady(false);
      }
    } else {
      setWebglReady(false);
    }

    let stageWidth = stage.clientWidth || 720;
    let stageHeight = stage.clientHeight || 520;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      stageWidth = stage.clientWidth || 720;
      stageHeight = stage.clientHeight || 520;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(stageWidth * dpr);
      canvas.height = Math.round(stageHeight * dpr);
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);

    const onPointerMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      targetTiltX = 0.25 + ny * 0.22;
      if (isDragging) {
        const dx = event.clientX - lastDragX;
        lastDragX = event.clientX;
        targetYawOffset += dx * 0.008;
      } else {
        targetYawOffset += nx * 0.0008;
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if ((event.target as HTMLElement)?.closest("button, a")) return;
      isDragging = true;
      lastDragX = event.clientX;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    stage.addEventListener("pointermove", onPointerMove, { passive: true });
    stage.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);

    const projectAnchors = projects.map((_, idx) => {
      const count = projects.length;
      const baseAngle = (idx / count) * Math.PI * 2 + 0.34;
      const strand = idx % 2 === 0 ? 1 : -1;
      const elevation = ((idx % 4) - 1.5) * 0.42 * strand;
      const orbitRadius = idx < 3 ? 2.16 : 2.38;
      return { baseAngle, elevation, orbitRadius };
    });

    const startMs = performance.now();
    let prevMs = startMs;

    const renderFrame = (nowMs: number) => {
      if (isDisposed) return;

      const dtSec = Math.min(0.05, Math.max(0.001, (nowMs - prevMs) / 1000));
      prevMs = nowMs;
      const elapsedSec = (nowMs - startMs) / 1000;

      // Gently decelerate orbital spin while inspecting a selected project
      if (!reducedMotion) {
        const speed = selectedIdRef.current ? 0.05 : 0.16;
        spinAccum += dtSec * speed;
      }

      currentTiltX += (targetTiltX - currentTiltX) * 0.06;
      currentYawOffset += (targetYawOffset - currentYawOffset) * 0.08;

      const yaw = spinAccum + currentYawOffset;
      const aspect = Math.max(stageWidth, 1) / Math.max(stageHeight, 1);

      const cameraZ = stageWidth < 460 ? 6.8 : stageWidth < 600 ? 6.1 : 5.45;
      const proj = perspectiveMat4(0.68, aspect, 0.1, 30);
      const view = translationMat4(0, 0, -cameraZ);
      const rotX = rotationXMat4(currentTiltX);
      const rotY = rotationYMat4(yaw);
      const model = multiplyMat4(rotX, rotY);
      const modelView = multiplyMat4(view, model);
      const mvp = multiplyMat4(proj, modelView);

      const nowSec = nowMs / 1000;
      pulsesRef.current = pulsesRef.current.filter(
        (p) => nowSec - p.startTime < p.duration,
      );
      const activePulse = pulsesRef.current[pulsesRef.current.length - 1];
      const pulseProgress = activePulse
        ? Math.min(1, (nowSec - activePulse.startTime) / activePulse.duration)
        : 0;
      const pulseActive = activePulse ? 1 : 0;

      if (gl && ribbonProg && lineProg && dustProg && pulseProg) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        // 1. Cross-helix luminous bronze rungs + inner meridian ring
        gl.useProgram(lineProg);
        gl.uniformMatrix4fv(
          gl.getUniformLocation(lineProg, "uMvp"),
          false,
          mvp,
        );
        const linePosLoc = gl.getAttribLocation(lineProg, "aPosition");

        if (rungBuf) {
          gl.uniform3f(
            gl.getUniformLocation(lineProg, "uColor"),
            0.769,
            0.584,
            0.455,
          );
          gl.uniform1f(
            gl.getUniformLocation(lineProg, "uAlpha"),
            0.22 + pulseActive * (1 - pulseProgress) * 0.28,
          );
          gl.bindBuffer(gl.ARRAY_BUFFER, rungBuf);
          gl.enableVertexAttribArray(linePosLoc);
          gl.vertexAttribPointer(linePosLoc, 3, gl.FLOAT, false, 0, 0);
          gl.drawArrays(gl.LINES, 0, rungCountVerts);
        }

        if (meridianBuf) {
          gl.uniform3f(
            gl.getUniformLocation(lineProg, "uColor"),
            0.94,
            0.84,
            0.74,
          );
          gl.uniform1f(
            gl.getUniformLocation(lineProg, "uAlpha"),
            0.28 + pulseActive * (1 - pulseProgress) * 0.32,
          );
          gl.bindBuffer(gl.ARRAY_BUFFER, meridianBuf);
          gl.enableVertexAttribArray(linePosLoc);
          gl.vertexAttribPointer(linePosLoc, 3, gl.FLOAT, false, 0, 0);
          gl.drawArrays(gl.LINES, 0, meridianCountVerts);
        }

        // 2. Sculpted Double-Helix Ribbons (Bronze + Cream)
        const drawRibbon = (
          geo: ReturnType<typeof buildHelixRibbonGeometry> | null,
          bufs: typeof strandABufs,
        ) => {
          if (
            !geo ||
            !bufs ||
            !bufs.pos ||
            !bufs.norm ||
            !bufs.uv ||
            !bufs.strand
          ) {
            return;
          }
          gl.useProgram(ribbonProg!);
          gl.uniformMatrix4fv(
            gl.getUniformLocation(ribbonProg!, "uMvp"),
            false,
            mvp,
          );
          gl.uniformMatrix4fv(
            gl.getUniformLocation(ribbonProg!, "uModelView"),
            false,
            modelView,
          );
          gl.uniform1f(
            gl.getUniformLocation(ribbonProg!, "uTime"),
            reducedMotion ? 1.2 : elapsedSec,
          );
          gl.uniform1f(
            gl.getUniformLocation(ribbonProg!, "uPulseStrength"),
            pulseActive ? Math.sin(pulseProgress * Math.PI) : 0,
          );
          gl.uniform1f(
            gl.getUniformLocation(ribbonProg!, "uPulseProgress"),
            pulseProgress,
          );
          gl.uniform1f(
            gl.getUniformLocation(ribbonProg!, "uPulseActive"),
            pulseActive,
          );

          const posLoc = gl.getAttribLocation(ribbonProg!, "aPosition");
          const normLoc = gl.getAttribLocation(ribbonProg!, "aNormal");
          const uvLoc = gl.getAttribLocation(ribbonProg!, "aUv");
          const strandLoc = gl.getAttribLocation(ribbonProg!, "aStrand");

          gl.bindBuffer(gl.ARRAY_BUFFER, bufs.pos);
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, bufs.norm);
          gl.enableVertexAttribArray(normLoc);
          gl.vertexAttribPointer(normLoc, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, bufs.uv);
          gl.enableVertexAttribArray(uvLoc);
          gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, bufs.strand);
          gl.enableVertexAttribArray(strandLoc);
          gl.vertexAttribPointer(strandLoc, 1, gl.FLOAT, false, 0, 0);

          gl.drawArrays(gl.TRIANGLE_STRIP, 0, geo.vertexCount);
        };

        drawRibbon(strandA, strandABufs);
        drawRibbon(strandB, strandBBufs);

        // 3. Warm bronze dust motes
        if (dustPosBuf && dustSeedBuf) {
          gl.depthMask(false);
          gl.useProgram(dustProg);
          gl.uniformMatrix4fv(
            gl.getUniformLocation(dustProg, "uMvp"),
            false,
            mvp,
          );
          gl.uniform1f(
            gl.getUniformLocation(dustProg, "uTime"),
            reducedMotion ? 0 : elapsedSec,
          );
          gl.uniform1f(gl.getUniformLocation(dustProg, "uDpr"), dpr);

          const posLoc = gl.getAttribLocation(dustProg, "aPosition");
          const seedLoc = gl.getAttribLocation(dustProg, "aSeed");

          gl.bindBuffer(gl.ARRAY_BUFFER, dustPosBuf);
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, dustSeedBuf);
          gl.enableVertexAttribArray(seedLoc);
          gl.vertexAttribPointer(seedLoc, 1, gl.FLOAT, false, 0, 0);

          gl.drawArrays(gl.POINTS, 0, dustCount);
          gl.depthMask(true);
        }

        // 4. Expanding warm bronze pulse waves on center core click
        if (pulseBuf && pulsesRef.current.length > 0) {
          gl.depthMask(false);
          gl.useProgram(pulseProg);
          gl.uniformMatrix4fv(
            gl.getUniformLocation(pulseProg, "uMvp"),
            false,
            mvp,
          );
          const posLoc = gl.getAttribLocation(pulseProg, "aPosition");
          gl.bindBuffer(gl.ARRAY_BUFFER, pulseBuf);
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0);

          for (const wave of pulsesRef.current) {
            const p = Math.min(
              1,
              Math.max(0, (nowSec - wave.startTime) / wave.duration),
            );
            const eased = 1 - Math.pow(1 - p, 3);
            const innerR = 0.45 + eased * 2.25;
            const outerR = innerR + 0.16 + (1 - p) * 0.14;
            const opacity = (1 - p) * (1 - p) * 0.76;

            gl.uniform1f(
              gl.getUniformLocation(pulseProg, "uInnerRadius"),
              innerR,
            );
            gl.uniform1f(
              gl.getUniformLocation(pulseProg, "uOuterRadius"),
              outerR,
            );
            gl.uniform1f(
              gl.getUniformLocation(pulseProg, "uOpacity"),
              opacity,
            );
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, pulseVertCount);
          }
          gl.depthMask(true);
        }
      }

      // ---------------------------------------------------------------------
      // Project 8 Medallions + Live-Measured Center Exclusion & Blurb Guard
      // ---------------------------------------------------------------------
      const cx = stageWidth * 0.5;
      const cy = stageHeight * 0.5;

      // Measure actual DOM core radius and live bottom blurb bar height
      const measuredCoreRadius =
        (coreBtnRef.current?.offsetWidth ?? (stageWidth < 460 ? 96 : 128)) *
        0.5;
      const measuredBlurbHeight = blurbBarRef.current?.offsetHeight ?? 0;

      const safeTop = stageWidth < 460 ? 48 : 54;
      const safeBottomLimit =
        measuredBlurbHeight > 0
          ? stageHeight - measuredBlurbHeight - 28
          : stageHeight - (stageWidth < 460 ? 28 : 34);

      const projected = projectAnchors.map((anchor, idx) => {
        const el = nodeRefs.current[idx];
        const halfW = (el?.offsetWidth ?? (stageWidth < 460 ? 96 : 118)) * 0.5;
        const halfH = (el?.offsetHeight ?? 30) * 0.5;

        const pt: Vec3 = {
          x: Math.cos(anchor.baseAngle) * anchor.orbitRadius,
          y:
            anchor.elevation +
            (reducedMotion
              ? 0
              : Math.sin(elapsedSec * 0.65 + idx * 1.1) * 0.07),
          z: Math.sin(anchor.baseAngle) * anchor.orbitRadius,
        };
        const screen = projectPoint(pt, mvp, stageWidth, stageHeight);
        const depthFactor = Math.min(
          1,
          Math.max(0, 1 - (screen.depth + 1) * 0.5),
        );

        return {
          x: screen.x,
          y: screen.y,
          halfW,
          halfH,
          depthFactor,
          fallbackAngle: anchor.baseAngle + yaw,
        };
      });

      // Helper: hard elliptical exclusion around central core (guaranteed zero overlap at 375px+)
      const enforceCenterAndBounds = (p: (typeof projected)[number]) => {
        const exX = measuredCoreRadius + p.halfW + (stageWidth < 460 ? 8 : 14);
        const exY = measuredCoreRadius + p.halfH + (stageWidth < 460 ? 10 : 16);

        // Clamp within stage edges & strictly above the bottom blurb bar
        const minX = p.halfW + 10;
        const maxX = Math.max(minX, stageWidth - p.halfW - 10);
        const minY = safeTop + p.halfH;
        const maxY = Math.max(minY, safeBottomLimit - p.halfH);

        p.x = Math.min(maxX, Math.max(minX, p.x));
        p.y = Math.min(maxY, Math.max(minY, p.y));

        const dx = p.x - cx;
        const dy = p.y - cy;
        const normDist = Math.hypot(dx / exX, dy / exY);

        if (normDist < 1) {
          const ux =
            normDist > 0.001
              ? dx / exX / normDist
              : Math.cos(p.fallbackAngle);
          const uy =
            normDist > 0.001
              ? dy / exY / normDist
              : Math.sin(p.fallbackAngle);

          let candX = cx + ux * exX;
          let candY = cy + uy * exY;

          // If pushing downward would collide with the open blurb bar, deflect sideways/upward
          if (candY > maxY) {
            candY = maxY;
            const yRatio = Math.min(0.98, Math.abs(candY - cy) / exY);
            const neededX = exX * Math.sqrt(Math.max(0, 1 - yRatio * yRatio));
            const side = dx >= 0 ? 1 : -1;
            candX = cx + side * Math.max(neededX, Math.abs(dx));
            if (candX > maxX || candX < minX) {
              // If still cramped horizontally on 375px, route cleanly above center
              candY = Math.max(minY, cy - exY);
              candX = Math.min(maxX, Math.max(minX, cx + side * exX * 0.5));
            }
          }

          // Re-clamp horizontal bounds while preserving core clearance vertically if needed
          if (candX < minX || candX > maxX) {
            candX = Math.min(maxX, Math.max(minX, candX));
            const xRatio = Math.min(0.98, Math.abs(candX - cx) / exX);
            const neededY = exY * Math.sqrt(Math.max(0, 1 - xRatio * xRatio));
            const vSide = dy >= 0 && cy + neededY <= maxY ? 1 : -1;
            candY = Math.min(maxY, Math.max(minY, cy + vSide * neededY));
          }

          p.x = candX;
          p.y = candY;
        }
      };

      // Pass 1: Center & bounds guard
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        if (p) enforceCenterAndBounds(p);
      }

      // Pass 2: Pairwise non-overlap separation
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < projected.length; i++) {
          const pi = projected[i];
          if (!pi) continue;
          for (let j = i + 1; j < projected.length; j++) {
            const pj = projected[j];
            if (!pj) continue;
            const minXSep = (pi.halfW + pj.halfW) * 0.72;
            const minYSep = pi.halfH + pj.halfH + 8;
            const dx = pj.x - pi.x;
            const dy = pj.y - pi.y;
            if (Math.abs(dx) < minXSep && Math.abs(dy) < minYSep) {
              const overlapY = (minYSep - Math.abs(dy)) * 0.52;
              const dirY = dy >= 0 ? 1 : -1;
              pi.y -= dirY * overlapY;
              pj.y += dirY * overlapY;
            }
          }
        }
      }

      // Final pass: Hard center exclusion + blurb bar + viewport bounds + DOM apply
      let selectedScreen: { x: number; y: number } | null = null;
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        if (!p) continue;
        enforceCenterAndBounds(p);

        const el = nodeRefs.current[i];
        if (el) {
          const scale = 0.9 + p.depthFactor * 0.12;
          el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
          el.style.zIndex = String(10 + Math.round(p.depthFactor * 20));
        }

        if (projects[i]?.id === selectedIdRef.current) {
          selectedScreen = { x: p.x, y: p.y };
        }
      }

      // Update glowing bronze tether line from center core to selected medallion
      if (tetherLineRef.current) {
        if (selectedScreen) {
          tetherLineRef.current.setAttribute("x1", cx.toFixed(1));
          tetherLineRef.current.setAttribute("y1", cy.toFixed(1));
          tetherLineRef.current.setAttribute("x2", selectedScreen.x.toFixed(1));
          tetherLineRef.current.setAttribute("y2", selectedScreen.y.toFixed(1));
          tetherLineRef.current.style.opacity = "1";
        } else {
          tetherLineRef.current.style.opacity = "0";
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      if (gl) {
        for (const buf of buffers) gl.deleteBuffer(buf);
        if (ribbonProg) gl.deleteProgram(ribbonProg);
        if (lineProg) gl.deleteProgram(lineProg);
        if (dustProg) gl.deleteProgram(dustProg);
        if (pulseProg) gl.deleteProgram(pulseProg);
      }
    };
  }, [projects]);

  return (
    <div className={styles.webglWrapper}>
      <div
        ref={stageRef}
        className={styles.webglStage}
        aria-label="Interactive 3D bronze ribbon helix showing Oscar Medina's Record of Truth and eight connected projects"
      >
        <div className={styles.webglBackdropGlow} aria-hidden="true" />
        <canvas
          ref={canvasRef}
          className={styles.webglCanvas}
          aria-hidden="true"
        />

        {/* Luminous bronze tether connecting center core to selected medallion */}
        <svg className={styles.webglTetherSvg} aria-hidden="true">
          <line
            ref={tetherLineRef}
            className={styles.webglTetherLine}
            x1="0"
            y1="0"
            x2="0"
            y2="0"
          />
        </svg>

        {!webglReady && (
          <div className={styles.webglFallbackRings} aria-hidden="true" />
        )}

        <div className={styles.webglTopBar}>
          <span className={styles.webglLegend}>
            <span className={styles.webglLegendDot} aria-hidden="true" />
            Bronze Helix &middot; Drag to orbit
          </span>

          {highlightedCapability && capabilityLabel ? (
            <button
              type="button"
              className={styles.webglFilterPill}
              onClick={onClearCapability}
            >
              <span>Filter: {capabilityLabel}</span>
              <span aria-hidden="true">&times;</span>
            </button>
          ) : (
            <span className={styles.webglCountTag}>8 connected builds</span>
          )}
        </div>

        <button
          ref={coreBtnRef}
          type="button"
          className={`${styles.webglCoreBtn} ${centerPulsing ? styles.webglCoreBtnPulsing : ""}`}
          onClick={triggerCenterPulse}
          aria-label="Wake Record of Truth AI guide"
        >
          <span className={styles.webglCoreHalo} aria-hidden="true" />
          <span className={styles.webglCoreEyebrow}>Record of Truth</span>
          <span className={styles.webglCoreTitle}>Ask AI</span>
          <span className={styles.webglCoreHint}>Tap to pulse</span>
        </button>

        {projects.map((project, idx) => {
          const isSelected = selectedId === project.id;
          const isDimmed =
            highlightedCapability !== null &&
            !project.capabilities.includes(highlightedCapability);

          return (
            <button
              key={project.id}
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              type="button"
              className={[
                styles.medallion,
                project.tier === "flagship"
                  ? styles.medallionFlagship
                  : styles.medallionArchive,
                isSelected ? styles.medallionSelected : "",
                isDimmed ? styles.medallionDimmed : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() =>
                setSelectedId((prev) =>
                  prev === project.id ? null : project.id,
                )
              }
              aria-pressed={isSelected}
              aria-label={`Inspect project ${project.index}: ${project.title}`}
            >
              <span className={styles.medallionDot} aria-hidden="true" />
              <span className={styles.medallionIndex}>{project.index}</span>
              <span className={styles.medallionLabel}>
                {project.shortLabel}
              </span>
            </button>
          );
        })}

        {selectedProject && (
          <div
            ref={blurbBarRef}
            className={styles.blurbBar}
            role="region"
            aria-label={`Selected project: ${selectedProject.title}`}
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
              <p className={styles.blurbTitle}>{selectedProject.title}</p>
              <p className={styles.blurbSummary}>{selectedProject.summary}</p>
            </div>

            <div className={styles.blurbActions}>
              <button
                type="button"
                className={styles.blurbPrimaryBtn}
                onClick={() => onOpenProjectDetails(selectedProject)}
              >
                Open details
              </button>
              <button
                type="button"
                className={styles.blurbSecondaryBtn}
                onClick={() => onAskAboutProject(selectedProject)}
              >
                Ask AI
              </button>
              <button
                type="button"
                className={styles.blurbCloseBtn}
                onClick={() => setSelectedId(null)}
                aria-label="Close project preview"
              >
                &times;
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
