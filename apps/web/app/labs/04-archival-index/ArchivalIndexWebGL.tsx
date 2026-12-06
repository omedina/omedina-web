"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import styles from "./archival-index.module.css";

export type ArchivalCapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export interface ArchivalProjectNode {
  id: string;
  index: string;
  year: string;
  category: string;
  title: string;
  shortLabel: string;
  summary: string;
  capabilities: ArchivalCapabilityId[];
  guidePrompt: string;
}

interface ArchivalIndexWebGLProps {
  projects: ArchivalProjectNode[];
  highlightedCapability: ArchivalCapabilityId | null;
  highlightedCapabilityLabel: string | null;
  onClearCapability: () => void;
  onOpenProjectDetails: (projectId: string) => void;
  onAskRecordOfTruth: (prompt: string, contextLabel?: string) => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedNode {
  id: string;
  x: number;
  y: number;
  z: number;
  scale: number;
  depthOpacity: number;
}

const VERTEX_SHADER_SRC = `
  attribute vec3 a_position;
  attribute vec4 a_color;
  attribute float a_pointSize;
  uniform mat4 u_mvp;
  varying vec4 v_color;
  void main() {
    gl_Position = u_mvp * vec4(a_position, 1.0);
    gl_PointSize = a_pointSize;
    v_color = a_color;
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision mediump float;
  varying vec4 v_color;
  void main() {
    gl_FragColor = v_color;
  }
`;

const POINT_FRAGMENT_SHADER_SRC = `
  precision mediump float;
  varying vec4 v_color;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.05, d);
    float halo = pow(core, 1.6);
    gl_FragColor = vec4(v_color.rgb, halo * v_color.a);
  }
`;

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

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4] ?? 0;
    const b1 = b[col * 4 + 1] ?? 0;
    const b2 = b[col * 4 + 2] ?? 0;
    const b3 = b[col * 4 + 3] ?? 0;
    out[col * 4] =
      (a[0] ?? 0) * b0 +
      (a[4] ?? 0) * b1 +
      (a[8] ?? 0) * b2 +
      (a[12] ?? 0) * b3;
    out[col * 4 + 1] =
      (a[1] ?? 0) * b0 +
      (a[5] ?? 0) * b1 +
      (a[9] ?? 0) * b2 +
      (a[13] ?? 0) * b3;
    out[col * 4 + 2] =
      (a[2] ?? 0) * b0 +
      (a[6] ?? 0) * b1 +
      (a[10] ?? 0) * b2 +
      (a[14] ?? 0) * b3;
    out[col * 4 + 3] =
      (a[3] ?? 0) * b0 +
      (a[7] ?? 0) * b1 +
      (a[11] ?? 0) * b2 +
      (a[15] ?? 0) * b3;
  }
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

function rotatePoint(p: Vec3, rx: number, ry: number, rz = 0): Vec3 {
  let { x, y, z } = p;
  if (rz !== 0) {
    const cz = Math.cos(rz);
    const sz = Math.sin(rz);
    const nx = x * cz - y * sz;
    const ny = x * sz + y * cz;
    x = nx;
    y = ny;
  }
  if (rx !== 0) {
    const cx = Math.cos(rx);
    const sx = Math.sin(rx);
    const ny = y * cx - z * sx;
    const nz = y * sx + z * cx;
    y = ny;
    z = nz;
  }
  if (ry !== 0) {
    const cy = Math.cos(ry);
    const sy = Math.sin(ry);
    const nx = x * cy + z * sy;
    const nz = -x * sy + z * cy;
    x = nx;
    z = nz;
  }
  return { x, y, z };
}

function projectToScreen(
  p: Vec3,
  mvp: Float32Array,
  width: number,
  height: number,
): { x: number; y: number; ndcZ: number; w: number } {
  const cx =
    (mvp[0] ?? 0) * p.x +
    (mvp[4] ?? 0) * p.y +
    (mvp[8] ?? 0) * p.z +
    (mvp[12] ?? 0);
  const cy =
    (mvp[1] ?? 0) * p.x +
    (mvp[5] ?? 0) * p.y +
    (mvp[9] ?? 0) * p.z +
    (mvp[13] ?? 0);
  const cz =
    (mvp[2] ?? 0) * p.x +
    (mvp[6] ?? 0) * p.y +
    (mvp[10] ?? 0) * p.z +
    (mvp[14] ?? 0);
  const cw =
    (mvp[3] ?? 0) * p.x +
    (mvp[7] ?? 0) * p.y +
    (mvp[11] ?? 0) * p.z +
    (mvp[15] ?? 0);

  const invW = Math.abs(cw) > 1e-5 ? 1 / cw : 1;
  const ndcX = cx * invW;
  const ndcY = cy * invW;
  const ndcZ = cz * invW;

  return {
    x: (ndcX * 0.5 + 0.5) * width,
    y: (0.5 - ndcY * 0.5) * height,
    ndcZ,
    w: cw,
  };
}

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

