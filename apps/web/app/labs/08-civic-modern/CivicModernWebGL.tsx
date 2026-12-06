"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./civic-modern.module.css";

export type CivicCapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export interface CivicProject {
  slug: string;
  index: string;
  tier: "flagship" | "archive";
  year: string;
  category: string;
  title: string;
  shortLabel: string;
  role: string;
  summary: string;
  capabilities: CivicCapabilityId[];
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

interface CivicModernWebGLProps {
  projects: CivicProject[];
  activeCapability: CivicCapabilityId | null;
  capabilityLabel: string | null;
  onClearCapability: () => void;
  onOpenDetails: (project: CivicProject) => void;
  onAskAI: (prompt: string, contextLabel: string) => void;
}

interface ProjectedNode {
  x: number;
  y: number;
  depth: number;
}

const VERTEX_SHADER_SRC = `
  attribute vec3 aPosition;
  attribute vec4 aColor;
  attribute float aRadial;
  uniform mat4 uMvp;
  uniform float uPulseRadius;
  uniform float uPulseStrength;
  varying vec4 vColor;

  void main() {
    vec4 clipPos = uMvp * vec4(aPosition, 1.0);
    gl_Position = clipPos;
    gl_PointSize = 3.4;

    float ndcZ = clipPos.z / max(clipPos.w, 0.0001);
    float depthFade = clamp(1.18 - ndcZ * 0.45, 0.38, 1.0);

    float waveDist = abs(aRadial - uPulseRadius);
    float pulse = exp(-waveDist * 10.0) * uPulseStrength;
    vec3 crimsonGlow = vec3(0.98, 0.36, 0.44);
    vec3 mixedRgb = mix(aColor.rgb, crimsonGlow, clamp(pulse * 0.95, 0.0, 1.0));
    float mixedAlpha = clamp(aColor.a * depthFade + pulse * 0.72, 0.0, 1.0);

    vColor = vec4(mixedRgb, mixedAlpha);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision mediump float;
  varying vec4 vColor;

  void main() {
    gl_FragColor = vColor;
  }
`;

function createPerspectiveMatrix(
  fovRadians: number,
  aspect: number,
  near: number,
  far: number,
): Float32Array {
  const f = 1.0 / Math.tan(fovRadians / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect,
    0,
    0,
    0,
    0,
    f,
    0,
    0,
    0,
    0,
    (far + near) * nf,
    -1,
    0,
    0,
    2 * far * near * nf,
    0,
  ]);
}

function multiplyMat4(a: Float32Array, b: Float32Array): Float32Array {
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

function createViewTransform(
  yaw: number,
  pitch: number,
  dist: number,
  liftY: number,
): Float32Array {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);

  const rotY = new Float32Array([
    cy, 0, -sy, 0,
    0, 1, 0, 0,
    sy, 0, cy, 0,
    0, 0, 0, 1,
  ]);

  const rotX = new Float32Array([
    1, 0, 0, 0,
    0, cp, sp, 0,
    0, -sp, cp, 0,
    0, 0, 0, 1,
  ]);

  const trans = new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, liftY, -dist, 1,
  ]);

  return multiplyMat4(trans, multiplyMat4(rotX, rotY));
}

function projectPoint(
  mvp: Float32Array,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
): ProjectedNode {
  const cx = (mvp[0] ?? 0) * x + (mvp[4] ?? 0) * y + (mvp[8] ?? 0) * z + (mvp[12] ?? 0);
  const cy = (mvp[1] ?? 0) * x + (mvp[5] ?? 0) * y + (mvp[9] ?? 0) * z + (mvp[13] ?? 0);
  const cz = (mvp[2] ?? 0) * x + (mvp[6] ?? 0) * y + (mvp[10] ?? 0) * z + (mvp[14] ?? 0);
  const cw = (mvp[3] ?? 0) * x + (mvp[7] ?? 0) * y + (mvp[11] ?? 0) * z + (mvp[15] ?? 0);
  const invW = Math.abs(cw) > 0.0001 ? 1 / cw : 1;
  const ndcX = cx * invW;
  const ndcY = cy * invW;
  const ndcZ = cz * invW;

  return {
    x: (ndcX * 0.5 + 0.5) * width,
    y: (1 - (ndcY * 0.5 + 0.5)) * height,
    depth: ndcZ,
  };
}

