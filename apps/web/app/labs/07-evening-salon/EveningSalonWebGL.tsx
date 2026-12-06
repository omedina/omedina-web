"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./evening-salon.module.css";

export type SalonCapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export interface SalonProject {
  id: string;
  index: string;
  tier: "flagship" | "archive";
  year: string;
  category: string;
  title: string;
  shortLabel: string;
  role: string;
  summary: string;
  capabilities: SalonCapabilityId[];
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

interface EveningSalonWebGLProps {
  projects: SalonProject[];
  highlightedCapability: SalonCapabilityId | null;
  capabilityLabel: string | null;
  onClearCapability: () => void;
  onOpenProjectModal: (project: SalonProject) => void;
  onAskAI: (prompt: string, contextLabel?: string) => void;
}

interface OrbitSpec {
  rx: number;
  rz: number;
  inclination: number;
  tiltZ: number;
  phase: number;
  speed: number;
  size: number;
  isFlagship: boolean;
}

interface ProjectedBody {
  id: string;
  x: number;
  y: number;
  depth: number;
  scale: number;
  zIndex: number;
}

const ORBIT_SPECS: OrbitSpec[] = [
  { rx: 1.55, rz: 1.18, inclination: 0.24, tiltZ: 0.14, phase: 0.35, speed: 0.17, size: 1.15, isFlagship: true },
  { rx: 1.78, rz: 1.32, inclination: -0.22, tiltZ: -0.18, phase: 1.95, speed: 0.145, size: 1.15, isFlagship: true },
  { rx: 2.02, rz: 1.46, inclination: 0.19, tiltZ: -0.12, phase: 3.55, speed: 0.13, size: 1.15, isFlagship: true },
  { rx: 2.24, rz: 1.64, inclination: -0.27, tiltZ: 0.21, phase: 4.95, speed: 0.115, size: 0.95, isFlagship: false },
  { rx: 2.48, rz: 1.78, inclination: 0.28, tiltZ: -0.16, phase: 1.12, speed: 0.105, size: 0.95, isFlagship: false },
  { rx: 2.72, rz: 1.94, inclination: -0.18, tiltZ: 0.15, phase: 2.74, speed: 0.095, size: 0.95, isFlagship: false },
  { rx: 2.95, rz: 2.1, inclination: 0.22, tiltZ: 0.19, phase: 4.32, speed: 0.088, size: 0.95, isFlagship: false },
  { rx: 3.16, rz: 2.26, inclination: -0.24, tiltZ: -0.15, phase: 5.72, speed: 0.08, size: 0.95, isFlagship: false },
];

const LINE_VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute vec4 aColor;
  uniform mat4 uMvp;
  varying vec4 vColor;
  void main() {
    gl_Position = uMvp * vec4(aPosition, 1.0);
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

const POINT_VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute vec4 aColor;
  attribute float aSize;
  uniform mat4 uMvp;
  uniform float uDpr;
  varying vec4 vColor;
  void main() {
    vec4 pos = uMvp * vec4(aPosition, 1.0);
    gl_Position = pos;
    float perspective = 4.6 / max(pos.w, 0.5);
    gl_PointSize = clamp(aSize * uDpr * perspective, 1.5, 110.0);
    vColor = aColor;
  }
`;

const POINT_FRAGMENT_SHADER = `
  precision mediump float;
  varying vec4 vColor;
  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;
    float core = exp(-d * d * 6.4);
    float mid = exp(-d * d * 2.4) * 0.42;
    float rim = pow(max(0.0, 1.0 - d), 3.0) * 0.28;
    float alpha = clamp((core + mid + rim) * vColor.a, 0.0, 1.0);
    vec3 warmTint = mix(vColor.rgb, vec3(1.0, 0.94, 0.82), core * 0.35);
    gl_FragColor = vec4(warmTint, alpha);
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

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        (a[0 * 4 + r] ?? 0) * (b[c * 4 + 0] ?? 0) +
        (a[1 * 4 + r] ?? 0) * (b[c * 4 + 1] ?? 0) +
        (a[2 * 4 + r] ?? 0) * (b[c * 4 + 2] ?? 0) +
        (a[3 * 4 + r] ?? 0) * (b[c * 4 + 3] ?? 0);
    }
  }
  return out;
}