function pushSegment(
  buf: number[],
  a: Vec3,
  b: Vec3,
  r: number,
  g: number,
  bl: number,
  alpha: number,
) {
  buf.push(a.x, a.y, a.z, r, g, bl, alpha, 1);
  buf.push(b.x, b.y, b.z, r, g, bl, alpha, 1);
}

function pushRing(
  buf: number[],
  radius: number,
  segments: number,
  rx: number,
  ry: number,
  rz: number,
  color: [number, number, number, number],
  center: Vec3 = { x: 0, y: 0, z: 0 },
) {
  const [r, g, b, a] = color;
  const pInit = rotatePoint({ x: radius, y: 0, z: 0 }, rx, ry, rz);
  let prev = {
    x: pInit.x + center.x,
    y: pInit.y + center.y,
    z: pInit.z + center.z,
  };
  for (let i = 1; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const pCurr = rotatePoint(
      { x: Math.cos(theta) * radius, y: Math.sin(theta) * radius, z: 0 },
      rx,
      ry,
      rz,
    );
    const curr = {
      x: pCurr.x + center.x,
      y: pCurr.y + center.y,
      z: pCurr.z + center.z,
    };
    pushSegment(buf, prev, curr, r, g, b, a);
    prev = curr;
  }
}

function pushCalibratedTicks(
  buf: number[],
  innerRadius: number,
  outerRadius: number,
  minorStepDeg: number,
  majorStepDeg: number,
  rx: number,
  ry: number,
  rz: number,
  minorColor: [number, number, number, number],
  majorColor: [number, number, number, number],
) {
  for (let deg = 0; deg < 360; deg += minorStepDeg) {
    const isCardinal = deg % 90 === 0;
    const isMajor = deg % majorStepDeg === 0;
    const theta = (deg * Math.PI) / 180;
    const r0 = isCardinal
      ? innerRadius - 0.085
      : isMajor
        ? innerRadius - 0.048
        : innerRadius;
    const r1 = isCardinal
      ? outerRadius + 0.065
      : isMajor
        ? outerRadius + 0.042
        : outerRadius;
    const p0 = rotatePoint(
      { x: Math.cos(theta) * r0, y: Math.sin(theta) * r0, z: 0 },
      rx,
      ry,
      rz,
    );
    const p1 = rotatePoint(
      { x: Math.cos(theta) * r1, y: Math.sin(theta) * r1, z: 0 },
      rx,
      ry,
      rz,
    );
    const col = isMajor ? majorColor : minorColor;
    pushSegment(buf, p0, p1, col[0], col[1], col[2], col[3]);
  }
}

function buildStarDust(count: number): Float32Array {
  const data = new Float32Array(count * 8);
  let seed = 4019;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const u = next() * 2 - 1;
    const theta = next() * Math.PI * 2;
    const radius = 1.7 + next() * 1.95;
    const sinPhi = Math.sqrt(Math.max(0, 1 - u * u));
    const x = radius * sinPhi * Math.cos(theta);
    const y = radius * u * 0.72;
    const z = radius * sinPhi * Math.sin(theta);
    const isIvory = next() > 0.56;
    const offset = i * 8;
    data[offset] = x;
    data[offset + 1] = y;
    data[offset + 2] = z;
    data[offset + 3] = isIvory ? 0.96 : 0.84;
    data[offset + 4] = isIvory ? 0.96 : 0.68;
    data[offset + 5] = isIvory ? 0.95 : 0.48;
    data[offset + 6] = 0.16 + next() * 0.34;
    data[offset + 7] = 1.6 + next() * 2.5;
  }
  return data;
}

const BRONZE: [number, number, number, number] = [0.785, 0.618, 0.435, 0.88];
const BRONZE_SOFT: [number, number, number, number] = [
  0.776, 0.608, 0.427, 0.34,
];
const BRONZE_GOLD: [number, number, number, number] = [
  0.94, 0.8, 0.58, 0.98,
];
const IVORY: [number, number, number, number] = [0.961, 0.961, 0.949, 0.86];
const IVORY_SOFT: [number, number, number, number] = [
  0.961, 0.961, 0.949, 0.28,
];

