"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import styles from "./studio-notebook.module.css";

export type NotebookCapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export interface NotebookProject {
  slug: string;
  index: string;
  year: string;
  category: string;
  shortLabel: string;
  title: string;
  role: string;
  summary: string;
  capabilities: NotebookCapabilityId[];
  contextIn: string;
  learningsBack: string;
  before: string;
  after: string;
  owned: string[];
  outcome: string;
  aiPrompt: string;
  aiReply: string;
}

interface StudioNotebookWebGLProps {
  projects: NotebookProject[];
  highlightedCapability: NotebookCapabilityId | null;
  highlightedCapabilityLabel: string | null;
  onClearCapability: () => void;
  onOpenProjectDetails: (project: NotebookProject) => void;
  onAskRecordOfTruth: (prompt: string, contextLabel?: string) => void;
}

interface OrbitSpec {
  azimuth: number;
  elevation: number;
  radius: number;
  speed: number;
  phase: number;
}

interface ProjectedNode {
  slug: string;
  x: number;
  y: number;
  depth: number;
  scale: number;
}

const ORBIT_SPECS: OrbitSpec[] = [
  { azimuth: 0.12, elevation: 0.38, radius: 1.52, speed: 0.13, phase: 0.0 },
  { azimuth: 0.92, elevation: -0.26, radius: 1.48, speed: 0.11, phase: 0.7 },
  { azimuth: 1.72, elevation: 0.24, radius: 1.56, speed: 0.12, phase: 1.4 },
  { azimuth: 2.5, elevation: -0.34, radius: 1.5, speed: 0.1, phase: 2.1 },
  { azimuth: 3.3, elevation: 0.34, radius: 1.55, speed: 0.12, phase: 2.8 },
  { azimuth: 4.1, elevation: -0.22, radius: 1.49, speed: 0.11, phase: 3.5 },
  { azimuth: 4.88, elevation: 0.26, radius: 1.53, speed: 0.13, phase: 4.2 },
  { azimuth: 5.64, elevation: -0.32, radius: 1.5, speed: 0.1, phase: 4.9 },
];

const LINE_VERTEX_SHADER = `
  attribute vec2 a_pos;
  attribute vec4 a_color;
  varying vec4 v_color;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
    v_color = a_color;
  }
`;

const LINE_FRAGMENT_SHADER = `
  precision mediump float;
  varying vec4 v_color;
  void main() {
    gl_FragColor = v_color;
  }
`;

const POINT_VERTEX_SHADER = `
  attribute vec2 a_pos;
  attribute float a_size;
  attribute vec4 a_color;
  varying vec4 v_color;
  void main() {
    gl_Position = vec4(a_pos, 0.0, 1.0);
    gl_PointSize = a_size;
    v_color = a_color;
  }
`;

