"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import styles from "./botanical-craft.module.css";

export type BotanicalCapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export interface BotanicalProject {
  id: string;
  index: string;
  tier: "flagship" | "archive";
  year: string;
  category: string;
  title: string;
  shortLabel: string;
  role: string;
  summary: string;
  capabilities: BotanicalCapabilityId[];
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

interface BotanicalCraftWebGLProps {
  projects: BotanicalProject[];
  highlightedCapability: BotanicalCapabilityId | null;
  capabilityLabel: string | null;
  onClearCapability: () => void;
  onOpenProjectDetails: (project: BotanicalProject) => void;
  onAskProject: (project: BotanicalProject) => void;
  onWakeRecordOfTruth: () => void;
}

interface OrbitNodeSeed {
  id: string;
  baseAngle: number;
  radiusX: number;
  radiusY: number;
  elevation: number;
  phase: number;
  tendrilTone: "clay" | "sage";
}

interface RippleBurst {
  startTime: number;
  duration: number;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5)); // ~2.399963 rad (137.508 deg)
const SPORE_COUNT = 380;
const TENDRIL_SEGMENTS = 26;
const RIPPLE_POINTS = 64;

const POINT_VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute vec4 aColor;
  attribute float aSize;

  uniform mat4 uMatrix;
  uniform float uPixelRatio;

  varying vec4 vColor;

  void main() {
    vec4 pos = uMatrix * vec4(aPosition, 1.0);
    gl_Position = pos;
    float depthScale = clamp(1.75 / max(0.75, pos.w), 0.55, 2.1);
    gl_PointSize = aSize * uPixelRatio * depthScale;
    vColor = aColor;
  }
`;

const POINT_FRAGMENT_SHADER = `
  precision mediump float;
  varying vec4 vColor;

  void main() {
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);
    if (dist > 0.5) discard;
    float core = smoothstep(0.5, 0.06, dist);
    float halo = pow(1.0 - dist * 2.0, 2.2);
    float alpha = (core * 0.65 + halo * 0.55) * vColor.a;
    gl_FragColor = vec4(vColor.rgb, alpha);
  }
`;

const LINE_VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute vec4 aColor;

  uniform mat4 uMatrix;

  varying vec4 vColor;

  void main() {
    gl_Position = uMatrix * vec4(aPosition, 1.0);
    vColor = aColor;
  }
`;