export function ArchivalIndexWebGL({
  projects,
  highlightedCapability,
  highlightedCapabilityLabel,
  onClearCapability,
  onOpenProjectDetails,
  onAskRecordOfTruth,
}: ArchivalIndexWebGLProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const blurbRef = useRef<HTMLDivElement | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [projectedNodes, setProjectedNodes] = useState<ProjectedNode[]>([]);
  const [coreScreenCenter, setCoreScreenCenter] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [pulseCount, setPulseCount] = useState(0);
  const [webglReady, setWebglReady] = useState(true);

  const selectedRef = useRef<string | null>(null);
  const hoveredRef = useRef<string | null>(null);
  const capabilityRef = useRef<ArchivalCapabilityId | null>(null);
  const pulseStartRef = useRef<number>(-10);
  const pointerTiltRef = useRef({ targetX: 0, targetY: 0, curX: 0, curY: 0 });
  const dragStateRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    offsetYaw: 0,
    offsetPitch: 0,
  });

  useEffect(() => {
    selectedRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    hoveredRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    capabilityRef.current = highlightedCapability;
  }, [highlightedCapability]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedId) ?? null,
    [projects, selectedId],
  );

  const orbitSpecs = useMemo(() => {
    return projects.map((project, idx) => {
      const baseAngle = (idx / projects.length) * Math.PI * 2 - Math.PI / 2;
      const elevation = idx % 2 === 0 ? 0.24 : -0.22;
      const radius = idx % 2 === 0 ? 2.08 : 1.94;
      return {
        id: project.id,
        baseAngle,
        elevation,
        radius,
        capabilities: project.capabilities,
      };
    });
  }, [projects]);

  const triggerCenterPulse = useCallback(() => {
    pulseStartRef.current = performance.now() / 1000;
    setPulseCount((c) => c + 1);
    onAskRecordOfTruth(
      "Give me a quick overview of Oscar’s Record of Truth and how his 8 cataloged works connect.",
      "PLATE I · Astrolabe Core",
    );
  }, [onAskRecordOfTruth]);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTiltRef.current.targetX = ny * 0.16;
      pointerTiltRef.current.targetY = nx * 0.22;

      if (dragStateRef.current.active) {
        const dx = event.clientX - dragStateRef.current.lastX;
        const dy = event.clientY - dragStateRef.current.lastY;
        dragStateRef.current.lastX = event.clientX;
        dragStateRef.current.lastY = event.clientY;
        dragStateRef.current.offsetYaw += dx * 0.0055;
        dragStateRef.current.offsetPitch = Math.max(
          -0.48,
          Math.min(0.48, dragStateRef.current.offsetPitch + dy * 0.0045),
        );
      }
    },
    [],
  );

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if ((event.target as HTMLElement).closest("button")) return;
      dragStateRef.current.active = true;
      dragStateRef.current.lastX = event.clientX;
      dragStateRef.current.lastY = event.clientY;
    },
    [],
  );

  const handlePointerUp = useCallback(() => {
    dragStateRef.current.active = false;
  }, []);

  const handlePointerLeave = useCallback(() => {
    dragStateRef.current.active = false;
    pointerTiltRef.current.targetX = 0;
    pointerTiltRef.current.targetY = 0;
  }, []);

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

    const starDust = buildStarDust(120);

    let lineProgram: WebGLProgram | null = null;
    let pointProgram: WebGLProgram | null = null;
    let lineBuffer: WebGLBuffer | null = null;
    let pointBuffer: WebGLBuffer | null = null;

    if (gl) {
      lineProgram = createProgram(gl, VERTEX_SHADER_SRC, FRAGMENT_SHADER_SRC);
      pointProgram = createProgram(
        gl,
        VERTEX_SHADER_SRC,
        POINT_FRAGMENT_SHADER_SRC,
      );
      lineBuffer = gl.createBuffer();
      pointBuffer = gl.createBuffer();

      if (!lineProgram || !pointProgram || !lineBuffer || !pointBuffer) {
        setWebglReady(false);
      } else {
        setWebglReady(true);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.disable(gl.DEPTH_TEST);
      }
    } else {
      setWebglReady(false);
    }

    let width = stage.clientWidth || 960;
    let height = stage.clientHeight || 560;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(300, Math.round(rect.width));
      height = Math.max(420, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    let rafId = 0;
    const startSec = performance.now() / 1000;

    const renderFrame = (nowMs: number) => {
      const nowSec = nowMs / 1000;
      const elapsed = prefersReducedMotion ? 0 : nowSec - startSec;

      const tilt = pointerTiltRef.current;
      tilt.curX += (tilt.targetX - tilt.curX) * 0.08;
      tilt.curY += (tilt.targetY - tilt.curY) * 0.08;

      const aspect = width / Math.max(1, height);
      const isNarrowMobile = width < 520;
      const isCompact = width < 768;
      const hasBlurb = selectedRef.current !== null;

      // Measure actual blurb bar height so NO node ever collides with it
      const blurbHeight =
        hasBlurb && blurbRef.current
          ? blurbRef.current.getBoundingClientRect().height + 26
          : 0;

      const padTop = isCompact ? 68 : 66;
      const padBottom = Math.max(46, blurbHeight + 24);
      const padX = isNarrowMobile ? 54 : isCompact ? 74 : 96;

      // Shift the 3D sphere slightly up when the bottom blurb bar is open
      const usableHeight = Math.max(200, height - padTop - padBottom);
      const targetCoreY = padTop + usableHeight * 0.5;
      const ndcShiftY = ((height * 0.5 - targetCoreY) / (height * 0.5)) * 1.15;

      const camDistance = isNarrowMobile
        ? 6.95
        : isCompact
          ? 6.45
          : aspect < 1.35
            ? 5.95
            : 5.5;

      const proj = mat4Perspective((40 * Math.PI) / 180, aspect, 0.1, 40);
      const view = mat4Translate(0, ndcShiftY, -camDistance);

      const globalPitch =
        0.24 + tilt.curX + dragStateRef.current.offsetPitch;
      const globalYaw =
        elapsed * 0.072 + tilt.curY + dragStateRef.current.offsetYaw;

      const model = mat4Multiply(
        mat4RotateX(globalPitch),
        mat4RotateY(globalYaw),
      );
      const mvp = mat4Multiply(proj, mat4Multiply(view, model));

      // Project true 3D origin (0,0,0) so the DOM center astrolabe button is 100% locked to the WebGL core
      const coreScr = projectToScreen({ x: 0, y: 0, z: 0 }, mvp, width, height);
      const cx = coreScr.x;
      const cy = coreScr.y;
      setCoreScreenCenter({ x: cx, y: cy });

      const orbitDrift = elapsed * 0.052;
      const activeCap = capabilityRef.current;
      const selId = selectedRef.current;
      const hovId = hoveredRef.current;

      const rawAnchors = orbitSpecs.map((spec) => {
        const angle = spec.baseAngle + orbitDrift;
        const x = Math.cos(angle) * spec.radius;
        const z = Math.sin(angle) * spec.radius * 0.56;
        const y =
          Math.sin(angle * 2 + spec.baseAngle) * 0.18 + spec.elevation * 1.15;
        return {
          ...spec,
          pos: { x, y, z },
          angle,
        };
      });

      // Hard screen-space radial exclusion guard sized cleanly for 375px mobile through desktop
      const centerCoreRadiusPx = isNarrowMobile ? 48 : isCompact ? 59 : 69;
      const nodeClearancePx = isNarrowMobile ? 44 : isCompact ? 56 : 68;
      const maxHorizontalRunway = Math.max(
        92,
        Math.min(cx - padX, width - padX - cx) - 4,
      );
      const minSafeRadius = Math.min(
        maxHorizontalRunway,
        Math.max(
          centerCoreRadiusPx + nodeClearancePx,
          Math.min(width, usableHeight) * (isNarrowMobile ? 0.27 : 0.29),
        ),
      );

      const enforceSafePosition = (
        px: number,
        py: number,
        fallbackAngle: number,
      ): { x: number; y: number } => {
        let dx = px - cx;
        let dy = py - cy;
        let dist = Math.hypot(dx, dy);

        if (dist < minSafeRadius) {
          if (dist < 1) {
            dx = Math.cos(fallbackAngle);
            dy = Math.sin(fallbackAngle);
            dist = 1;
          }
          const scale = minSafeRadius / dist;
          dx *= scale;
          dy *= scale;
        }

        let x = Math.max(padX, Math.min(width - padX, cx + dx));
        let y = Math.max(padTop, Math.min(height - padBottom, cy + dy));

        // Second-pass radial guard after edge clamping (pushes tangentially if near vertical bounds)
        const cdx = x - cx;
        const cdy = y - cy;
        const cdist = Math.hypot(cdx, cdy);
        if (cdist < minSafeRadius) {
          const signX = cdx >= 0 ? 1 : -1;
          const remainingX = Math.sqrt(
            Math.max(0, minSafeRadius * minSafeRadius - cdy * cdy),
          );
          const candidateX = cx + signX * remainingX;
          if (candidateX >= padX && candidateX <= width - padX) {
            x = candidateX;
          } else {
            const ang = cdist > 1 ? Math.atan2(cdy, cdx) : fallbackAngle;
            x = Math.max(
              padX,
              Math.min(width - padX, cx + Math.cos(ang) * minSafeRadius),
            );
            y = Math.max(
              padTop,
              Math.min(
                height - padBottom,
                cy + Math.sin(ang) * minSafeRadius,
              ),
            );
          }
        }

        return { x, y };
      };

      const projected: ProjectedNode[] = rawAnchors.map((anchor) => {
        const scr = projectToScreen(anchor.pos, mvp, width, height);
        const safe = enforceSafePosition(scr.x, scr.y, anchor.angle);
        const depthNorm = Math.max(0, Math.min(1, (anchor.pos.z + 1.4) / 2.8));
        return {
          id: anchor.id,
          x: safe.x,
          y: safe.y,
          z: anchor.pos.z,
          scale: (isNarrowMobile ? 0.88 : 0.93) + depthNorm * 0.13,
          depthOpacity: 0.74 + depthNorm * 0.26,
        };
      });

      // Anti-overlap relaxation while strictly preserving center exclusion and blurb clearance
      const minPairDx = isNarrowMobile ? 84 : isCompact ? 104 : 124;
      const minPairDy = isNarrowMobile ? 30 : 36;
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < projected.length; i++) {
          for (let j = i + 1; j < projected.length; j++) {
            const a = projected[i];
            const b = projected[j];
            if (!a || !b) continue;
            const ox = b.x - a.x;
            const oy = b.y - a.y;
            if (Math.abs(ox) < minPairDx && Math.abs(oy) < minPairDy) {
              const pushY = (minPairDy - Math.abs(oy)) * 0.54;
              const dirY = oy >= 0 ? 1 : -1;
              a.y = Math.max(
                padTop,
                Math.min(height - padBottom, a.y - dirY * pushY),
              );
              b.y = Math.max(
                padTop,
                Math.min(height - padBottom, b.y + dirY * pushY),
              );
            }
          }
        }
        for (let i = 0; i < projected.length; i++) {
          const node = projected[i];
          const anchor = rawAnchors[i];
          if (!node || !anchor) continue;
          const safe = enforceSafePosition(node.x, node.y, anchor.angle);
          node.x = safe.x;
          node.y = safe.y;
        }
      }

      setProjectedNodes(projected);

      if (gl && lineProgram && pointProgram && lineBuffer && pointBuffer) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        const lines: number[] = [];
        const dynamicPoints: number[] = [];

        // 1. Outer Engraved Brass Equatorial Ring (triple bezel + calibrated Vernier ticks)
        pushRing(lines, 1.58, 108, Math.PI / 2, 0, 0, BRONZE);
        pushRing(lines, 1.53, 108, Math.PI / 2, 0, 0, BRONZE_SOFT);
        pushRing(lines, 1.48, 108, Math.PI / 2, 0, 0, [0.94, 0.8, 0.58, 0.24]);
        pushCalibratedTicks(
          lines,
          1.47,
          1.58,
          5,
          15,
          Math.PI / 2,
          0,
          0,
          BRONZE_SOFT,
          BRONZE_GOLD,
        );

        // 2. Tilted Ecliptic Meridian Ring (23.4° obliquity, slow precession)
        const eclipticSpin = elapsed * 0.13;
        const obliquity = (23.4 * Math.PI) / 180;
        pushRing(
          lines,
          1.43,
          96,
          Math.PI / 2 + obliquity,
          eclipticSpin,
          0,
          IVORY,
        );
        pushRing(
          lines,
          1.38,
          96,
          Math.PI / 2 + obliquity,
          eclipticSpin,
          0,
          BRONZE_SOFT,
        );
        pushCalibratedTicks(
          lines,
          1.35,
          1.43,
          10,
          30,
          Math.PI / 2 + obliquity,
          eclipticSpin,
          0,
          IVORY_SOFT,
          BRONZE_GOLD,
        );

        // 3. Prime Meridian & Equinoctial Colure Rings with cardinal ticks
        pushRing(lines, 1.58, 92, 0, 0, 0, BRONZE);
        pushRing(lines, 1.58, 92, 0, Math.PI / 2, 0, BRONZE_SOFT);
        pushCalibratedTicks(
          lines,
          1.53,
          1.61,
          15,
          45,
          0,
          0,
          0,
          BRONZE_SOFT,
          IVORY,
        );

        // 4. Inner Rotating Brass Gimbal Rings (Astrolabe Core)
        const innerA = elapsed * 0.32;
        const innerB = -elapsed * 0.24;
        pushRing(lines, 0.74, 72, innerA, innerB, 0.3, BRONZE_GOLD);
        pushRing(
          lines,
          0.63,
          64,
          Math.PI / 2 + innerB,
          innerA * 0.8,
          0,
          IVORY,
        );
        pushRing(lines, 0.49, 52, innerB * 1.1, innerA, 0.6, BRONZE);

        // 5. Polar Spindle & Equatorial Azimuth Crosshairs
        pushSegment(
          lines,
          { x: 0, y: -1.8, z: 0 },
          { x: 0, y: 1.8, z: 0 },
          BRONZE_SOFT[0],
          BRONZE_SOFT[1],
          BRONZE_SOFT[2],
          0.44,
        );
        pushSegment(
          lines,
          { x: -1.7, y: 0, z: 0 },
          { x: -0.82, y: 0, z: 0 },
          BRONZE_SOFT[0],
          BRONZE_SOFT[1],
          BRONZE_SOFT[2],
          0.28,
        );
        pushSegment(
          lines,
          { x: 0.82, y: 0, z: 0 },
          { x: 1.7, y: 0, z: 0 },
          BRONZE_SOFT[0],
          BRONZE_SOFT[1],
          BRONZE_SOFT[2],
          0.28,
        );

        // 6. Outer Orbital Track Ring
        pushRing(lines, 2.02, 104, Math.PI / 2, 0, 0, [
          0.785,
          0.618,
          0.435,
          0.24,
        ]);

        // 7. Brass Conduit Arcs + Active Radial Sightline Glow
        for (const anchor of rawAnchors) {
          const isSelected = selId === anchor.id;
          const isHovered = hovId === anchor.id;
          const isActive = isSelected || isHovered;
          const isCapMatch =
            activeCap !== null && anchor.capabilities.includes(activeCap);
          const isDimmed = activeCap !== null && !isCapMatch && !isSelected;

          const col: [number, number, number, number] = isActive
            ? [0.97, 0.86, 0.66, 0.98]
            : isCapMatch
              ? [0.9, 0.74, 0.54, 0.82]
              : isDimmed
                ? [0.78, 0.61, 0.43, 0.08]
                : [0.78, 0.61, 0.43, 0.28];

          const steps = 12;
          const len = Math.hypot(anchor.pos.x, anchor.pos.y, anchor.pos.z) || 1;
          const startPos: Vec3 = {
            x: (anchor.pos.x / len) * 0.74,
            y: (anchor.pos.y / len) * 0.74,
            z: (anchor.pos.z / len) * 0.74,
          };

          let prevPt = startPos;
          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            const arcLift = Math.sin(t * Math.PI) * 0.22;
            const pt: Vec3 = {
              x: startPos.x + (anchor.pos.x - startPos.x) * t,
              y: startPos.y + (anchor.pos.y - startPos.y) * t + arcLift,
              z: startPos.z + (anchor.pos.z - startPos.z) * t,
            };
            pushSegment(lines, prevPt, pt, col[0], col[1], col[2], col[3]);
            prevPt = pt;
          }

          // Active project: direct glowing radial sightline + target brass reticle + traveling light pulse
          if (isActive) {
            pushSegment(
              lines,
              { x: 0, y: 0, z: 0 },
              anchor.pos,
              0.96,
              0.94,
              0.88,
              0.72,
            );
            pushRing(
              lines,
              0.16,
              28,
              Math.PI / 2,
              elapsed * 0.8,
              0,
              BRONZE_GOLD,
              anchor.pos,
            );

            // Animated ivory-gold light bead gliding from core to active project
            const beadT = (elapsed * 0.75) % 1;
            const beadLift = Math.sin(beadT * Math.PI) * 0.22;
            dynamicPoints.push(
              startPos.x + (anchor.pos.x - startPos.x) * beadT,
              startPos.y + (anchor.pos.y - startPos.y) * beadT + beadLift,
              startPos.z + (anchor.pos.z - startPos.z) * beadT,
              0.99,
              0.95,
              0.84,
              0.96,
              10.5,
            );
          }

          dynamicPoints.push(
            anchor.pos.x,
            anchor.pos.y,
            anchor.pos.z,
            isActive ? 0.99 : isCapMatch ? 0.94 : 0.84,
            isActive ? 0.92 : isCapMatch ? 0.79 : 0.67,
            isActive ? 0.76 : isCapMatch ? 0.58 : 0.48,
            isDimmed ? 0.24 : isActive ? 1.0 : 0.82,
            isActive ? 14.0 : isCapMatch ? 10.0 : 7.5,
          );
        }

        // 8. Expanding Bronze Meridian Pulse Wave on Center Click
        const pulseAge = nowSec - pulseStartRef.current;
        if (pulseAge >= 0 && pulseAge < 1.55) {
          const p = pulseAge / 1.55;
          const eased = 1 - Math.pow(1 - p, 3);
          const pulseRadius = 0.48 + eased * 1.98;
          const pulseAlpha = (1 - p) * 0.95;
          pushRing(lines, pulseRadius, 80, Math.PI / 2, 0, 0, [
            0.96,
            0.82,
            0.58,
            pulseAlpha,
          ]);
          pushRing(lines, pulseRadius * 0.92, 68, 0, elapsed * 0.55, 0, [
            0.96,
            0.96,
            0.95,
            pulseAlpha * 0.68,
          ]);
        }

        // Draw Lines
        const lineArray = new Float32Array(lines);
        gl.useProgram(lineProgram);
        gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, lineArray, gl.DYNAMIC_DRAW);

        const stride = 8 * 4;
        const posLoc = gl.getAttribLocation(lineProgram, "a_position");
        const colLoc = gl.getAttribLocation(lineProgram, "a_color");
        const sizeLoc = gl.getAttribLocation(lineProgram, "a_pointSize");
        const mvpLoc = gl.getUniformLocation(lineProgram, "u_mvp");

        gl.uniformMatrix4fv(mvpLoc, false, mvp);
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(colLoc);
        gl.vertexAttribPointer(colLoc, 4, gl.FLOAT, false, stride, 3 * 4);
        if (sizeLoc >= 0) {
          gl.enableVertexAttribArray(sizeLoc);
          gl.vertexAttribPointer(sizeLoc, 1, gl.FLOAT, false, stride, 7 * 4);
        }
        gl.drawArrays(gl.LINES, 0, lineArray.length / 8);

        // Center luminous brass core point
        dynamicPoints.push(0, 0, 0, 0.96, 0.82, 0.58, 0.9, 18.0);

        const combinedPoints = new Float32Array(
          starDust.length + dynamicPoints.length,
        );
        combinedPoints.set(starDust, 0);
        combinedPoints.set(dynamicPoints, starDust.length);

        gl.useProgram(pointProgram);
        gl.bindBuffer(gl.ARRAY_BUFFER, pointBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, combinedPoints, gl.DYNAMIC_DRAW);

        const pPosLoc = gl.getAttribLocation(pointProgram, "a_position");
        const pColLoc = gl.getAttribLocation(pointProgram, "a_color");
        const pSizeLoc = gl.getAttribLocation(pointProgram, "a_pointSize");
        const pMvpLoc = gl.getUniformLocation(pointProgram, "u_mvp");

        gl.uniformMatrix4fv(pMvpLoc, false, mvp);
        gl.enableVertexAttribArray(pPosLoc);
        gl.vertexAttribPointer(pPosLoc, 3, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(pColLoc);
        gl.vertexAttribPointer(pColLoc, 4, gl.FLOAT, false, stride, 3 * 4);
        gl.enableVertexAttribArray(pSizeLoc);
        gl.vertexAttribPointer(pSizeLoc, 1, gl.FLOAT, false, stride, 7 * 4);

        gl.drawArrays(gl.POINTS, 0, combinedPoints.length / 8);
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      if (gl) {
        if (lineBuffer) gl.deleteBuffer(lineBuffer);
        if (pointBuffer) gl.deleteBuffer(pointBuffer);
        if (lineProgram) gl.deleteProgram(lineProgram);
        if (pointProgram) gl.deleteProgram(pointProgram);
      }
    };
  }, [orbitSpecs]);

  return (
    <div
      ref={stageRef}
      className={styles.webglStage}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      role="region"
      aria-label="Interactive 3D brass armillary sphere showing Oscar Medina's Record of Truth and 8 cataloged works"
    >
      {/* Top archival instrument telemetry strip */}
      <div className={styles.webglTopBar}>
        <div className={styles.webglMetaLeft}>
          <span className={styles.webglBadge}>FIG. I &middot; ARMILLARY INDEX</span>
          <span className={styles.webglHint}>
            Drag to tilt &middot; Select 01&ndash;08 or tap core
          </span>
        </div>

        {highlightedCapability && highlightedCapabilityLabel && (
          <div className={styles.webglFilterPill}>
            <span>Filter: {highlightedCapabilityLabel}</span>
            <button
              type="button"
              className={styles.webglFilterClear}
              onClick={onClearCapability}
            >
              Clear &times;
            </button>
          </div>
        )}
      </div>

      {/* WebGL Canvas */}
      <canvas
        ref={canvasRef}
        className={styles.webglCanvas}
        aria-hidden="true"
      />

      {!webglReady && (
        <div className={styles.webglFallbackRings} aria-hidden="true" />
      )}

      {/* Center Brass Astrolabe Core Interactive Button (locked to projected 3D origin) */}
      <button
        type="button"
        className={styles.astrolabeCoreBtn}
        style={
          coreScreenCenter
            ? {
                left: `${coreScreenCenter.x}px`,
                top: `${coreScreenCenter.y}px`,
              }
            : undefined
        }
        onClick={triggerCenterPulse}
        aria-label="Ask Oscar's Record of Truth AI"
        data-pulse={pulseCount}
      >
        <span className={styles.astrolabeCoreRing} aria-hidden="true" />
        <span className={styles.astrolabeCoreKicker}>RECORD OF TRUTH</span>
        <span className={styles.astrolabeCoreAction}>Ask AI &rarr;</span>
      </button>

      {/* 8 Orbiting Catalog Project Nodes */}
      <div className={styles.orbitLayer}>
        {projects.map((project) => {
          const coords = projectedNodes.find((n) => n.id === project.id);
          if (!coords) return null;

          const isSelected = selectedId === project.id;
          const isMatched =
            highlightedCapability !== null &&
            project.capabilities.includes(highlightedCapability);
          const isDimmed =
            highlightedCapability !== null && !isMatched && !isSelected;

          return (
            <button
              key={project.id}
              type="button"
              className={[
                styles.orbitNode,
                isSelected ? styles.orbitNodeSelected : "",
                isMatched ? styles.orbitNodeMatched : "",
                isDimmed ? styles.orbitNodeDimmed : "",
              ]
                .filter(Boolean)
                .join(" ")}
              style={{
                left: `${coords.x}px`,
                top: `${coords.y}px`,
                opacity: isDimmed ? 0.32 : coords.depthOpacity,
                transform: `translate(-50%, -50%) scale(${isSelected ? 1.05 : coords.scale.toFixed(3)})`,
                zIndex: isSelected ? 24 : Math.round((coords.z + 3) * 4),
              }}
              aria-pressed={isSelected}
              onMouseEnter={() => setHoveredId(project.id)}
              onMouseLeave={() =>
                setHoveredId((prev) => (prev === project.id ? null : prev))
              }
              onFocus={() => setHoveredId(project.id)}
              onBlur={() =>
                setHoveredId((prev) => (prev === project.id ? null : prev))
              }
              onClick={() =>
                setSelectedId((prev) =>
                  prev === project.id ? null : project.id,
                )
              }
            >
              <span className={styles.orbitNodeIndex}>{project.index}</span>
              <span className={styles.orbitNodeLabel}>{project.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Sleek Compact Blurb Bar inside the WebGL Viewport */}
      {selectedProject && (
        <div
          ref={blurbRef}
          className={styles.webglBlurbBar}
          role="region"
          aria-label={`Selected work: ${selectedProject.title}`}
        >
          <div className={styles.webglBlurbMeta}>
            <span className={styles.webglBlurbIndex}>
              CAT. {selectedProject.index} &middot; {selectedProject.year}{" "}
              &middot; {selectedProject.category}
            </span>
            <h3 className={styles.webglBlurbTitle}>{selectedProject.title}</h3>
            <p className={styles.webglBlurbSummary}>
              {selectedProject.summary}
            </p>
          </div>

          <div className={styles.webglBlurbActions}>
            <button
              type="button"
              className={styles.webglBlurbPrimary}
              onClick={() => onOpenProjectDetails(selectedProject.id)}
            >
              Open details
            </button>
            <button
              type="button"
              className={styles.webglBlurbSecondary}
              onClick={() =>
                onAskRecordOfTruth(
                  selectedProject.guidePrompt,
                  `CAT. ${selectedProject.index} · ${selectedProject.shortLabel}`,
                )
              }
            >
              Ask AI
            </button>
            <button
              type="button"
              className={styles.webglBlurbDismiss}
              onClick={() => setSelectedId(null)}
              aria-label="Close project preview"
            >
              &times;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