/**
 * Hard screen-space radial exclusion guard + blurb-bar collision avoidance:
 * - Guarantees NO orbiting project pill ever enters the center keystone circle,
 *   including at 375px mobile.
 * - Reserves dedicated bottom clearance whenever the obsidian blurb bar is open
 *   so no orbiting label ever collides with or hides behind the blurb bar.
 */
function applyRadialExclusionGuard(
  rawX: number,
  rawY: number,
  width: number,
  height: number,
  centerYRatio: number,
  hasOpenBlurb: boolean,
  fallbackAngle: number,
): { x: number; y: number } {
  const cx = width * 0.5;
  const cy = height * centerYRatio;
  const isNarrow = width < 520;
  const isCompact = width < 720;

  const padX = isNarrow ? 52 : isCompact ? 68 : 88;
  const padTop = isNarrow ? 30 : 38;
  const padBottom = hasOpenBlurb
    ? isNarrow
      ? 178
      : isCompact
        ? 152
        : 118
    : isNarrow
      ? 34
      : 42;

  // Keystone visual radius is 58px on mobile (<720px) and 82px on desktop
  const keystoneRadius = isCompact ? 58 : 82;
  const pillHalfW = isNarrow ? 46 : isCompact ? 54 : 62;
  const pillHalfH = isNarrow ? 15 : 18;

  // Elliptical exclusion zone guarantees pill bounding box never touches keystone
  const exclRx = Math.min(
    width * 0.5 - padX + 8,
    keystoneRadius + pillHalfW + (isNarrow ? 6 : 14),
  );
  const exclRy = Math.min(
    Math.min(cy - padTop, height - padBottom - cy) - 4,
    keystoneRadius + pillHalfH + (isNarrow ? 22 : 28),
  );
  const safeExclRx = Math.max(82, exclRx);
  const safeExclRy = Math.max(76, exclRy);

  let x = rawX;
  let y = rawY;

  const pushOutsideKeystone = () => {
    const nx = (x - cx) / safeExclRx;
    const ny = (y - cy) / safeExclRy;
    const normDist = Math.hypot(nx, ny);
    if (normDist < 1) {
      const angle = normDist > 0.001 ? Math.atan2(ny, nx) : fallbackAngle;
      x = cx + Math.cos(angle) * safeExclRx;
      y = cy + Math.sin(angle) * safeExclRy;
    }
  };

  pushOutsideKeystone();

  const maxY = Math.max(padTop + 10, height - padBottom);
  x = Math.min(width - padX, Math.max(padX, x));
  y = Math.min(maxY, Math.max(padTop, y));

  // Second pass after viewport clamping so exclusion is strictly preserved
  pushOutsideKeystone();
  x = Math.min(width - Math.max(38, padX - 8), Math.max(Math.max(38, padX - 8), x));
  y = Math.min(maxY, Math.max(padTop, y));

  return { x, y };
}

interface DomeGeometry {
  linePositions: Float32Array;
  lineColors: Float32Array;
  lineRadials: Float32Array;
  lineVertexCount: number;
  pointPositions: Float32Array;
  pointColors: Float32Array;
  pointRadials: Float32Array;
  pointVertexCount: number;
}