const POINT_FRAGMENT_SHADER = `
  precision mediump float;
  varying vec4 v_color;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.08, d) * v_color.a;
    gl_FragColor = vec4(v_color.rgb, alpha);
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

interface Mote {
  angle: number;
  radius: number;
  yOffset: number;
  speed: number;
  size: number;
  isPine: boolean;
  phase: number;
}

function createMotes(count: number): Mote[] {
  const motes: Mote[] = [];
  for (let i = 0; i < count; i += 1) {
    const seed = (i + 1) * 1.6180339;
    motes.push({
      angle: (seed * 6.28318) % 6.28318,
      radius: 0.55 + ((i * 37) % 100) / 70,
      yOffset: (((i * 53) % 100) / 100 - 0.5) * 1.35,
      speed: 0.04 + ((i * 19) % 10) * 0.008,
      size: 1.8 + ((i * 13) % 5) * 0.75,
      isPine: i % 3 !== 0,
      phase: (i * 0.73) % 6.28318,
    });
  }
  return motes;
}

export function StudioNotebookWebGL({
  projects,
  highlightedCapability,
  highlightedCapabilityLabel,
  onClearCapability,
  onOpenProjectDetails,
  onAskRecordOfTruth,
}: StudioNotebookWebGLProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [pulseCount, setPulseCount] = useState(0);
  const [webglReady, setWebglReady] = useState(true);
  const [nodes, setNodes] = useState<ProjectedNode[]>([]);

  const selectedRef = useRef<string | null>(null);
  const hoveredRef = useRef<string | null>(null);
  const capabilityRef = useRef<NotebookCapabilityId | null>(null);
  const pulseStartRef = useRef<number>(-10);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    rotY: number;
    rotX: number;
    targetRotY: number;
    targetRotX: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    rotY: 0,
    rotX: 0.14,
    targetRotY: 0,
    targetRotX: 0.14,
  });

  useEffect(() => {
    selectedRef.current = selectedSlug;
  }, [selectedSlug]);

  useEffect(() => {
    hoveredRef.current = hoveredSlug;
  }, [hoveredSlug]);

  useEffect(() => {
    capabilityRef.current = highlightedCapability;
  }, [highlightedCapability]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.slug === selectedSlug) ?? null,
    [projects, selectedSlug],
  );

  const triggerPinePulse = useCallback(() => {
    pulseStartRef.current = performance.now() * 0.001;
    setPulseCount((c) => c + 1);
  }, []);

  const handleCenterClick = useCallback(() => {
    triggerPinePulse();
    setSelectedSlug(null);
    onAskRecordOfTruth(
      "Give me a quick tour of Oscar's Record of Truth and how his projects compound.",
      "Record of Truth",
    );
  }, [onAskRecordOfTruth, triggerPinePulse]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button, a")) return;
    dragRef.current.active = true;
    dragRef.current.startX = event.clientX;
    dragRef.current.startY = event.clientY;
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    if (dragRef.current.active) {
      const dx = event.clientX - dragRef.current.startX;
      const dy = event.clientY - dragRef.current.startY;
      dragRef.current.startX = event.clientX;
      dragRef.current.startY = event.clientY;
      dragRef.current.targetRotY += dx * 0.0055;
      dragRef.current.targetRotX = Math.max(
        -0.45,
        Math.min(0.48, dragRef.current.targetRotX + dy * 0.004),
      );
      return;
    }
    const rect = stage.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    dragRef.current.targetRotX = 0.14 + ny * 0.22;
    dragRef.current.targetRotY = nx * 0.28;
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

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

    let lineProgram: WebGLProgram | null = null;
    let pointProgram: WebGLProgram | null = null;
    let linePosBuffer: WebGLBuffer | null = null;
    let lineColBuffer: WebGLBuffer | null = null;
    let pointPosBuffer: WebGLBuffer | null = null;
    let pointSizeBuffer: WebGLBuffer | null = null;
    let pointColBuffer: WebGLBuffer | null = null;

    if (gl) {
      lineProgram = createProgram(gl, LINE_VERTEX_SHADER, LINE_FRAGMENT_SHADER);
      pointProgram = createProgram(
        gl,
        POINT_VERTEX_SHADER,
        POINT_FRAGMENT_SHADER,
      );
      if (lineProgram && pointProgram) {
        linePosBuffer = gl.createBuffer();
        lineColBuffer = gl.createBuffer();
        pointPosBuffer = gl.createBuffer();
        pointSizeBuffer = gl.createBuffer();
        pointColBuffer = gl.createBuffer();
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      } else {
        setWebglReady(false);
      }
    } else {
      setWebglReady(false);
    }

    const motes = createMotes(84);
    let width = stage.clientWidth || 860;
    let height = stage.clientHeight || 520;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!stage || !canvas) return;
      width = Math.max(300, stage.clientWidth);
      height = Math.max(420, stage.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);

    let rafId = 0;
    let lastDomSync = 0;

    const project3D = (
      x: number,
      y: number,
      z: number,
      rotY: number,
      rotX: number,
    ) => {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const cameraDist = 4.6;
      const persp = cameraDist / (cameraDist - z2);
      const scaleBase = Math.min(width, height) * 0.27;
      const sx = width * 0.5 + x1 * persp * scaleBase * 1.18;
      const sy = height * 0.49 - y2 * persp * scaleBase * 0.96;

      return { sx, sy, z: z2, persp };
    };

    const toClip = (px: number, py: number): [number, number] => [
      (px / width) * 2 - 1,
      1 - (py / height) * 2,
    ];

    const frame = (nowMs: number) => {
      const t = nowMs * 0.001;
      const motion = prefersReducedMotion ? 0 : 1;

      dragRef.current.rotY +=
        (dragRef.current.targetRotY - dragRef.current.rotY) * 0.07;
      dragRef.current.rotX +=
        (dragRef.current.targetRotX - dragRef.current.rotX) * 0.07;

      const rotY = dragRef.current.rotY + t * 0.065 * motion;
      const rotX = dragRef.current.rotX;

      const isCompact = width < 640;
      const isNarrow = width < 440;
      const blurbOpen = selectedRef.current !== null;

      const cx = width * 0.5;
      const cy = height * (blurbOpen && isCompact ? 0.41 : 0.48);

      // Hard screen-space radial exclusion guard around the center notebook seal
      const sealRadius = isNarrow ? 56 : isCompact ? 64 : 84;
      const pillClearance = isNarrow ? 42 : isCompact ? 50 : 66;
      const minExclusionRadius = Math.max(
        sealRadius + pillClearance,
        Math.min(width, height) * (isNarrow ? 0.28 : isCompact ? 0.3 : 0.31),
      );
      const padX = isNarrow ? 54 : isCompact ? 64 : 92;
      const padYTop = 44;
      const padYBottom = blurbOpen ? (isCompact ? 196 : 132) : 48;

      const projected: ProjectedNode[] = [];
      const linePositions: number[] = [];
      const lineColors: number[] = [];
      const pointPositions: number[] = [];
      const pointSizes: number[] = [];
      const pointColors: number[] = [];

      // Subtle drafting reticle rings in 2D chalk & pine ink
      const ringRadii = [sealRadius + 14, minExclusionRadius + 10];
      ringRadii.forEach((rr, ringIdx) => {
        const segs = 64;
        const alpha = ringIdx === 0 ? 0.24 : 0.12;
        for (let s = 0; s < segs; s += 1) {
          const a0 = (s / segs) * Math.PI * 2;
          const a1 = ((s + 0.52) / segs) * Math.PI * 2;
          const [x0, y0] = toClip(
            cx + Math.cos(a0) * rr * 1.04,
            cy + Math.sin(a0) * rr * 0.92,
          );
          const [x1, y1] = toClip(
            cx + Math.cos(a1) * rr * 1.04,
            cy + Math.sin(a1) * rr * 0.92,
          );
          linePositions.push(x0, y0, x1, y1);
          lineColors.push(
            0.46,
            0.66,
            0.58,
            alpha,
            0.46,
            0.66,
            0.58,
            alpha,
          );
        }
      });

      // Gentle 3D chalk meridian drafting arcs for tactile depth
      const arcSteps = 44;
      for (let ring = 0; ring < 2; ring += 1) {
        const tilt = ring === 0 ? 0.42 : -0.58;
        const r3d = ring === 0 ? 1.46 : 1.22;
        let prevArc: [number, number] | null = null;
        for (let s = 0; s <= arcSteps; s += 1) {
          const a = (s / arcSteps) * Math.PI * 2;
          const ax = Math.cos(a) * r3d;
          const ay = Math.sin(a) * Math.sin(tilt) * r3d * 0.72;
          const az = Math.sin(a) * Math.cos(tilt) * r3d;
          const ap = project3D(ax, ay, az, rotY * 0.85, rotX);
          const adjustedY = ap.sy + (cy - height * 0.49);
          const clip = toClip(ap.sx, adjustedY);
          if (prevArc && s % 2 === 1) {
            const arcAlpha = 0.08 + Math.max(0, (ap.z + 1.5) / 3.5) * 0.08;
            linePositions.push(prevArc[0], prevArc[1], clip[0], clip[1]);
            lineColors.push(
              0.98,
              0.97,
              0.95,
              arcAlpha,
              0.98,
              0.97,
              0.95,
              arcAlpha,
            );
          }
          prevArc = clip;
        }
      }

      // Pine-ink pulse ring when center seal is clicked
      const pulseAge = t - pulseStartRef.current;
      if (pulseAge >= 0 && pulseAge < 1.6) {
        const progress = pulseAge / 1.6;
        const pulseRadius = sealRadius + progress * Math.min(width, height) * 0.52;
        const pulseAlpha = (1 - progress) * 0.68;
        const segs = 72;
        for (let s = 0; s < segs; s += 1) {
          const a0 = (s / segs) * Math.PI * 2;
          const a1 = ((s + 1) / segs) * Math.PI * 2;
          const [x0, y0] = toClip(
            cx + Math.cos(a0) * pulseRadius,
            cy + Math.sin(a0) * pulseRadius,
          );
          const [x1, y1] = toClip(
            cx + Math.cos(a1) * pulseRadius,
            cy + Math.sin(a1) * pulseRadius,
          );
          linePositions.push(x0, y0, x1, y1);
          lineColors.push(
            0.46,
            0.66,
            0.58,
            pulseAlpha,
            0.98,
            0.97,
            0.95,
            pulseAlpha * 0.72,
          );
        }
      }

      const enforceBoundsAndExclusion = (
        rawX: number,
        rawY: number,
        fallbackAngle: number,
      ): [number, number] => {
        let sx = rawX;
        let sy = rawY;
        let dx = sx - cx;
        let dy = sy - cy;
        let dist = Math.hypot(dx, dy);
        if (dist < 0.001) {
          dx = Math.cos(fallbackAngle);
          dy = Math.sin(fallbackAngle);
          dist = 1;
        }
        if (dist < minExclusionRadius) {
          const push = minExclusionRadius / dist;
          sx = cx + dx * push;
          sy = cy + dy * push;
        }

        // Clamp within stage bounds (respecting open blurb bar ceiling)
        sx = Math.max(padX, Math.min(width - padX, sx));
        sy = Math.max(padYTop, Math.min(height - padYBottom, sy));

        // If horizontal clamping pulled the node inside the exclusion circle (e.g. 375px mobile),
        // deflect vertically outside the circle so it NEVER enters the center seal.
        const postDx = sx - cx;
        const postDy = sy - cy;
        const postDist = Math.hypot(postDx, postDy);
        if (postDist < minExclusionRadius) {
          const remainingSq = Math.max(
            0,
            minExclusionRadius * minExclusionRadius - postDx * postDx,
          );
          const neededDy = Math.sqrt(remainingSq) + 2;
          const preferUp =
            postDy < 0 || cy + neededDy > height - padYBottom;
          const candidateUp = cy - neededDy;
          const candidateDown = cy + neededDy;
          if (preferUp && candidateUp >= padYTop) {
            sy = candidateUp;
          } else if (candidateDown <= height - padYBottom) {
            sy = candidateDown;
          } else {
            sy = Math.max(padYTop, Math.min(height - padYBottom, candidateUp));
          }
        }
        return [sx, sy];
      };

      // Pass 1: Project all 8 project nodes with hard radial exclusion guard
      projects.forEach((project, idx) => {
        const spec = ORBIT_SPECS[idx % ORBIT_SPECS.length];
        if (!spec) return;
        const angle =
          spec.azimuth + (prefersReducedMotion ? 0 : t * spec.speed);
        const wobbleY =
          Math.sin(t * 0.55 * motion + spec.phase) * 0.08 +
          Math.sin(spec.elevation) * spec.radius * 0.85;
        const planarR = Math.cos(spec.elevation) * spec.radius;
        const wx = Math.cos(angle) * planarR;
        const wz = Math.sin(angle) * planarR;

        const p = project3D(wx, wobbleY, wz, rotY, rotX);
        const fallbackAngle = (idx / projects.length) * Math.PI * 2;
        const [sx, sy] = enforceBoundsAndExclusion(
          p.sx,
          p.sy + (cy - height * 0.49),
          fallbackAngle,
        );

        projected.push({
          slug: project.slug,
          x: sx,
          y: sy,
          depth: p.z,
          scale: Math.max(0.88, Math.min(1.06, 0.94 + p.z * 0.055)),
        });
      });

      // Pass 2: Gentle pairwise screen-space separation so pills stay legible
      const minSepX = isNarrow ? 92 : isCompact ? 106 : 122;
      const minSepY = isNarrow ? 34 : 38;
      for (let iter = 0; iter < 2; iter += 1) {
        for (let i = 0; i < projected.length; i += 1) {
          const a = projected[i];
          if (!a) continue;
          for (let j = i + 1; j < projected.length; j += 1) {
            const b = projected[j];
            if (!b) continue;
            const ddx = b.x - a.x;
            const ddy = b.y - a.y;
            if (Math.abs(ddx) < minSepX && Math.abs(ddy) < minSepY) {
              const pushY = (minSepY - Math.abs(ddy)) * 0.52 * (ddy >= 0 ? 1 : -1);
              const pushX = (minSepX - Math.abs(ddx)) * 0.18 * (ddx >= 0 ? 1 : -1);
              a.x -= pushX;
              a.y -= pushY;
              b.x += pushX;
              b.y += pushY;
            }
          }
        }
        // Re-enforce bounds + hard center-seal exclusion after separation
        for (let i = 0; i < projected.length; i += 1) {
          const node = projected[i];
          if (!node) continue;
          const [nx, ny] = enforceBoundsAndExclusion(
            node.x,
            node.y,
            (i / Math.max(1, projected.length)) * Math.PI * 2,
          );
          node.x = nx;
          node.y = ny;
        }
      }

      // Pass 3: Render hand-drawn double-stroke splines + anchor motes for each node
      projects.forEach((project, idx) => {
        const node = projected[idx];
        if (!node) return;
        const sx = node.x;
        const sy = node.y;

        const activeCap = capabilityRef.current;
        const isCapMatch =
          !activeCap || project.capabilities.includes(activeCap);
        const isSelected = selectedRef.current === project.slug;
        const isHovered = hoveredRef.current === project.slug;
        const isEmphasized = isSelected || isHovered;

        const lineAlpha = !isCapMatch
          ? 0.08
          : isEmphasized
            ? 0.84
            : 0.38;
        const splineSteps = 20;
        const vecX = sx - cx;
        const vecY = sy - cy;
        const len = Math.max(1, Math.hypot(vecX, vecY));
        const perpX = -vecY / len;
        const perpY = vecX / len;
        const bend =
          (idx % 2 === 0 ? 1 : -1) *
          (20 + Math.sin(t * 0.65 * motion + idx) * 6);

        let prevClip: [number, number] | null = null;
        let prevEchoClip: [number, number] | null = null;
        for (let s = 0; s <= splineSteps; s += 1) {
          const u = s / splineSteps;
          const startFrac = (sealRadius * 0.88) / len;
          const mappedU = startFrac + (1 - startFrac) * u;
          const curveOffset = Math.sin(u * Math.PI) * bend;
          const handJitter =
            Math.sin(u * Math.PI * 3 + idx * 1.7) * 2.2;
          const px =
            cx + vecX * mappedU + perpX * (curveOffset + handJitter);
          const py =
            cy + vecY * mappedU + perpY * (curveOffset + handJitter);
          const clip = toClip(px, py);

          // Companion chalk-ivory graphite sketch echo line
          const echoOffset = Math.sin(u * Math.PI) * (bend * 0.68 + 4.5);
          const ex = cx + vecX * mappedU + perpX * echoOffset;
          const ey = cy + vecY * mappedU + perpY * echoOffset;
          const echoClip = toClip(ex, ey);

          if (prevClip) {
            linePositions.push(prevClip[0], prevClip[1], clip[0], clip[1]);
            const r0 = 0.46 + u * 0.52;
            const g0 = 0.66 + u * 0.31;
            const b0 = 0.58 + u * 0.37;
            lineColors.push(
              r0,
              g0,
              b0,
              lineAlpha * (0.55 + u * 0.45),
              r0,
              g0,
              b0,
              lineAlpha * (0.55 + u * 0.45),
            );
          }

          if (prevEchoClip && isCapMatch) {
            linePositions.push(
              prevEchoClip[0],
              prevEchoClip[1],
              echoClip[0],
              echoClip[1],
            );
            const echoAlpha = isEmphasized ? 0.24 : 0.1;
            lineColors.push(
              0.98,
              0.97,
              0.95,
              echoAlpha,
              0.98,
              0.97,
              0.95,
              echoAlpha,
            );
          }

          prevClip = clip;
          prevEchoClip = echoClip;
        }

        // Luminous anchor mote behind each project node
        const [ncx, ncy] = toClip(sx, sy);
        pointPositions.push(ncx, ncy);
        pointSizes.push((isEmphasized ? 14 : 8) * dpr);
        pointColors.push(
          0.46,
          0.66,
          0.58,
          !isCapMatch ? 0.1 : isEmphasized ? 0.52 : 0.26,
        );

        // Traveling ink-mote pulse along each active spline
        if (isCapMatch) {
          const travelU = ((t * 0.24 * motion + idx * 0.19) % 1 + 1) % 1;
          const startFrac = (sealRadius * 0.88) / len;
          const mappedU = startFrac + (1 - startFrac) * travelU;
          const curveOffset = Math.sin(travelU * Math.PI) * bend;
          const mx = cx + vecX * mappedU + perpX * curveOffset;
          const my = cy + vecY * mappedU + perpY * curveOffset;
          const [mcx, mcy] = toClip(mx, my);
          pointPositions.push(mcx, mcy);
          pointSizes.push((isEmphasized ? 6.8 : 4.4) * dpr);
          pointColors.push(0.46, 0.66, 0.58, isEmphasized ? 0.96 : 0.74);
        }
      });

      // Floating 3D index motes
      motes.forEach((mote) => {
        const a = mote.angle + t * mote.speed * motion;
        const wx = Math.cos(a) * mote.radius * 1.45;
        const wz = Math.sin(a) * mote.radius * 1.45;
        const wy = mote.yOffset + Math.sin(t * 0.5 * motion + mote.phase) * 0.08;
        const mp = project3D(wx, wy, wz, rotY, rotX);
        const [mcx, mcy] = toClip(mp.sx, mp.sy);
        const alpha =
          (0.22 + 0.38 * Math.max(0, Math.min(1, (mp.z + 1.8) / 3.4))) *
          (0.7 + 0.3 * Math.sin(t * 1.1 * motion + mote.phase));
        pointPositions.push(mcx, mcy);
        pointSizes.push(mote.size * mp.persp * dpr);
        if (mote.isPine) {
          pointColors.push(0.46, 0.66, 0.58, alpha);
        } else {
          pointColors.push(0.98, 0.97, 0.95, alpha * 0.85);
        }
      });

      // Render WebGL buffers
      if (
        gl &&
        lineProgram &&
        pointProgram &&
        linePosBuffer &&
        lineColBuffer &&
        pointPosBuffer &&
        pointSizeBuffer &&
        pointColBuffer
      ) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        // Draw splines
        gl.useProgram(lineProgram);
        const lPosLoc = gl.getAttribLocation(lineProgram, "a_pos");
        const lColLoc = gl.getAttribLocation(lineProgram, "a_color");

        gl.bindBuffer(gl.ARRAY_BUFFER, linePosBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array(linePositions),
          gl.DYNAMIC_DRAW,
        );
        gl.enableVertexAttribArray(lPosLoc);
        gl.vertexAttribPointer(lPosLoc, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, lineColBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array(lineColors),
          gl.DYNAMIC_DRAW,
        );
        gl.enableVertexAttribArray(lColLoc);
        gl.vertexAttribPointer(lColLoc, 4, gl.FLOAT, false, 0, 0);

        gl.drawArrays(gl.LINES, 0, linePositions.length / 2);

        // Draw motes
        gl.useProgram(pointProgram);
        const pPosLoc = gl.getAttribLocation(pointProgram, "a_pos");
        const pSizeLoc = gl.getAttribLocation(pointProgram, "a_size");
        const pColLoc = gl.getAttribLocation(pointProgram, "a_color");

        gl.bindBuffer(gl.ARRAY_BUFFER, pointPosBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array(pointPositions),
          gl.DYNAMIC_DRAW,
        );
        gl.enableVertexAttribArray(pPosLoc);
        gl.vertexAttribPointer(pPosLoc, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, pointSizeBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array(pointSizes),
          gl.DYNAMIC_DRAW,
        );
        gl.enableVertexAttribArray(pSizeLoc);
        gl.vertexAttribPointer(pSizeLoc, 1, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, pointColBuffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array(pointColors),
          gl.DYNAMIC_DRAW,
        );
        gl.enableVertexAttribArray(pColLoc);
        gl.vertexAttribPointer(pColLoc, 4, gl.FLOAT, false, 0, 0);

        gl.drawArrays(gl.POINTS, 0, pointPositions.length / 2);
      }

      // Throttle React DOM overlay sync to ~30fps for smooth, low-overhead pill positioning
      if (nowMs - lastDomSync > 32) {
        lastDomSync = nowMs;
        setNodes(projected);
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      if (gl) {
        if (linePosBuffer) gl.deleteBuffer(linePosBuffer);
        if (lineColBuffer) gl.deleteBuffer(lineColBuffer);
        if (pointPosBuffer) gl.deleteBuffer(pointPosBuffer);
        if (pointSizeBuffer) gl.deleteBuffer(pointSizeBuffer);
        if (pointColBuffer) gl.deleteBuffer(pointColBuffer);
        if (lineProgram) gl.deleteProgram(lineProgram);
        if (pointProgram) gl.deleteProgram(pointProgram);
      }
    };
  }, [projects]);

  return (
    <div className={styles.constellationFrame}>
      <div className={styles.constellationHeaderBar}>
        <div className={styles.constellationMeta}>
          <span className={styles.constellationDot} aria-hidden="true" />
          <span>FIG 01 · 3D GRAPHITE &amp; PINE-INK CONSTELLATION</span>
        </div>
        <div className={styles.constellationMetaRight}>
          {highlightedCapability && highlightedCapabilityLabel ? (
            <button
              type="button"
              className={styles.stageFilterPill}
              onClick={onClearCapability}
            >
              <span>Filter: {highlightedCapabilityLabel}</span>
              <span aria-hidden="true">&times;</span>
            </button>
          ) : (
            <span className={styles.constellationHint}>
              Drag to orbit · Tap any note or the seal
            </span>
          )}
        </div>
      </div>

      <div
        ref={stageRef}
        className={styles.constellationStage}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <canvas
          ref={canvasRef}
          className={styles.constellationCanvas}
          aria-hidden="true"
        />

        {!webglReady && (
          <div className={styles.webglFallbackHint} aria-hidden="true">
            2D fallback active
          </div>
        )}

        {/* Center Notebook Seal */}
        <button
          key={pulseCount}
          type="button"
          className={`${styles.centerSeal} ${selectedProject ? styles.centerSealShifted : ""}`}
          onClick={handleCenterClick}
          aria-label="Record of Truth — Ask AI"
        >
          <span className={styles.centerSealRing} aria-hidden="true" />
          <span className={styles.centerSealKicker}>RECORD OF TRUTH</span>
          <span className={styles.centerSealTitle}>Ask AI</span>
          <span className={styles.centerSealSub}>Tap to wake</span>
        </button>

        {/* 8 Orbiting Project Nodes (strictly outside center seal via radial exclusion guard) */}
        {projects.map((project) => {
          const pos = nodes.find((n) => n.slug === project.slug);
          if (!pos) return null;
          const isSelected = selectedSlug === project.slug;
          const isDimmed =
            highlightedCapability !== null &&
            !project.capabilities.includes(highlightedCapability);

          return (
            <button
              key={project.slug}
              type="button"
              className={`${styles.orbitNode} ${isSelected ? styles.orbitNodeActive : ""} ${isDimmed ? styles.orbitNodeDimmed : ""}`}
              style={{
                transform: `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${pos.scale.toFixed(3)})`,
                zIndex: isSelected ? 25 : Math.round(10 + pos.depth * 4),
              }}
              onClick={() => {
                triggerPinePulse();
                setSelectedSlug(isSelected ? null : project.slug);
              }}
              onMouseEnter={() => setHoveredSlug(project.slug)}
              onMouseLeave={() => setHoveredSlug(null)}
              aria-pressed={isSelected}
            >
              <span className={styles.orbitNodeIndex}>{project.index}</span>
              <span className={styles.orbitNodeLabel}>
                {project.shortLabel}
              </span>
            </button>
          );
        })}

        {/* Sleek compact slate blurb bar inside WebGL viewport */}
        {selectedProject && (
          <div
            className={styles.slateBlurbBar}
            role="region"
            aria-label={`${selectedProject.shortLabel} quick note`}
          >
            <div className={styles.slateBlurbCopy}>
              <div className={styles.slateBlurbTop}>
                <span className={styles.slateBlurbIndex}>
                  NOTE {selectedProject.index} · {selectedProject.category}
                </span>
                <span className={styles.slateBlurbTitle}>
                  {selectedProject.title}
                </span>
              </div>
              <p className={styles.slateBlurbSummary}>
                {selectedProject.summary}
              </p>
            </div>

            <div className={styles.slateBlurbActions}>
              <button
                type="button"
                className={styles.slateBtnPrimary}
                onClick={() => onOpenProjectDetails(selectedProject)}
              >
                Open details
              </button>
              <button
                type="button"
                className={styles.slateBtnSecondary}
                onClick={() =>
                  onAskRecordOfTruth(
                    selectedProject.aiPrompt,
                    selectedProject.shortLabel,
                  )
                }
              >
                Ask AI
              </button>
              <button
                type="button"
                className={styles.slateBtnClose}
                onClick={() => setSelectedSlug(null)}
                aria-label="Close project note"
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