function mat4Perspective(
  fovRad: number,
  aspect: number,
  near: number,
  far: number,
): Float32Array {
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

function mat4Translate(x: number, y: number, z: number): Float32Array {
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

function mat4RotateX(rad: number): Float32Array {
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

function mat4RotateY(rad: number): Float32Array {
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

function computeOrbitPoint(
  spec: OrbitSpec,
  angle: number,
): [number, number, number] {
  const lx = Math.cos(angle) * spec.rx;
  const lz = Math.sin(angle) * spec.rz;

  // Tilt around X (inclination)
  const cosI = Math.cos(spec.inclination);
  const sinI = Math.sin(spec.inclination);
  const y1 = -lz * sinI;
  const z1 = lz * cosI;

  // Tilt around Z
  const cosZ = Math.cos(spec.tiltZ);
  const sinZ = Math.sin(spec.tiltZ);
  const x2 = lx * cosZ - y1 * sinZ;
  const y2 = lx * sinZ + y1 * cosZ;

  return [x2, y2, z1];
}

function projectToScreen(
  point: [number, number, number],
  mvp: Float32Array,
  width: number,
  height: number,
): { x: number; y: number; ndcZ: number; w: number } {
  const [x, y, z] = point;
  const cx =
    (mvp[0] ?? 0) * x + (mvp[4] ?? 0) * y + (mvp[8] ?? 0) * z + (mvp[12] ?? 0);
  const cy =
    (mvp[1] ?? 0) * x + (mvp[5] ?? 0) * y + (mvp[9] ?? 0) * z + (mvp[13] ?? 0);
  const cz =
    (mvp[2] ?? 0) * x +
    (mvp[6] ?? 0) * y +
    (mvp[10] ?? 0) * z +
    (mvp[14] ?? 0);
  const cw =
    (mvp[3] ?? 0) * x +
    (mvp[7] ?? 0) * y +
    (mvp[11] ?? 0) * z +
    (mvp[15] ?? 0);
  const invW = cw !== 0 ? 1 / cw : 1;
  const ndcX = cx * invW;
  const ndcY = cy * invW;
  const ndcZ = cz * invW;
  return {
    x: (ndcX * 0.5 + 0.5) * width,
    y: (1 - (ndcY * 0.5 + 0.5)) * height,
    ndcZ,
    w: cw,
  };
}

interface StarSeed {
  x: number;
  y: number;
  z: number;
  size: number;
  warmth: number;
  twinkleSpeed: number;
  twinklePhase: number;
}

function createStarfield(count: number): StarSeed[] {
  const stars: StarSeed[] = [];
  let seed = 42071;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const radius = 3.8 + rand() * 5.2;
    stars.push({
      x: radius * Math.sin(phi) * Math.cos(theta),
      y: radius * Math.cos(phi) * 0.65,
      z: radius * Math.sin(phi) * Math.sin(theta) - 1.2,
      size: 2.2 + rand() * 9.5,
      warmth: rand(),
      twinkleSpeed: 0.6 + rand() * 1.4,
      twinklePhase: rand() * Math.PI * 2,
    });
  }
  return stars;
}

export function EveningSalonWebGL({
  projects,
  highlightedCapability,
  capabilityLabel,
  onClearCapability,
  onOpenProjectModal,
  onAskAI,
}: EveningSalonWebGLProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const markerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [flarePulse, setFlarePulse] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const pointerRef = useRef({ targetX: 0, targetY: 0, curX: 0, curY: 0 });
  const flareStartRef = useRef<number>(-10);
  const selectedIdRef = useRef<string | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const highlightedCapRef = useRef<SalonCapabilityId | null>(null);
  const isPausedRef = useRef(false);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    hoveredIdRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    highlightedCapRef.current = highlightedCapability;
  }, [highlightedCapability]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const selectedProject =
    projects.find((project) => project.id === selectedId) ?? null;

  const triggerSunFlare = useCallback(() => {
    flareStartRef.current = performance.now() * 0.001;
    setFlarePulse((prev) => prev + 1);
    onAskAI(
      "Give me a quick tour of Oscar's Record of Truth and how his 8 projects connect.",
      "Record of Truth · Sun",
    );
  }, [onAskAI]);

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
      premultipliedAlpha: false,
    });

    const stars = createStarfield(145);

    let lineProgram: WebGLProgram | null = null;
    let pointProgram: WebGLProgram | null = null;
    let lineBuffer: WebGLBuffer | null = null;
    let pointBuffer: WebGLBuffer | null = null;

    if (gl) {
      lineProgram = createProgram(gl, LINE_VERTEX_SHADER, LINE_FRAGMENT_SHADER);
      pointProgram = createProgram(
        gl,
        POINT_VERTEX_SHADER,
        POINT_FRAGMENT_SHADER,
      );
      lineBuffer = gl.createBuffer();
      pointBuffer = gl.createBuffer();
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    }

    let width = stage.clientWidth || 800;
    let height = stage.clientHeight || 540;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!stage || !canvas) return;
      width = Math.max(300, stage.clientWidth);
      height = Math.max(420, stage.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);

    let rafId = 0;
    let simTime = 0;
    let lastTimestamp = performance.now() * 0.001;

    const renderFrame = (nowMs: number) => {
      const now = nowMs * 0.001;
      const dt = Math.min(0.05, Math.max(0, now - lastTimestamp));
      lastTimestamp = now;

      if (!prefersReducedMotion && !isPausedRef.current) {
        simTime += dt;
      }

      // Smooth pointer parallax
      const p = pointerRef.current;
      p.curX += (p.targetX - p.curX) * 0.06;
      p.curY += (p.targetY - p.curY) * 0.06;

      const aspect = width / height;
      const isCompact = width < 640;
      const cameraDist = isCompact ? 9.6 : width < 920 ? 8.3 : 7.35;

      const proj = mat4Perspective((42 * Math.PI) / 180, aspect, 0.1, 40);
      const trans = mat4Translate(0, 0.05, -cameraDist);
      const rotX = mat4RotateX(0.46 + p.curY * 0.16);
      const rotY = mat4RotateY(p.curX * 0.24 + simTime * 0.045);
      const view = mat4Multiply(trans, mat4Multiply(rotX, rotY));
      const mvp = mat4Multiply(proj, view);

      const flareAge = now - flareStartRef.current;
      const flareActive = flareAge >= 0 && flareAge < 2.2;
      const flareProgress = flareActive ? flareAge / 2.2 : 0;

      const fallbackSpec: OrbitSpec = {
        rx: 2.0,
        rz: 1.5,
        inclination: 0.2,
        tiltZ: 0.1,
        phase: 0,
        speed: 0.1,
        size: 1.0,
        isFlagship: false,
      };
      const getOrbitSpec = (idx: number): OrbitSpec =>
        ORBIT_SPECS[idx % ORBIT_SPECS.length] ?? fallbackSpec;

      // Compute 3D world positions of the 8 orbiting projects
      const worldPositions: Array<[number, number, number]> = projects.map(
        (_project, i) => {
          const spec = getOrbitSpec(i);
          const angle = spec.phase + simTime * spec.speed;
          return computeOrbitPoint(spec, angle);
        },
      );

      // Project to 2D screen space with pill-aware elliptical sun exclusion & blurb safe zone
      const blurbOpen = Boolean(selectedIdRef.current);
      const cx = width * 0.5;
      const cy = height * (isCompact ? (blurbOpen ? 0.365 : 0.46) : 0.48);
      const sunRadiusPx = isCompact ? 50 : 66;
      const pillHalfW = isCompact ? 54 : 68;
      const pillHalfH = isCompact ? 16 : 18;
      // Elliptical exclusion guarantees pill borders never touch the center sun even at 375px
      const excludeRx = Math.max(sunRadiusPx + pillHalfW + 14, width * 0.31);
      const excludeRy = Math.max(sunRadiusPx + pillHalfH + 18, height * 0.19);
      const padX = isCompact ? 62 : 84;
      const padTop = isCompact ? 64 : 60;
      const padBottom = blurbOpen
        ? isCompact
          ? 206
          : 136
        : isCompact
          ? 64
          : 62;

      const enforceGuards = (
        rawX: number,
        rawY: number,
        fallbackAngle: number,
      ): { x: number; y: number } => {
        let sx = Math.max(padX, Math.min(width - padX, rawX));
        let sy = Math.max(padTop, Math.min(height - padBottom, rawY));

        const nx = (sx - cx) / excludeRx;
        const ny = (sy - cy) / excludeRy;
        const eDist = Math.hypot(nx, ny);
        if (eDist < 1) {
          const angle =
            eDist > 0.001 ? Math.atan2(ny, nx) : fallbackAngle;
          sx = cx + Math.cos(angle) * excludeRx;
          sy = cy + Math.sin(angle) * excludeRy;
          sx = Math.max(padX, Math.min(width - padX, sx));
          sy = Math.max(padTop, Math.min(height - padBottom, sy));

          // If bottom/edge clamp pushed back inside exclusion ellipse, deflect cleanly above/beside sun
          const nx2 = (sx - cx) / excludeRx;
          const ny2 = (sy - cy) / excludeRy;
          if (Math.hypot(nx2, ny2) < 0.99) {
            const side = sx >= cx ? 1 : -1;
            const tryX = cx + side * excludeRx;
            if (tryX >= padX && tryX <= width - padX) {
              sx = tryX;
            } else {
              sy = Math.max(padTop, cy - excludeRy);
            }
          }
        }
        return { x: sx, y: sy };
      };

      const projected: ProjectedBody[] = projects.map((project, i) => {
        const pt: [number, number, number] = worldPositions[i] ?? [0, 0, 0];
        const spec = getOrbitSpec(i);
        const screen = projectToScreen(pt, mvp, width, height);

        const guarded = enforceGuards(screen.x, screen.y, spec.phase);
        const depthNorm = Math.max(0, Math.min(1, 1 - (screen.w - 4.0) / 7.5));
        const scale = isCompact
          ? 0.84 + depthNorm * 0.14
          : 0.88 + depthNorm * 0.2;
        const zIndex = Math.round(20 + depthNorm * 30);

        return {
          id: project.id,
          x: guarded.x,
          y: guarded.y,
          depth: depthNorm,
          scale,
          zIndex,
        };
      });

      // Gentle pairwise pill de-overlap (3 passes) while strictly preserving sun & blurb-bar guards
      const minSepX = isCompact ? 104 : 132;
      const minSepY = isCompact ? 34 : 38;
      for (let pass = 0; pass < 3; pass++) {
        for (let a = 0; a < projected.length; a++) {
          const bodyA = projected[a];
          if (!bodyA) continue;
          for (let b = a + 1; b < projected.length; b++) {
            const bodyB = projected[b];
            if (!bodyB) continue;
            const dx = bodyB.x - bodyA.x;
            const dy = bodyB.y - bodyA.y;
            const overlapX = minSepX - Math.abs(dx);
            const overlapY = minSepY - Math.abs(dy);
            if (overlapX > 0 && overlapY > 0) {
              if (overlapY <= overlapX) {
                const pushY = (dy >= 0 ? 1 : -1) * (overlapY * 0.52);
                bodyA.y -= pushY;
                bodyB.y += pushY;
              } else {
                const pushX = (dx >= 0 ? 1 : -1) * (overlapX * 0.52);
                bodyA.x -= pushX;
                bodyB.x += pushX;
              }
              const gA = enforceGuards(bodyA.x, bodyA.y, getOrbitSpec(a).phase);
              const gB = enforceGuards(bodyB.x, bodyB.y, getOrbitSpec(b).phase);
              bodyA.x = gA.x;
              bodyA.y = gA.y;
              bodyB.x = gB.x;
              bodyB.y = gB.y;
            }
          }
        }
      }

      // Update DOM marker transforms directly at 60fps without React re-renders
      for (const [i, body] of projected.entries()) {
        const el = markerRefs.current[i];
        if (!el) continue;
        const isSelected = selectedIdRef.current === body.id;
        const isHovered = hoveredIdRef.current === body.id;
        const boost = isSelected ? 1.07 : isHovered ? 1.04 : 1;
        el.style.transform = `translate3d(${body.x.toFixed(1)}px, ${body.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(body.scale * boost).toFixed(3)})`;
        el.style.zIndex = String(isSelected ? 70 : isHovered ? 65 : body.zIndex);
      }

      // Render WebGL scene
      if (gl && lineProgram && pointProgram && lineBuffer && pointBuffer) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        // 1. Build line vertices: depth-attenuated elliptical orbits + brass armillary rings + meridian ticks + dual-harmonic flare
        const lineData: number[] = [];
        const pushLineVertex = (
          x: number,
          y: number,
          z: number,
          r: number,
          g: number,
          b: number,
          a: number,
        ) => {
          lineData.push(x, y, z, r, g, b, a);
        };

        const segments = 76;
        const activeCap = highlightedCapRef.current;

        for (const [i, project] of projects.entries()) {
          const spec = getOrbitSpec(i);
          const isMatch =
            !activeCap || project.capabilities.includes(activeCap);
          const isFocus =
            selectedIdRef.current === project.id ||
            hoveredIdRef.current === project.id;

          const baseAlpha = isFocus
            ? 0.54
            : isMatch
              ? spec.isFlagship
                ? 0.27
                : 0.16
              : 0.05;

          // Rich antique brass (#D9B06C) for flagship/focus, warm candlelight parchment (#EFE6D7) for archive
          const cr = isFocus || spec.isFlagship ? 0.85 : 0.92;
          const cg = isFocus || spec.isFlagship ? 0.68 : 0.86;
          const cb = isFocus || spec.isFlagship ? 0.41 : 0.76;

          for (let s = 0; s < segments; s++) {
            const a0 = (s / segments) * Math.PI * 2;
            const a1 = ((s + 1) / segments) * Math.PI * 2;
            const p0 = computeOrbitPoint(spec, a0);
            const p1 = computeOrbitPoint(spec, a1);
            // Depth-attenuated atmospheric luminance (front arcs glow warmer, back arcs recede into walnut shadow)
            const depth0 = Math.max(0.32, Math.min(1.15, 0.74 + p0[2] * 0.18));
            const depth1 = Math.max(0.32, Math.min(1.15, 0.74 + p1[2] * 0.18));
            pushLineVertex(
              p0[0],
              p0[1],
              p0[2],
              cr,
              cg,
              cb,
              baseAlpha * depth0,
            );
            pushLineVertex(
              p1[0],
              p1[1],
              p1[2],
              cr,
              cg,
              cb,
              baseAlpha * depth1,
            );
          }

          // Subtle filament tether to sun for focused project
          if (isFocus) {
            const pt = worldPositions[i];
            if (pt) {
              pushLineVertex(0, 0, 0, 0.92, 0.74, 0.43, 0.58);
              pushLineVertex(pt[0], pt[1], pt[2], 0.95, 0.87, 0.7, 0.28);
            }
          }
        }

        // Delicate brass meridian degree ticks around outer ecliptic ring
        const outerTickRadius = 3.38;
        for (let t = 0; t < 48; t++) {
          const ang = (t / 48) * Math.PI * 2 + simTime * 0.015;
          const isCardinal = t % 6 === 0;
          const innerR = outerTickRadius - (isCardinal ? 0.14 : 0.06);
          const alpha = isCardinal ? 0.26 : 0.12;
          pushLineVertex(
            Math.cos(ang) * innerR,
            0,
            Math.sin(ang) * innerR,
            0.85,
            0.69,
            0.42,
            alpha,
          );
          pushLineVertex(
            Math.cos(ang) * outerTickRadius,
            0,
            Math.sin(ang) * outerTickRadius,
            0.85,
            0.69,
            0.42,
            alpha,
          );
        }

        // Two delicate astrolabe armillary rings around the central sun
        const armillaryRadii = [0.74, 0.94];
        for (const [rIdx, rad] of armillaryRadii.entries()) {
          const rot = simTime * (rIdx === 0 ? 0.2 : -0.15);
          const tilt = rIdx === 0 ? 0.68 : -0.52;
          const ringAlpha = 0.22 + (flareActive ? (1 - flareProgress) * 0.42 : 0);
          for (let s = 0; s < 48; s++) {
            const a0 = (s / 48) * Math.PI * 2 + rot;
            const a1 = ((s + 1) / 48) * Math.PI * 2 + rot;
            const x0 = Math.cos(a0) * rad;
            const z0 = Math.sin(a0) * rad;
            const y0 = z0 * Math.sin(tilt);
            const z0t = z0 * Math.cos(tilt);

            const x1 = Math.cos(a1) * rad;
            const z1 = Math.sin(a1) * rad;
            const y1 = z1 * Math.sin(tilt);
            const z1t = z1 * Math.cos(tilt);

            pushLineVertex(x0, y0, z0t, 0.87, 0.69, 0.41, ringAlpha);
            pushLineVertex(x1, y1, z1t, 0.87, 0.69, 0.41, ringAlpha);
          }
        }

        // Dual-harmonic golden solar flare ripple expanding outward when center sun is clicked
        if (flareActive) {
          const easeOut = 1 - Math.pow(1 - flareProgress, 3);
          const rippleRadius = 0.55 + easeOut * 3.85;
          const rippleAlpha = Math.max(0, (1 - flareProgress) * 0.78);
          const echoRadius = 0.42 + easeOut * 2.65;
          const echoAlpha = Math.max(0, (1 - flareProgress) * 0.42);
          for (let s = 0; s < 64; s++) {
            const a0 = (s / 64) * Math.PI * 2;
            const a1 = ((s + 1) / 64) * Math.PI * 2;
            pushLineVertex(
              Math.cos(a0) * rippleRadius,
              0,
              Math.sin(a0) * rippleRadius,
              0.94,
              0.76,
              0.44,
              rippleAlpha,
            );
            pushLineVertex(
              Math.cos(a1) * rippleRadius,
              0,
              Math.sin(a1) * rippleRadius,
              0.94,
              0.76,
              0.44,
              rippleAlpha,
            );
            pushLineVertex(
              Math.cos(a0) * echoRadius,
              0.08,
              Math.sin(a0) * echoRadius,
              0.96,
              0.88,
              0.7,
              echoAlpha,
            );
            pushLineVertex(
              Math.cos(a1) * echoRadius,
              0.08,
              Math.sin(a1) * echoRadius,
              0.96,
              0.88,
              0.7,
              echoAlpha,
            );
          }
        }

        // Draw lines
        gl.useProgram(lineProgram);
        gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array(lineData),
          gl.DYNAMIC_DRAW,
        );

        const lPos = gl.getAttribLocation(lineProgram, "aPosition");
        const lCol = gl.getAttribLocation(lineProgram, "aColor");
        const lMvp = gl.getUniformLocation(lineProgram, "uMvp");
        gl.uniformMatrix4fv(lMvp, false, mvp);
        gl.enableVertexAttribArray(lPos);
        gl.vertexAttribPointer(lPos, 3, gl.FLOAT, false, 28, 0);
        gl.enableVertexAttribArray(lCol);
        gl.vertexAttribPointer(lCol, 4, gl.FLOAT, false, 28, 12);
        gl.drawArrays(gl.LINES, 0, lineData.length / 7);

        // 2. Build point sprites: gilded starfield bokeh + radiant amber sun corona + 8 planet glints
        const pointData: number[] = [];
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
          pointData.push(x, y, z, r, g, b, a, size);
        };

        // Starfield bokeh (soft warm candlelight, never harsh)
        for (const st of stars) {
          const twinkle =
            0.52 + 0.48 * Math.sin(now * st.twinkleSpeed + st.twinklePhase);
          const r = 0.85 + st.warmth * 0.11;
          const g = 0.72 + st.warmth * 0.16;
          const b = 0.48 + st.warmth * 0.28;
          pushPoint(st.x, st.y, st.z, r, g, b, 0.1 + twinkle * 0.26, st.size);
        }

        // Radiant amber sun layers at (0, 0, 0)
        const sunPulse = 0.94 + 0.06 * Math.sin(now * 1.8);
        const flareBoost = flareActive ? (1 - flareProgress) * 42 : 0;
        pushPoint(0, 0, 0, 0.78, 0.51, 0.22, 0.22, 152 * sunPulse + flareBoost);
        pushPoint(
          0,
          0,
          0,
          0.91,
          0.69,
          0.36,
          0.42,
          86 * sunPulse + flareBoost * 0.5,
        );
        pushPoint(0, 0, 0, 0.98, 0.91, 0.76, 0.78, 38 * sunPulse);

        // 8 Project orbital planet glints
        for (const [i, project] of projects.entries()) {
          const pt = worldPositions[i];
          if (!pt) continue;
          const spec = getOrbitSpec(i);
          const isMatch =
            !activeCap || project.capabilities.includes(activeCap);
          const isFocus =
            selectedIdRef.current === project.id ||
            hoveredIdRef.current === project.id;

          const glowSize = isFocus ? 30 : isMatch ? 21 * spec.size : 11;
          const glowAlpha = isFocus ? 0.86 : isMatch ? 0.56 : 0.18;
          pushPoint(pt[0], pt[1], pt[2], 0.88, 0.69, 0.4, glowAlpha, glowSize);
          pushPoint(
            pt[0],
            pt[1],
            pt[2],
            0.97,
            0.93,
            0.84,
            isMatch ? 0.82 : 0.26,
            glowSize * 0.36,
          );
        }

        gl.useProgram(pointProgram);
        gl.bindBuffer(gl.ARRAY_BUFFER, pointBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array(pointData),
          gl.DYNAMIC_DRAW,
        );

        const pPos = gl.getAttribLocation(pointProgram, "aPosition");
        const pCol = gl.getAttribLocation(pointProgram, "aColor");
        const pSize = gl.getAttribLocation(pointProgram, "aSize");
        const pMvp = gl.getUniformLocation(pointProgram, "uMvp");
        const pDpr = gl.getUniformLocation(pointProgram, "uDpr");
        gl.uniformMatrix4fv(pMvp, false, mvp);
        gl.uniform1f(pDpr, dpr);
        gl.enableVertexAttribArray(pPos);
        gl.vertexAttribPointer(pPos, 3, gl.FLOAT, false, 32, 0);
        gl.enableVertexAttribArray(pCol);
        gl.vertexAttribPointer(pCol, 4, gl.FLOAT, false, 32, 12);
        gl.enableVertexAttribArray(pSize);
        gl.vertexAttribPointer(pSize, 1, gl.FLOAT, false, 32, 28);
        gl.drawArrays(gl.POINTS, 0, pointData.length / 8);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      if (gl) {
        if (lineBuffer) gl.deleteBuffer(lineBuffer);
        if (pointBuffer) gl.deleteBuffer(pointBuffer);
        if (lineProgram) gl.deleteProgram(lineProgram);
        if (pointProgram) gl.deleteProgram(pointProgram);
      }
    };
  }, [projects]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerRef.current.targetX = Math.max(-1, Math.min(1, nx));
    pointerRef.current.targetY = Math.max(-1, Math.min(1, ny));
  };

  const handlePointerLeave = () => {
    pointerRef.current.targetX = 0;
    pointerRef.current.targetY = 0;
  };

  return (
    <div
      ref={stageRef}
      className={styles.orreryStage}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Interactive 3D candlelit celestial orrery of Oscar Medina's Record of Truth and 8 orbiting projects"
    >
      <canvas ref={canvasRef} className={styles.orreryCanvas} aria-hidden="true" />

      {/* Subtle corner astronomical telemetry & controls */}
      <div className={styles.orreryTopBar}>
        <div className={styles.orreryTelemetry}>
          <span className={styles.orreryDot} aria-hidden="true" />
          <span>CELESTIAL ORRERY &middot; 8 ORBITING WORKS</span>
        </div>

        <div className={styles.orreryTopActions}>
          {highlightedCapability && capabilityLabel ? (
            <button
              type="button"
              className={styles.orreryFilterPill}
              onClick={onClearCapability}
            >
              <span>Filter: {capabilityLabel}</span>
              <span aria-hidden="true">&times;</span>
            </button>
          ) : null}

          <button
            type="button"
            className={styles.orreryPauseBtn}
            onClick={() => setIsPaused((prev) => !prev)}
            aria-pressed={isPaused}
          >
            {isPaused ? "Resume orbit" : "Pause orbit"}
          </button>
        </div>
      </div>

      {/* Central Radiant Amber Record of Truth Sun */}
      <button
        key={`sun-${flarePulse}`}
        type="button"
        className={`${styles.sunButton} ${flarePulse > 0 ? styles.sunButtonFlaring : ""}`}
        onClick={triggerSunFlare}
        aria-label="Record of Truth — Click to send a solar flare and open Oscar's AI guide"
      >
        <span className={styles.sunHalo} aria-hidden="true" />
        <span className={styles.sunRing} aria-hidden="true" />
        <span className={styles.sunKicker}>CENTER</span>
        <span className={styles.sunTitle}>Record of Truth</span>
        <span className={styles.sunHint}>Tap to ask AI</span>
      </button>

      {/* 8 Orbiting Project Markers (screen-space radially guarded outside center sun) */}
      <div className={styles.orreryMarkersLayer}>
        {projects.map((project, index) => {
          const isSelected = selectedId === project.id;
          const isMatch =
            !highlightedCapability ||
            project.capabilities.includes(highlightedCapability);

          return (
            <button
              key={project.id}
              ref={(el) => {
                markerRefs.current[index] = el;
              }}
              type="button"
              className={`${styles.orbitMarker} ${
                project.tier === "flagship" ? styles.orbitMarkerFlagship : ""
              } ${isSelected ? styles.orbitMarkerSelected : ""} ${
                !isMatch ? styles.orbitMarkerDimmed : ""
              }`}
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
              aria-label={`${project.shortLabel} (${project.index}) — ${project.title}`}
            >
              <span className={styles.orbitMarkerDot} aria-hidden="true" />
              <span className={styles.orbitMarkerIndex}>{project.index}</span>
              <span className={styles.orbitMarkerLabel}>
                {project.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sleek Compact Candlelit-Glass Blurb Bar inside viewport */}
      {selectedProject ? (
        <div
          className={styles.blurbBar}
          role="region"
          aria-label={`Selected project: ${selectedProject.title}`}
        >
          <div className={styles.blurbMeta}>
            <span className={styles.blurbBadge}>
              {selectedProject.index} &middot; {selectedProject.category}{" "}
              &middot; {selectedProject.year}
            </span>
            <h3 className={styles.blurbTitle}>{selectedProject.title}</h3>
            <p className={styles.blurbSummary}>{selectedProject.summary}</p>
          </div>

          <div className={styles.blurbActions}>
            <button
              type="button"
              className={styles.blurbPrimaryBtn}
              onClick={() => onOpenProjectModal(selectedProject)}
            >
              Open details
            </button>
            <button
              type="button"
              className={styles.blurbSecondaryBtn}
              onClick={() =>
                onAskAI(
                  selectedProject.guidePrompt,
                  `${selectedProject.index} · ${selectedProject.shortLabel}`,
                )
              }
            >
              Ask AI
            </button>
            <button
              type="button"
              className={styles.blurbCloseBtn}
              onClick={() => setSelectedId(null)}
              aria-label="Close project blurb"
            >
              &times;
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.orreryFooterHint}>
          Select any orbiting work to inspect &middot; Tap the amber sun to
          consult the Record of Truth
        </div>
      )}
    </div>
  );
}