const LINE_FRAGMENT_SHADER = `
  precision mediump float;
  varying vec4 vColor;

  void main() {
    gl_FragColor = vColor;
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
  vsSource: string,
  fsSource: string,
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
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

function buildPerspectiveCameraMatrix(
  aspect: number,
  rotX: number,
  rotY: number,
  cameraZ: number,
): Float32Array {
  const fov = (42 * Math.PI) / 180;
  const f = 1 / Math.tan(fov / 2);
  const near = 0.1;
  const far = 30.0;
  const nf = 1 / (near - far);

  // Projection matrix (column-major)
  const p00 = f / aspect;
  const p11 = f;
  const p22 = (far + near) * nf;
  const p23 = 2 * far * near * nf;

  // Rotation around Y then X, then translate by (0, 0, -cameraZ)
  const cy = Math.cos(rotY);
  const sy = Math.sin(rotY);
  const cx = Math.cos(rotX);
  const sx = Math.sin(rotX);

  // ModelView M = T(0,0,-cameraZ) * Rx(rotX) * Ry(rotY)
  const m00 = cy;
  const m01 = 0;
  const m02 = sy;

  const m10 = sx * sy;
  const m11 = cx;
  const m12 = -sx * cy;

  const m20 = -cx * sy;
  const m21 = sx;
  const m22 = cx * cy;

  const tz = -cameraZ;

  // Result = P * M (column-major)
  const out = new Float32Array(16);
  out[0] = p00 * m00;
  out[1] = p11 * m10;
  out[2] = p22 * m20;
  out[3] = -m20;

  out[4] = p00 * m01;
  out[5] = p11 * m11;
  out[6] = p22 * m21;
  out[7] = -m21;

  out[8] = p00 * m02;
  out[9] = p11 * m12;
  out[10] = p22 * m22;
  out[11] = -m22;

  out[12] = 0;
  out[13] = 0;
  out[14] = p22 * tz + p23;
  out[15] = -tz;

  return out;
}

function projectToScreen(
  x: number,
  y: number,
  z: number,
  matrix: Float32Array,
  width: number,
  height: number,
): { sx: number; sy: number; depth: number } {
  const cx =
    (matrix[0] ?? 0) * x +
    (matrix[4] ?? 0) * y +
    (matrix[8] ?? 0) * z +
    (matrix[12] ?? 0);
  const cy =
    (matrix[1] ?? 0) * x +
    (matrix[5] ?? 0) * y +
    (matrix[9] ?? 0) * z +
    (matrix[13] ?? 0);
  const cw =
    (matrix[3] ?? 0) * x +
    (matrix[7] ?? 0) * y +
    (matrix[11] ?? 0) * z +
    (matrix[15] ?? 0);
  const invW = cw !== 0 ? 1 / cw : 1;
  const ndcX = cx * invW;
  const ndcY = cy * invW;

  return {
    sx: (ndcX * 0.5 + 0.5) * width,
    sy: (0.5 - ndcY * 0.5) * height,
    depth: cw,
  };
}

export function BotanicalCraftWebGL({
  projects,
  highlightedCapability,
  capabilityLabel,
  onClearCapability,
  onOpenProjectDetails,
  onAskProject,
  onWakeRecordOfTruth,
}: BotanicalCraftWebGLProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const seedBtnRef = useRef<HTMLButtonElement | null>(null);
  const blurbRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [webglReady, setWebglReady] = useState(true);
  const [seedPulseCount, setSeedPulseCount] = useState(0);

  const selectedIdRef = useRef<string | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const capabilityRef = useRef<BotanicalCapabilityId | null>(null);
  const ripplesRef = useRef<RippleBurst[]>([]);
  const interactionRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    targetRotX: 0.24,
    targetRotY: 0,
    rotX: 0.24,
    rotY: 0,
    autoAngle: 0,
  });

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    hoveredIdRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    capabilityRef.current = highlightedCapability;
  }, [highlightedCapability]);

  const orbitSeeds = useMemo<OrbitNodeSeed[]>(() => {
    return projects.map((project, idx) => {
      const count = projects.length;
      const baseAngle = (idx / count) * Math.PI * 2 - Math.PI / 2 + 0.22;
      const isOuter = idx % 2 === 0;
      return {
        id: project.id,
        baseAngle,
        radiusX: isOuter ? 1.44 : 1.24,
        radiusY: isOuter ? 1.18 : 1.04,
        elevation: (idx % 2 === 0 ? 1 : -1) * 0.22 + Math.sin(idx * 1.7) * 0.08,
        phase: idx * 0.85,
        tendrilTone: idx % 2 === 0 ? "clay" : "sage",
      };
    });
  }, [projects]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedId) ?? null,
    [projects, selectedId],
  );

  const triggerSeedRipple = useCallback(() => {
    ripplesRef.current.push({
      startTime: performance.now() * 0.001,
      duration: 1.85,
    });
    if (ripplesRef.current.length > 5) {
      ripplesRef.current.shift();
    }
    setSeedPulseCount((c) => c + 1);
    onWakeRecordOfTruth();
  }, [onWakeRecordOfTruth]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("button") || target.closest("a")) return;
    interactionRef.current.dragging = true;
    interactionRef.current.lastX = event.clientX;
    interactionRef.current.lastY = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = interactionRef.current;
    if (!state.dragging) return;
    const dx = event.clientX - state.lastX;
    const dy = event.clientY - state.lastY;
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    state.targetRotY += dx * 0.0045;
    state.targetRotX = Math.max(-0.52, Math.min(0.68, state.targetRotX + dy * 0.004));
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactionRef.current.dragging) return;
    interactionRef.current.dragging = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  useEffect(() => {
    const stageEl = stageRef.current;
    const canvas = canvasRef.current;
    if (!stageEl || !canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });

    if (!gl) {
      setWebglReady(false);
    }

    let pointProgram: WebGLProgram | null = null;
    let lineProgram: WebGLProgram | null = null;
    let pointBuffer: WebGLBuffer | null = null;
    let lineBuffer: WebGLBuffer | null = null;

    if (gl) {
      pointProgram = createProgram(gl, POINT_VERTEX_SHADER, POINT_FRAGMENT_SHADER);
      lineProgram = createProgram(gl, LINE_VERTEX_SHADER, LINE_FRAGMENT_SHADER);
      pointBuffer = gl.createBuffer();
      lineBuffer = gl.createBuffer();
      if (!pointProgram || !lineProgram || !pointBuffer || !lineBuffer) {
        setWebglReady(false);
      } else {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      }
    }

    // Precompute golden-angle phyllotaxis spore cloud
    const sporeBase = new Float32Array(SPORE_COUNT * 6);
    for (let i = 0; i < SPORE_COUNT; i++) {
      const t = (i + 0.5) / SPORE_COUNT;
      const r = 0.22 + Math.sqrt(t) * 1.95;
      const theta = i * GOLDEN_ANGLE;
      const domeY = (0.5 - t) * 0.85 + Math.sin(r * 3.1) * 0.16;
      const isWarm = i % 5 === 0;
      const isDew = i % 11 === 0;
      sporeBase[i * 6 + 0] = r;
      sporeBase[i * 6 + 1] = theta;
      sporeBase[i * 6 + 2] = domeY;
      sporeBase[i * 6 + 3] = isWarm ? 1 : isDew ? 2 : 0; // palette bucket
      sporeBase[i * 6 + 4] = (i % 7) * 0.45; // phase
      sporeBase[i * 6 + 5] = 2.6 + (1 - t) * 4.2 + (isWarm ? 1.4 : 0); // size
    }

    // Buffers for dynamic per-frame geometry (dual-strand braided tendrils + 2 phyllotaxis guide arcs)
    const maxPoints = SPORE_COUNT + projects.length * 4 + RIPPLE_POINTS * 3 + 36;
    const pointData = new Float32Array(maxPoints * 8); // x,y,z, r,g,b,a, size
    const spiralSegments = 48;
    const lineVertexCount =
      projects.length * 2 * (TENDRIL_SEGMENTS + 1) + 2 * (spiralSegments + 1);
    const lineData = new Float32Array(lineVertexCount * 7); // x,y,z, r,g,b,a

    let width = stageEl.clientWidth || 800;
    let height = stageEl.clientHeight || 560;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!stageEl || !canvas) return;
      width = stageEl.clientWidth || 800;
      height = stageEl.clientHeight || 560;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stageEl);

    let rafId = 0;
    let lastTime = performance.now() * 0.001;

    const renderFrame = (nowMs: number) => {
      const now = nowMs * 0.001;
      const dt = Math.min(0.05, Math.max(0.001, now - lastTime));
      lastTime = now;

      const state = interactionRef.current;
      const isPaused =
        reducedMotion ||
        state.dragging ||
        Boolean(selectedIdRef.current) ||
        Boolean(hoveredIdRef.current);

      if (!isPaused) {
        state.autoAngle += dt * 0.14;
      }

      // Smooth spring damping
      state.rotX += (state.targetRotX - state.rotX) * Math.min(1, dt * 7);
      state.rotY += (state.targetRotY - state.rotY) * Math.min(1, dt * 7);

      const totalRotY = state.rotY + state.autoAngle;
      const aspect = Math.max(0.5, width / Math.max(1, height));
      const cameraZ = width < 640 ? 4.85 : 4.25;
      const matrix = buildPerspectiveCameraMatrix(
        aspect,
        state.rotX,
        totalRotY,
        cameraZ,
      );

      // Compute 3D anchors for the 8 project nodes
      const anchors3D: Array<{ x: number; y: number; z: number; seed: OrbitNodeSeed }> =
        orbitSeeds.map((seed, idx) => {
          const orbitSpeed = reducedMotion ? 0 : now * 0.08;
          const angle = seed.baseAngle + orbitSpeed;
          const breath = reducedMotion ? 0 : Math.sin(now * 0.9 + seed.phase) * 0.06;
          const x = Math.cos(angle) * (seed.radiusX + breath);
          const z = Math.sin(angle) * (seed.radiusY + breath);
          const y =
            seed.elevation +
            (reducedMotion ? 0 : Math.cos(now * 0.75 + idx * 0.9) * 0.08);
          return { x, y, z, seed };
        });

      // Project to 2D screen space & enforce HARD RADIAL EXCLUSION GUARD + ZERO BLURB COLLISION
      const cx = width * 0.5;
      const isCompact = width < 640;
      const centerSeedRadius = isCompact ? 48 : 66;
      const nodeHalfW = isCompact ? 48 : 64;
      const padX = nodeHalfW + (isCompact ? 10 : 16);
      const padTop = isCompact ? 34 : 46;
      const measuredBlurbH = blurbRef.current?.offsetHeight ?? 0;
      const padBottom =
        measuredBlurbH > 0
          ? measuredBlurbH + (isCompact ? 32 : 34)
          : isCompact
            ? 36
            : 44;

      const usableHeight = Math.max(220, height - padTop - padBottom);
      const cy = padTop + usableHeight * 0.5;
      const maxVerticalClear = Math.max(centerSeedRadius + 30, usableHeight * 0.42);
      const minGuardRadius = Math.min(
        maxVerticalClear,
        Math.max(
          centerSeedRadius + (isCompact ? 36 : 56),
          Math.min(width, usableHeight) * (isCompact ? 0.29 : 0.27),
        ),
      );

      // Keep the DOM center seed core aligned with the canopy focal center
      if (seedBtnRef.current) {
        seedBtnRef.current.style.top = `${cy.toFixed(1)}px`;
      }

      const enforceInvariants = (
        pt: { sx: number; sy: number; seed: OrbitNodeSeed },
      ) => {
        // 1. Clamp vertical bounds strictly above the moss-glass blurb bar
        pt.sy = Math.max(padTop, Math.min(height - padBottom, pt.sy));
        pt.sx = Math.max(padX, Math.min(width - padX, pt.sx));

        // 2. Hard screen-space radial exclusion guard around center seed
        const dx = pt.sx - cx;
        const dy = pt.sy - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < minGuardRadius) {
          const ux = dist > 0.001 ? dx / dist : Math.cos(pt.seed.baseAngle);
          const uy = dist > 0.001 ? dy / dist : Math.sin(pt.seed.baseAngle);
          let nextX = cx + ux * minGuardRadius;
          let nextY = cy + uy * minGuardRadius;

          // If pushing vertically would enter the blurb bar or top pad, slide outward along exclusion tangent
          if (nextY > height - padBottom || nextY < padTop) {
            nextY = Math.max(padTop, Math.min(height - padBottom, nextY));
            const remDy = nextY - cy;
            const minDx = Math.sqrt(
              Math.max(0, minGuardRadius * minGuardRadius - remDy * remDy),
            );
            const side = dx >= 0 ? 1 : -1;
            nextX = cx + side * Math.max(minDx + 4, Math.abs(dx));
          }

          pt.sx = Math.max(padX, Math.min(width - padX, nextX));
          pt.sy = Math.max(padTop, Math.min(height - padBottom, nextY));
        }
      };

      const projected = anchors3D.map((anchor) => {
        const p = projectToScreen(
          anchor.x,
          anchor.y,
          anchor.z,
          matrix,
          width,
          height,
        );
        // Shift projected y to align with dynamic focal center cy
        const pt = {
          sx: p.sx,
          sy: p.sy + (cy - height * 0.5),
          depth: p.depth,
          seed: anchor.seed,
        };
        enforceInvariants(pt);
        return pt;
      });

      // Pairwise non-overlap relaxation + re-enforce invariants
      const minPairX = isCompact ? 96 : 132;
      const minPairY = isCompact ? 34 : 44;
      for (let iter = 0; iter < 4; iter++) {
        for (let i = 0; i < projected.length; i++) {
          for (let j = i + 1; j < projected.length; j++) {
            const a = projected[i];
            const b = projected[j];
            if (!a || !b) continue;
            const dx = b.sx - a.sx;
            const dy = b.sy - a.sy;
            const ox = minPairX - Math.abs(dx);
            const oy = minPairY - Math.abs(dy);
            if (ox > 0 && oy > 0) {
              if (ox < oy) {
                const push = ox * 0.52 * (dx >= 0 ? 1 : -1);
                a.sx -= push;
                b.sx += push;
              } else {
                const push = oy * 0.52 * (dy >= 0 ? 1 : -1);
                a.sy -= push;
                b.sy += push;
              }
            }
          }
        }
        for (let i = 0; i < projected.length; i++) {
          const p = projected[i];
          if (!p) continue;
          enforceInvariants(p);
        }
      }

      // Apply DOM transforms to project pill buttons
      for (let i = 0; i < projected.length; i++) {
        const el = nodeRefs.current[i];
        const p = projected[i];
        if (!el || !p) continue;
        const depthNorm = Math.max(0, Math.min(1, (5.8 - p.depth) / 2.6));
        const scale = (isCompact ? 0.88 : 0.91) + depthNorm * 0.13;
        const zIndex = Math.round(10 + depthNorm * 20);
        el.style.transform = `translate3d(${p.sx.toFixed(1)}px, ${p.sy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.zIndex = String(zIndex);
      }

      // Draw WebGL 3D Phyllotaxis Spores + Curved Organic Tendrils + Pollen Ripples
      if (gl && pointProgram && lineProgram && pointBuffer && lineBuffer) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        const activeCap = capabilityRef.current;
        const activeSel = selectedIdRef.current;
        const activeHov = hoveredIdRef.current;

        // 1. Build Tendril Line Strips
        let lOff = 0;
        let pCount = 0;

        const pushPoint = (
          x: number,
          y: number,
          z: number,
          r: number,
          g: number,
          b: number,
          a: number,
          size: number,
        ) => {
          if (pCount >= maxPoints) return;
          const o = pCount * 8;
          pointData[o + 0] = x;
          pointData[o + 1] = y;
          pointData[o + 2] = z;
          pointData[o + 3] = r;
          pointData[o + 4] = g;
          pointData[o + 5] = b;
          pointData[o + 6] = a;
          pointData[o + 7] = size;
          pCount++;
        };

        for (let i = 0; i < anchors3D.length; i++) {
          const anchor = anchors3D[i];
          const proj = projects[i];
          if (!anchor || !proj) continue;
          const isSelected = activeSel === proj.id;
          const isHovered = activeHov === proj.id;
          const matchesCap =
            !activeCap || proj.capabilities.includes(activeCap);

          const baseAlpha = isSelected
            ? 0.92
            : isHovered
              ? 0.84
              : matchesCap
                ? 0.46
                : 0.14;

          // Organic curved control points for cubic Bezier tendril
          const sway = reducedMotion ? 0 : Math.sin(now * 1.1 + i * 1.3) * 0.16;
          const c1x = anchor.x * 0.34 - anchor.z * 0.22;
          const c1y = anchor.y * 0.25 + 0.26 + sway * 0.5;
          const c1z = anchor.z * 0.34 + anchor.x * 0.22;

          const c2x = anchor.x * 0.72 + anchor.z * 0.14;
          const c2y = anchor.y * 0.82 - 0.14 - sway * 0.4;
          const c2z = anchor.z * 0.72 - anchor.x * 0.14;

          const isClay = anchor.seed.tendrilTone === "clay" || isSelected;
          // Terracotta clay #D4886A = (0.831, 0.533, 0.416)
          // Pale sage #B5C9B2 = (0.710, 0.788, 0.698)
          const rEnd = isClay ? 0.831 : 0.71;
          const gEnd = isClay ? 0.533 : 0.788;
          const bEnd = isClay ? 0.416 : 0.698;

          // Primary sculpted tendril stem
          for (let s = 0; s <= TENDRIL_SEGMENTS; s++) {
            const t = s / TENDRIL_SEGMENTS;
            const omt = 1 - t;
            const omt2 = omt * omt;
            const t2 = t * t;
            const bx =
              3 * omt2 * t * c1x + 3 * omt * t2 * c2x + t2 * t * anchor.x;
            const by =
              3 * omt2 * t * c1y + 3 * omt * t2 * c2y + t2 * t * anchor.y;
            const bz =
              3 * omt2 * t * c1z + 3 * omt * t2 * c2z + t2 * t * anchor.z;

            // Blend from warm core dew-gold into terracotta or pale sage
            const rr = 0.88 * omt + rEnd * t;
            const gg = 0.84 * omt + gEnd * t;
            const bb = 0.68 * omt + bEnd * t;
            const aa =
              baseAlpha * (0.35 + 0.65 * Math.sin(t * Math.PI * 0.85 + 0.15));

            lineData[lOff + 0] = bx;
            lineData[lOff + 1] = by;
            lineData[lOff + 2] = bz;
            lineData[lOff + 3] = rr;
            lineData[lOff + 4] = gg;
            lineData[lOff + 5] = bb;
            lineData[lOff + 6] = aa;
            lOff += 7;
          }

          // Braided companion botanical filament for sculptural depth
          const compOffset = 0.045;
          for (let s = 0; s <= TENDRIL_SEGMENTS; s++) {
            const t = s / TENDRIL_SEGMENTS;
            const omt = 1 - t;
            const omt2 = omt * omt;
            const t2 = t * t;
            const envelope = Math.sin(t * Math.PI);
            const braid = Math.sin(t * Math.PI * 2.5 + i + (reducedMotion ? 0 : now * 0.9));
            const bx =
              3 * omt2 * t * c1x +
              3 * omt * t2 * c2x +
              t2 * t * anchor.x +
              braid * compOffset * envelope;
            const by =
              3 * omt2 * t * c1y +
              3 * omt * t2 * c2y +
              t2 * t * anchor.y +
              Math.cos(t * Math.PI * 2 + i) * compOffset * 0.8 * envelope;
            const bz =
              3 * omt2 * t * c1z +
              3 * omt * t2 * c2z +
              t2 * t * anchor.z -
              braid * compOffset * envelope;

            const rr = 0.78 * omt + rEnd * t;
            const gg = 0.84 * omt + gEnd * t;
            const bb = 0.72 * omt + bEnd * t;
            const aa = baseAlpha * 0.42 * envelope;

            lineData[lOff + 0] = bx;
            lineData[lOff + 1] = by;
            lineData[lOff + 2] = bz;
            lineData[lOff + 3] = rr;
            lineData[lOff + 4] = gg;
            lineData[lOff + 5] = bb;
            lineData[lOff + 6] = aa;
            lOff += 7;
          }

          // Traveling context-out and learnings-back pollen pulses along tendril
          if (matchesCap || isSelected || isHovered) {
            const pulseOut = (now * 0.28 + i * 0.17) % 1;
            const pulseIn = 1 - ((now * 0.22 + i * 0.29) % 1);
            const pulses = [
              { t: pulseOut, isWarm: true },
              { t: pulseIn, isWarm: false },
            ];
            for (const pulse of pulses) {
              const t = pulse.t;
              const omt = 1 - t;
              const omt2 = omt * omt;
              const t2 = t * t;
              const px =
                3 * omt2 * t * c1x + 3 * omt * t2 * c2x + t2 * t * anchor.x;
              const py =
                3 * omt2 * t * c1y + 3 * omt * t2 * c2y + t2 * t * anchor.y;
              const pz =
                3 * omt2 * t * c1z + 3 * omt * t2 * c2z + t2 * t * anchor.z;
              pushPoint(
                px,
                py,
                pz,
                pulse.isWarm ? 0.89 : 0.74,
                pulse.isWarm ? 0.61 : 0.85,
                pulse.isWarm ? 0.47 : 0.71,
                isSelected ? 0.95 : 0.72,
                isSelected ? 10.5 : 7.2,
              );
            }
          }

          // Glowing terminal bud at project anchor
          pushPoint(
            anchor.x,
            anchor.y,
            anchor.z,
            rEnd,
            gEnd,
            bEnd,
            isSelected ? 0.98 : matchesCap ? 0.78 : 0.22,
            isSelected ? 16 : 11,
          );
        }

        // 2. Golden-Angle Botanical Phyllotaxis Spore Cloud
        for (let i = 0; i < SPORE_COUNT; i++) {
          const r = sporeBase[i * 6 + 0] ?? 0;
          const theta =
            (sporeBase[i * 6 + 1] ?? 0) + (reducedMotion ? 0 : now * 0.045);
          const domeY = sporeBase[i * 6 + 2] ?? 0;
          const bucket = sporeBase[i * 6 + 3] ?? 0;
          const phase = sporeBase[i * 6 + 4] ?? 0;
          const baseSize = sporeBase[i * 6 + 5] ?? 3;

          const wave = reducedMotion ? 0 : Math.sin(now * 0.85 + phase) * 0.06;
          const x = Math.cos(theta) * (r + wave);
          const z = Math.sin(theta) * (r + wave);
          const y = domeY + (reducedMotion ? 0 : Math.cos(now * 0.6 + r * 2.2) * 0.05);

          let cr = 0.71;
          let cg = 0.788;
          let cb = 0.698; // pale sage
          if (bucket === 1) {
            cr = 0.831;
            cg = 0.533;
            cb = 0.416; // terracotta clay
          } else if (bucket === 2) {
            cr = 0.91;
            cg = 0.85;
            cb = 0.68; // warm pollen gold
          }

          const twinkle = reducedMotion
            ? 0.65
            : 0.42 + 0.45 * (0.5 + 0.5 * Math.sin(now * 1.4 + phase * 2.1));
          pushPoint(x, y, z, cr, cg, cb, twinkle * 0.72, baseSize);
        }

        // 3. Glowing Center Seed Core Halo Spores
        for (let i = 0; i < 28; i++) {
          const a = i * GOLDEN_ANGLE + (reducedMotion ? 0 : now * 0.35);
          const rad = 0.07 + Math.sqrt(i / 28) * 0.24;
          const x = Math.cos(a) * rad;
          const z = Math.sin(a) * rad;
          const y = Math.sin(a * 2 + now) * 0.08;
          pushPoint(x, y, z, 0.92, 0.84, 0.65, 0.85, 9.5 - rad * 12);
        }

        // 4. Organic Pollen-Light Ripple Bursts on Center Seed Click
        const activeRipples: RippleBurst[] = [];
        for (const ripple of ripplesRef.current) {
          const age = now - ripple.startTime;
          if (age < ripple.duration) {
            activeRipples.push(ripple);
            const progress = age / ripple.duration;
            const eased = 1 - Math.pow(1 - progress, 3);
            const radius = 0.16 + eased * 2.25;
            const alpha = (1 - progress) * 0.92;
            for (let k = 0; k < RIPPLE_POINTS; k++) {
              const ang = (k / RIPPLE_POINTS) * Math.PI * 2 + progress * 0.8;
              const rx = Math.cos(ang) * radius;
              const rz = Math.sin(ang) * radius;
              const ry = Math.sin(ang * 3 + progress * 6) * 0.08 * (1 - progress);
              const isWarm = k % 2 === 0;
              pushPoint(
                rx,
                ry,
                rz,
                isWarm ? 0.91 : 0.76,
                isWarm ? 0.68 : 0.87,
                isWarm ? 0.5 : 0.72,
                alpha,
                7.5 + (1 - progress) * 6.5,
              );
            }
          }
        }
        ripplesRef.current = activeRipples;

        // Append 2 delicate botanical phyllotaxis guide arcs
        for (let arm = 0; arm < 2; arm++) {
          const armPhase = arm * Math.PI + (reducedMotion ? 0 : now * 0.04);
          for (let s = 0; s <= spiralSegments; s++) {
            const t = s / spiralSegments;
            const rad = 0.34 + t * 1.62;
            const ang = armPhase + t * Math.PI * 2.15;
            const sx = Math.cos(ang) * rad;
            const sz = Math.sin(ang) * rad;
            const sy = (0.35 - t * 0.7) * 0.45 + Math.sin(t * Math.PI * 2) * 0.06;
            const arcAlpha = Math.sin(t * Math.PI) * 0.16;

            lineData[lOff + 0] = sx;
            lineData[lOff + 1] = sy;
            lineData[lOff + 2] = sz;
            lineData[lOff + 3] = arm === 0 ? 0.71 : 0.831;
            lineData[lOff + 4] = arm === 0 ? 0.788 : 0.533;
            lineData[lOff + 5] = arm === 0 ? 0.698 : 0.416;
            lineData[lOff + 6] = arcAlpha;
            lOff += 7;
          }
        }

        // Draw Dual-Strand Tendrils + Botanical Spiral Guide Arcs
        gl.useProgram(lineProgram);
        gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          lineData.subarray(0, lOff),
          gl.DYNAMIC_DRAW,
        );

        const lPosLoc = gl.getAttribLocation(lineProgram, "aPosition");
        const lColLoc = gl.getAttribLocation(lineProgram, "aColor");
        const lMatLoc = gl.getUniformLocation(lineProgram, "uMatrix");

        gl.uniformMatrix4fv(lMatLoc, false, matrix);
        gl.enableVertexAttribArray(lPosLoc);
        gl.vertexAttribPointer(lPosLoc, 3, gl.FLOAT, false, 7 * 4, 0);
        gl.enableVertexAttribArray(lColLoc);
        gl.vertexAttribPointer(lColLoc, 4, gl.FLOAT, false, 7 * 4, 3 * 4);

        const vertsPerTendril = TENDRIL_SEGMENTS + 1;
        const totalTendrilStrips = projects.length * 2;
        for (let i = 0; i < totalTendrilStrips; i++) {
          gl.drawArrays(gl.LINE_STRIP, i * vertsPerTendril, vertsPerTendril);
        }
        const spiralBase = totalTendrilStrips * vertsPerTendril;
        const vertsPerSpiral = spiralSegments + 1;
        gl.drawArrays(gl.LINE_STRIP, spiralBase, vertsPerSpiral);
        gl.drawArrays(gl.LINE_STRIP, spiralBase + vertsPerSpiral, vertsPerSpiral);

        // Draw Spores & Ripples
        gl.useProgram(pointProgram);
        gl.bindBuffer(gl.ARRAY_BUFFER, pointBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          pointData.subarray(0, pCount * 8),
          gl.DYNAMIC_DRAW,
        );

        const pPosLoc = gl.getAttribLocation(pointProgram, "aPosition");
        const pColLoc = gl.getAttribLocation(pointProgram, "aColor");
        const pSizeLoc = gl.getAttribLocation(pointProgram, "aSize");
        const pMatLoc = gl.getUniformLocation(pointProgram, "uMatrix");
        const pDprLoc = gl.getUniformLocation(pointProgram, "uPixelRatio");

        gl.uniformMatrix4fv(pMatLoc, false, matrix);
        gl.uniform1f(pDprLoc, dpr);
        gl.enableVertexAttribArray(pPosLoc);
        gl.vertexAttribPointer(pPosLoc, 3, gl.FLOAT, false, 8 * 4, 0);
        gl.enableVertexAttribArray(pColLoc);
        gl.vertexAttribPointer(pColLoc, 4, gl.FLOAT, false, 8 * 4, 3 * 4);
        gl.enableVertexAttribArray(pSizeLoc);
        gl.vertexAttribPointer(pSizeLoc, 1, gl.FLOAT, false, 8 * 4, 7 * 4);

        gl.drawArrays(gl.POINTS, 0, pCount);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      if (gl) {
        if (pointBuffer) gl.deleteBuffer(pointBuffer);
        if (lineBuffer) gl.deleteBuffer(lineBuffer);
        if (pointProgram) gl.deleteProgram(pointProgram);
        if (lineProgram) gl.deleteProgram(lineProgram);
      }
    };
  }, [orbitSeeds, projects]);

  return (
    <div className={styles.canopyFrame}>
      {/* Top Botanical Stage Header */}
      <div className={styles.canopyTopBar}>
        <div className={styles.canopyLegend}>
          <span className={styles.legendItem}>
            <span className={styles.legendDotClay} aria-hidden="true" />
            Context out
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendDotSage} aria-hidden="true" />
            Learnings back
          </span>
        </div>

        <div className={styles.canopyTopRight}>
          {capabilityLabel ? (
            <button
              type="button"
              className={styles.canopyFilterPill}
              onClick={onClearCapability}
            >
              <span>Filter: {capabilityLabel}</span>
              <span aria-hidden="true">&times;</span>
            </button>
          ) : (
            <span className={styles.canopyHint}>
              Drag to orbit &middot; Tap a node or the center seed
            </span>
          )}
        </div>
      </div>

      {/* Deep Forest-Moss WebGL Stage */}
      <div
        ref={stageRef}
        className={styles.canopyStage}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <canvas
          ref={canvasRef}
          className={styles.canopyCanvas}
          aria-hidden="true"
        />

        {!webglReady && (
          <div className={styles.canopyFallbackRings} aria-hidden="true" />
        )}

        {/* Center Glowing Record of Truth Seed Core */}
        <button
          ref={seedBtnRef}
          type="button"
          className={styles.seedCoreBtn}
          onClick={triggerSeedRipple}
          aria-label="Wake the Record of Truth AI guide"
          data-pulse={seedPulseCount}
        >
          <span className={styles.seedCoreAura} aria-hidden="true" />
          <span className={styles.seedCoreKicker}>SEED CORE</span>
          <span className={styles.seedCoreTitle}>Record of Truth</span>
          <span className={styles.seedCoreSub}>Tap to ask AI</span>
        </button>

        {/* 8 Orbiting Project Nodes (strictly outside radial exclusion guard) */}
        {projects.map((project, idx) => {
          const isSelected = selectedId === project.id;
          const isDimmed =
            Boolean(highlightedCapability) &&
            !project.capabilities.includes(highlightedCapability!);

          return (
            <button
              key={project.id}
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              type="button"
              className={`${styles.orbitNodeBtn} ${
                isSelected ? styles.orbitNodeSelected : ""
              } ${isDimmed ? styles.orbitNodeDimmed : ""}`}
              onClick={() =>
                setSelectedId((prev) =>
                  prev === project.id ? null : project.id,
                )
              }
              onMouseEnter={() => setHoveredId(project.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(project.id)}
              onBlur={() => setHoveredId(null)}
              aria-pressed={isSelected}
            >
              <span className={styles.orbitNodeIndex}>{project.index}</span>
              <span className={styles.orbitNodeLabel}>{project.shortLabel}</span>
            </button>
          );
        })}

        {/* Sleek Compact Moss-Glass Blurb Bar inside WebGL Viewport */}
        {selectedProject && (
          <div
            ref={blurbRef}
            className={styles.mossBlurbBar}
            role="region"
            aria-label={`${selectedProject.title} overview`}
          >
            <div className={styles.mossBlurbCopy}>
              <div className={styles.mossBlurbMeta}>
                <span>{selectedProject.index}</span>
                <span>&middot;</span>
                <span>{selectedProject.category}</span>
                <span>&middot;</span>
                <span>{selectedProject.year}</span>
              </div>
              <div className={styles.mossBlurbTitleRow}>
                <h3 className={styles.mossBlurbTitle}>
                  {selectedProject.title}
                </h3>
                <p className={styles.mossBlurbSummary}>
                  {selectedProject.summary}
                </p>
              </div>
            </div>

            <div className={styles.mossBlurbActions}>
              <button
                type="button"
                className={styles.mossPrimaryBtn}
                onClick={() => onOpenProjectDetails(selectedProject)}
              >
                Open details
              </button>
              <button
                type="button"
                className={styles.mossSecondaryBtn}
                onClick={() => onAskProject(selectedProject)}
              >
                Ask AI
              </button>
              <button
                type="button"
                className={styles.mossCloseBtn}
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