function buildMonumentalDomeGeometry(): DomeGeometry {
  const linePos: number[] = [];
  const lineCol: number[] = [];
  const lineRad: number[] = [];

  const ptPos: number[] = [];
  const ptCol: number[] = [];
  const ptRad: number[] = [];

  const pushLine = (
    ax: number,
    ay: number,
    az: number,
    bx: number,
    by: number,
    bz: number,
    r: number,
    g: number,
    b: number,
    a: number,
  ) => {
    linePos.push(ax, ay, az, bx, by, bz);
    lineCol.push(r, g, b, a, r, g, b, a);
    lineRad.push(Math.hypot(ax, az) / 2.3, Math.hypot(bx, bz) / 2.3);
  };

  const pushPoint = (
    x: number,
    y: number,
    z: number,
    r: number,
    g: number,
    b: number,
    a: number,
  ) => {
    ptPos.push(x, y, z);
    ptCol.push(r, g, b, a);
    ptRad.push(Math.hypot(x, z) / 2.3);
  };

  const radius = 2.08;
  const meridians = 16;
  const rings = 7;
  const ringSteps = 64;

  // Double-ringed architectural oculus crown around the keystone
  const oculusRadii = [0.46, 0.56];
  for (let oi = 0; oi < oculusRadii.length; oi++) {
    const oR = oculusRadii[oi] ?? 0.5;
    const oY = 0.58 - oi * 0.05;
    const isOuter = oi === 1;
    for (let si = 0; si < 48; si++) {
      const t0 = (si / 48) * Math.PI * 2;
      const t1 = ((si + 1) / 48) * Math.PI * 2;
      pushLine(
        Math.cos(t0) * oR,
        oY,
        Math.sin(t0) * oR,
        Math.cos(t1) * oR,
        oY,
        Math.sin(t1) * oR,
        isOuter ? 1.0 : 0.82,
        isOuter ? 1.0 : 0.3,
        isOuter ? 1.0 : 0.37,
        isOuter ? 0.36 : 0.72,
      );
    }
  }

  // Concentric architectural latitude rings (Pantheon-inspired ribs)
  for (let ri = 1; ri <= rings; ri++) {
    const phi = (ri / rings) * (Math.PI * 0.48);
    const ringR = Math.sin(phi) * radius;
    const y = Math.cos(phi) * 1.18 - 0.56;
    const isCrimsonRing = ri === 2 || ri === 5 || ri === rings;
    const [cr, cg, cb, ca] = isCrimsonRing
      ? [0.82, 0.3, 0.37, ri === rings ? 0.72 : 0.52]
      : [1.0, 1.0, 1.0, 0.25];

    for (let si = 0; si < ringSteps; si++) {
      const t0 = (si / ringSteps) * Math.PI * 2;
      const t1 = ((si + 1) / ringSteps) * Math.PI * 2;
      pushLine(
        Math.cos(t0) * ringR,
        y,
        Math.sin(t0) * ringR,
        Math.cos(t1) * ringR,
        y,
        Math.sin(t1) * ringR,
        cr,
        cg,
        cb,
        ca,
      );
    }
  }

  // Longitude meridian ribs + geodesic diagonal bracing
  for (let mi = 0; mi < meridians; mi++) {
    const theta = (mi / meridians) * Math.PI * 2;
    const nextTheta = ((mi + 1) / meridians) * Math.PI * 2;
    const isMajor = mi % 2 === 0;
    const [mr, mg, mb, ma] = isMajor
      ? [0.82, 0.3, 0.37, 0.58]
      : [1.0, 1.0, 1.0, 0.26];

    for (let ri = 1; ri < rings; ri++) {
      const phi0 = (ri / rings) * (Math.PI * 0.48);
      const phi1 = ((ri + 1) / rings) * (Math.PI * 0.48);

      const r0 = Math.sin(phi0) * radius;
      const y0 = Math.cos(phi0) * 1.18 - 0.56;
      const r1 = Math.sin(phi1) * radius;
      const y1 = Math.cos(phi1) * 1.18 - 0.56;

      const x0 = Math.cos(theta) * r0;
      const z0 = Math.sin(theta) * r0;
      const x1 = Math.cos(theta) * r1;
      const z1 = Math.sin(theta) * r1;

      pushLine(x0, y0, z0, x1, y1, z1, mr, mg, mb, ma);

      if (isMajor && (ri === 2 || ri === 4 || ri === 6)) {
        pushPoint(x1, y1, z1, 1.0, 1.0, 1.0, 0.8);
      }

      if (ri >= 3 && (ri + mi) % 2 === 0) {
        const nx1 = Math.cos(nextTheta) * r1;
        const nz1 = Math.sin(nextTheta) * r1;
        pushLine(x0, y0, z0, nx1, y1, nz1, 1.0, 1.0, 1.0, 0.15);
      }
    }
  }

  // Architectural outer meridian datum ring
  const outerR = 2.28;
  const outerY = -0.6;
  for (let si = 0; si < 72; si++) {
    const t0 = (si / 72) * Math.PI * 2;
    const t1 = ((si + 1) / 72) * Math.PI * 2;
    pushLine(
      Math.cos(t0) * outerR,
      outerY,
      Math.sin(t0) * outerR,
      Math.cos(t1) * outerR,
      outerY,
      Math.sin(t1) * outerR,
      0.82,
      0.3,
      0.37,
      0.4,
    );
  }

  return {
    linePositions: new Float32Array(linePos),
    lineColors: new Float32Array(lineCol),
    lineRadials: new Float32Array(lineRad),
    lineVertexCount: linePos.length / 3,
    pointPositions: new Float32Array(ptPos),
    pointColors: new Float32Array(ptCol),
    pointRadials: new Float32Array(ptRad),
    pointVertexCount: ptPos.length / 3,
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

export function CivicModernWebGL({
  projects,
  activeCapability,
  capabilityLabel,
  onClearCapability,
  onOpenDetails,
  onAskAI,
}: CivicModernWebGLProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keystoneRef = useRef<HTMLButtonElement | null>(null);
  const nodeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const spokeRefs = useRef<Array<SVGLineElement | null>>([]);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pulseStartRef = useRef<number>(-9999);
  const selectedSlugRef = useRef<string | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  useEffect(() => {
    selectedSlugRef.current = selectedSlug;
  }, [selectedSlug]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.slug === selectedSlug) ?? null,
    [projects, selectedSlug],
  );

  const triggerPulse = useCallback(() => {
    pulseStartRef.current = performance.now();
  }, []);

  const handleKeystoneClick = useCallback(() => {
    triggerPulse();
    onAskAI(
      "Explain how Oscar's Record of Truth connects his 8 projects and keeps context compounding.",
      "Record of Truth · Keystone",
    );
  }, [onAskAI, triggerPulse]);

  const handleProjectClick = useCallback(
    (project: CivicProject) => {
      triggerPulse();
      setSelectedSlug((prev) => (prev === project.slug ? null : project.slug));
    },
    [triggerPulse],
  );

  useEffect(() => {
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    if (!viewport || !canvas) return;

    const geometry = buildMonumentalDomeGeometry();
    const gl = canvas.getContext("webgl", {
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let program: WebGLProgram | null = null;
    let linePosBuf: WebGLBuffer | null = null;
    let lineColBuf: WebGLBuffer | null = null;
    let lineRadBuf: WebGLBuffer | null = null;
    let ptPosBuf: WebGLBuffer | null = null;
    let ptColBuf: WebGLBuffer | null = null;
    let ptRadBuf: WebGLBuffer | null = null;

    let aPosition = -1;
    let aColor = -1;
    let aRadial = -1;
    let uMvp: WebGLUniformLocation | null = null;
    let uPulseRadius: WebGLUniformLocation | null = null;
    let uPulseStrength: WebGLUniformLocation | null = null;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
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
      }

      if (program) {
        aPosition = gl.getAttribLocation(program, "aPosition");
        aColor = gl.getAttribLocation(program, "aColor");
        aRadial = gl.getAttribLocation(program, "aRadial");
        uMvp = gl.getUniformLocation(program, "uMvp");
        uPulseRadius = gl.getUniformLocation(program, "uPulseRadius");
        uPulseStrength = gl.getUniformLocation(program, "uPulseStrength");

        linePosBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, linePosBuf);
        gl.bufferData(gl.ARRAY_BUFFER, geometry.linePositions, gl.STATIC_DRAW);

        lineColBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, lineColBuf);
        gl.bufferData(gl.ARRAY_BUFFER, geometry.lineColors, gl.STATIC_DRAW);

        lineRadBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, lineRadBuf);
        gl.bufferData(gl.ARRAY_BUFFER, geometry.lineRadials, gl.STATIC_DRAW);

        ptPosBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, ptPosBuf);
        gl.bufferData(gl.ARRAY_BUFFER, geometry.pointPositions, gl.STATIC_DRAW);

        ptColBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, ptColBuf);
        gl.bufferData(gl.ARRAY_BUFFER, geometry.pointColors, gl.STATIC_DRAW);

        ptRadBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, ptRadBuf);
        gl.bufferData(gl.ARRAY_BUFFER, geometry.pointRadials, gl.STATIC_DRAW);
      }
    }

    const ctx2d = !gl || !program ? canvas.getContext("2d") : null;

    let width = viewport.clientWidth || 800;
    let height = viewport.clientHeight || 540;

    const resize = () => {
      const rect = viewport.getBoundingClientRect();
      width = Math.max(280, rect.width);
      height = Math.max(460, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(viewport);

    let rafId = 0;
    let smoothYaw = 0;
    let smoothPitch = 0.64;
    let smoothCenterYRatio = 0.5;
    const startTime = performance.now();

    const render = (now: number) => {
      const elapsed = reducedMotion ? 0 : (now - startTime) * 0.001;
      const hasOpenBlurb = selectedSlugRef.current !== null;
      const isNarrow = width < 520;
      const targetCenterYRatio = hasOpenBlurb ? (isNarrow ? 0.35 : 0.42) : 0.5;
      smoothCenterYRatio += (targetCenterYRatio - smoothCenterYRatio) * 0.12;

      const targetYaw = elapsed * 0.13 + pointerRef.current.x * 0.22;
      const targetPitch = 0.65 + pointerRef.current.y * 0.12;

      smoothYaw += (targetYaw - smoothYaw) * 0.08;
      smoothPitch += (targetPitch - smoothPitch) * 0.08;

      const aspect = width / height;
      const liftY = (0.5 - smoothCenterYRatio) * 2.2;
      const proj = createPerspectiveMatrix(Math.PI / 3.2, aspect, 0.1, 30);
      const view = createViewTransform(smoothYaw, smoothPitch, 5.15, liftY);
      const mvp = multiplyMat4(proj, view);

      const pulseAge = (now - pulseStartRef.current) * 0.001;
      const pulseActive = pulseAge >= 0 && pulseAge < 1.35;
      const pulseRadius = pulseActive ? pulseAge * 1.18 : -1.0;
      const pulseStrength = pulseActive ? Math.max(0, 1 - pulseAge / 1.35) : 0;

      if (
        gl &&
        program &&
        linePosBuf &&
        lineColBuf &&
        lineRadBuf &&
        ptPosBuf &&
        ptColBuf &&
        ptRadBuf
      ) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(program);

        gl.uniformMatrix4fv(uMvp, false, mvp);
        gl.uniform1f(uPulseRadius, pulseRadius);
        gl.uniform1f(uPulseStrength, pulseStrength);

        gl.bindBuffer(gl.ARRAY_BUFFER, linePosBuf);
        gl.enableVertexAttribArray(aPosition);
        gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, lineColBuf);
        gl.enableVertexAttribArray(aColor);
        gl.vertexAttribPointer(aColor, 4, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, lineRadBuf);
        gl.enableVertexAttribArray(aRadial);
        gl.vertexAttribPointer(aRadial, 1, gl.FLOAT, false, 0, 0);

        gl.drawArrays(gl.LINES, 0, geometry.lineVertexCount);

        gl.bindBuffer(gl.ARRAY_BUFFER, ptPosBuf);
        gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, ptColBuf);
        gl.vertexAttribPointer(aColor, 4, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, ptRadBuf);
        gl.vertexAttribPointer(aRadial, 1, gl.FLOAT, false, 0, 0);

        gl.drawArrays(gl.POINTS, 0, geometry.pointVertexCount);
      } else if (ctx2d) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2d.clearRect(0, 0, width, height);

        const pos = geometry.linePositions;
        const col = geometry.lineColors;
        ctx2d.lineWidth = 1;
        for (let i = 0; i < geometry.lineVertexCount; i += 2) {
          const p0 = projectPoint(
            mvp,
            pos[i * 3] ?? 0,
            pos[i * 3 + 1] ?? 0,
            pos[i * 3 + 2] ?? 0,
            width,
            height,
          );
          const p1 = projectPoint(
            mvp,
            pos[(i + 1) * 3] ?? 0,
            pos[(i + 1) * 3 + 1] ?? 0,
            pos[(i + 1) * 3 + 2] ?? 0,
            width,
            height,
          );
          const r = Math.round((col[i * 4] ?? 0) * 255);
          const g = Math.round((col[i * 4 + 1] ?? 0) * 255);
          const b = Math.round((col[i * 4 + 2] ?? 0) * 255);
          const a = col[i * 4 + 3] ?? 0;
          ctx2d.strokeStyle = `rgba(${r},${g},${b},${a})`;
          ctx2d.beginPath();
          ctx2d.moveTo(p0.x, p0.y);
          ctx2d.lineTo(p1.x, p1.y);
          ctx2d.stroke();
        }
      }

      const cx = width * 0.5;
      const cy = height * smoothCenterYRatio;

      if (keystoneRef.current) {
        keystoneRef.current.style.top = `${(smoothCenterYRatio * 100).toFixed(2)}%`;
      }

      // Position 8 orbiting nodes outside keystone & clear of any open blurb bar
      const orbitRadiusX = 2.18;
      const orbitRadiusZ = 1.98;
      const count = projects.length;
      for (let i = 0; i < count; i++) {
        const btn = nodeRefs.current[i];
        if (!btn) continue;

        const baseAngle = (i / count) * Math.PI * 2 - Math.PI / 2;
        const angle = baseAngle + (reducedMotion ? 0 : elapsed * 0.075);
        const worldX = Math.cos(angle) * orbitRadiusX;
        const worldZ = Math.sin(angle) * orbitRadiusZ;
        const worldY = Math.sin(angle * 2) * 0.14 - 0.12;

        const projected = projectPoint(
          mvp,
          worldX,
          worldY,
          worldZ,
          width,
          height,
        );
        const guarded = applyRadialExclusionGuard(
          projected.x,
          projected.y,
          width,
          height,
          smoothCenterYRatio,
          hasOpenBlurb,
          baseAngle,
        );

        btn.style.left = `${guarded.x.toFixed(1)}px`;
        btn.style.top = `${guarded.y.toFixed(1)}px`;

        const spoke = spokeRefs.current[i];
        if (spoke) {
          spoke.setAttribute("x1", cx.toFixed(1));
          spoke.setAttribute("y1", cy.toFixed(1));
          spoke.setAttribute("x2", guarded.x.toFixed(1));
          spoke.setAttribute("y2", guarded.y.toFixed(1));
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      if (gl) {
        if (linePosBuf) gl.deleteBuffer(linePosBuf);
        if (lineColBuf) gl.deleteBuffer(lineColBuf);
        if (lineRadBuf) gl.deleteBuffer(lineRadBuf);
        if (ptPosBuf) gl.deleteBuffer(ptPosBuf);
        if (ptColBuf) gl.deleteBuffer(ptColBuf);
        if (ptRadBuf) gl.deleteBuffer(ptRadBuf);
        if (program) gl.deleteProgram(program);
      }
    };
  }, [projects]);

  return (
    <div className={styles.domeShell}>
      <div className={styles.domeTopBar}>
        <div className={styles.domeStatusGroup}>
          <span className={styles.domePulseDot} aria-hidden="true" />
          <span>Fig. 01 &middot; Record of Truth Meridian</span>
        </div>

        {activeCapability && capabilityLabel ? (
          <div className={styles.domeFilterBar}>
            <span className={styles.domeFilterTag}>
              Filter: {capabilityLabel}
            </span>
            <button
              type="button"
              className={styles.domeClearBtn}
              onClick={onClearCapability}
            >
              Clear
            </button>
          </div>
        ) : (
          <span>08 Orbiting Dossiers &middot; 01 Central Record</span>
        )}
      </div>

      <div
        ref={viewportRef}
        className={styles.domeViewport}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          pointerRef.current = { x: nx, y: ny };
        }}
        onPointerLeave={() => {
          pointerRef.current = { x: 0, y: 0 };
        }}
      >
        <canvas
          ref={canvasRef}
          className={styles.domeCanvas}
          aria-hidden="true"
        />

        {/* Subtle architectural radial tether lines connecting keystone to orbiting dossiers */}
        <svg className={styles.domeSpokes} aria-hidden="true">
          {projects.map((project, idx) => {
            const isSelected = selectedSlug === project.slug;
            const matchesCapability =
              !activeCapability ||
              project.capabilities.includes(activeCapability);
            return (
              <line
                key={project.slug}
                ref={(el) => {
                  spokeRefs.current[idx] = el;
                }}
                x1="50%"
                y1="50%"
                x2="50%"
                y2="14%"
                stroke={
                  isSelected
                    ? "rgba(201, 74, 90, 0.85)"
                    : activeCapability && matchesCapability
                      ? "rgba(201, 74, 90, 0.45)"
                      : "rgba(255, 255, 255, 0.12)"
                }
                strokeWidth={isSelected ? 1.5 : 1}
                strokeDasharray={isSelected ? undefined : "2 5"}
              />
            );
          })}
        </svg>

        <div className={styles.domeNodesLayer}>
          {/* Center Keystone Core */}
          <button
            ref={keystoneRef}
            type="button"
            className={styles.keystoneBtn}
            onClick={handleKeystoneClick}
            aria-label="Record of Truth — Ask AI"
          >
            <span className={styles.keystoneEyebrow}>Keystone</span>
            <span className={styles.keystoneTitle}>Record of Truth</span>
            <span className={styles.keystoneAction}>Ask AI &rarr;</span>
          </button>

          {/* 8 Orbiting Project Nodes */}
          {projects.map((project, idx) => {
            const isSelected = selectedSlug === project.slug;
            const matchesCapability =
              !activeCapability ||
              project.capabilities.includes(activeCapability);

            const classNames = [
              styles.orbitNode,
              isSelected ? styles.orbitNodeSelected : "",
              activeCapability && matchesCapability
                ? styles.orbitNodeHighlighted
                : "",
              activeCapability && !matchesCapability
                ? styles.orbitNodeDimmed
                : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                key={project.slug}
                ref={(el) => {
                  nodeRefs.current[idx] = el;
                }}
                type="button"
                className={classNames}
                style={{ left: "50%", top: "14%" }}
                aria-pressed={isSelected}
                onClick={() => handleProjectClick(project)}
              >
                <span className={styles.orbitIndex}>{project.index}</span>
                <span>{project.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Sleek Compact Obsidian Blurb Bar */}
        {selectedProject && (
          <div
            className={styles.blurbBar}
            role="region"
            aria-label={`${selectedProject.shortLabel} summary`}
          >
            <div className={styles.blurbMain}>
              <span className={styles.blurbMeta}>
                Dossier {selectedProject.index} &middot;{" "}
                {selectedProject.category} &middot; {selectedProject.year}
              </span>
              <h3 className={styles.blurbTitle}>{selectedProject.title}</h3>
              <p className={styles.blurbSummary}>{selectedProject.summary}</p>
            </div>

            <div className={styles.blurbActions}>
              <button
                type="button"
                className={styles.blurbPrimaryBtn}
                onClick={() => onOpenDetails(selectedProject)}
              >
                Open details
              </button>
              <button
                type="button"
                className={styles.blurbAccentBtn}
                onClick={() =>
                  onAskAI(
                    selectedProject.guidePrompt,
                    `Dossier ${selectedProject.index} · ${selectedProject.shortLabel}`,
                  )
                }
              >
                Ask AI
              </button>
              <button
                type="button"
                className={styles.blurbCloseBtn}
                onClick={() => setSelectedSlug(null)}
                aria-label="Close project blurb"
              >
                &times;
              </button>
            </div>
          </div>
        )}
      </div>

      <div className={styles.domeLegend}>
        <span>Select any orbiting dossier to inspect</span>
        <span>Tap Keystone to pulse meridian &amp; ask AI</span>
      </div>
    </div>
  );
}
