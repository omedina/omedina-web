"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  CAPABILITIES,
  PROJECTS,
  type CapabilityId,
  type ProjectItem,
} from "./projects-data";
import styles from "./warm-editorial.module.css";

interface SystemHubDiagramProps {
  highlightedCapability?: CapabilityId | null;
  onClearCapability?: () => void;
  onAskRecordOfTruth: (prompt: string, contextLabel?: string) => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedLabel {
  x: number;
  y: number;
  scale: number;
  depth: number;
}

// 8 sculptural orbital positions distributed gracefully in 3D space
const ORBIT_SEEDS = [
  { angle: -2.42, radius: 1.56, yOffset: 0.42, tilt: 0.14 },
  { angle: -1.68, radius: 1.48, yOffset: 0.56, tilt: -0.1 },
  { angle: -0.82, radius: 1.58, yOffset: 0.36, tilt: 0.12 },
  { angle: -0.14, radius: 1.66, yOffset: -0.06, tilt: -0.08 },
  { angle: 0.58, radius: 1.54, yOffset: -0.44, tilt: 0.15 },
  { angle: 1.38, radius: 1.48, yOffset: -0.54, tilt: -0.12 },
  { angle: 2.22, radius: 1.58, yOffset: -0.34, tilt: 0.1 },
  { angle: 2.94, radius: 1.64, yOffset: 0.08, tilt: -0.09 },
];

const CURVE_SEGMENTS = 36;
const RING_SEGMENTS = 96;
const AMBIENT_DUST_COUNT = 72;

// Minimal 4x4 perspective + view math
function createPerspective(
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

function rotatePoint(p: Vec3, rotY: number, rotX: number): Vec3 {
  const cy = Math.cos(rotY);
  const sy = Math.sin(rotY);
  const x1 = p.x * cy - p.z * sy;
  const z1 = p.x * sy + p.z * cy;
  const cx = Math.cos(rotX);
  const sx = Math.sin(rotX);
  const y2 = p.y * cx - z1 * sx;
  const z2 = p.y * sx + z1 * cx;
  return { x: x1, y: y2, z: z2 };
}

function quadBezier3D(p0: Vec3, p1: Vec3, p2: Vec3, t: number): Vec3 {
  const inv = 1 - t;
  return {
    x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
    y: inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y,
    z: inv * inv * p0.z + 2 * inv * t * p1.z + t * t * p2.z,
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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

const LINE_VS = `
  attribute vec3 aPos;
  attribute vec4 aColor;
  uniform mat4 uProj;
  uniform float uCamZ;
  varying vec4 vColor;
  void main() {
    vec4 viewPos = vec4(aPos.x, aPos.y, aPos.z - uCamZ, 1.0);
    gl_Position = uProj * viewPos;
    vColor = aColor;
  }
`;

const LINE_FS = `
  precision mediump float;
  varying vec4 vColor;
  void main() {
    gl_FragColor = vColor;
  }
`;

const POINT_VS = `
  attribute vec3 aPos;
  attribute float aSize;
  attribute vec4 aColor;
  uniform mat4 uProj;
  uniform float uCamZ;
  uniform float uDpr;
  varying vec4 vColor;
  void main() {
    vec4 viewPos = vec4(aPos.x, aPos.y, aPos.z - uCamZ, 1.0);
    gl_Position = uProj * viewPos;
    float dist = max(1.2, -viewPos.z);
    gl_PointSize = (aSize * uDpr * 4.2) / dist;
    vColor = aColor;
  }
`;

const POINT_FS = `
  precision mediump float;
  varying vec4 vColor;
  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float r = length(uv) * 2.0;
    if (r > 1.0) discard;
    float core = exp(-r * r * 5.5);
    float halo = pow(1.0 - r, 2.2) * 0.65;
    float alpha = (core + halo) * vColor.a;
    vec3 col = mix(vColor.rgb, vec3(1.0, 0.96, 0.91), core * 0.55);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function SystemHubDiagram({
  highlightedCapability = null,
  onClearCapability,
  onAskRecordOfTruth,
}: SystemHubDiagramProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const centerBtnRef = useRef<HTMLButtonElement | null>(null);

  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [centerAwake, setCenterAwake] = useState(false);

  const stateRef = useRef({
    expandedIdx: null as number | null,
    hoveredIdx: null as number | null,
    highlightedCapability: null as CapabilityId | null,
    rippleStart: -10000,
    targetYaw: 0,
    targetPitch: 0.24,
    yaw: 0,
    pitch: 0.24,
  });

  stateRef.current.expandedIdx = expandedIdx;
  stateRef.current.hoveredIdx = hoveredIdx;
  stateRef.current.highlightedCapability = highlightedCapability;

  const activeCapabilityObj = highlightedCapability
    ? (CAPABILITIES.find((c) => c.id === highlightedCapability) ?? null)
    : null;

  useEffect(() => {
    if (!highlightedCapability) return;
    const firstMatchIdx = PROJECTS.findIndex((p) =>
      p.capabilities.includes(highlightedCapability),
    );
    if (firstMatchIdx >= 0) {
      setExpandedIdx(firstMatchIdx);
    }
  }, [highlightedCapability]);

  useEffect(() => {
    if (expandedIdx === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpandedIdx(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expandedIdx]);

  // WebGL 3D Sculptural Constellation Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const gl =
      canvas.getContext("webgl", {
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      }) ?? null;

    if (!gl) return;

    const lineProg = createProgram(gl, LINE_VS, LINE_FS);
    const pointProg = createProgram(gl, POINT_VS, POINT_FS);
    if (!lineProg || !pointProg) return;

    const linePosLoc = gl.getAttribLocation(lineProg, "aPos");
    const lineColLoc = gl.getAttribLocation(lineProg, "aColor");
    const lineProjLoc = gl.getUniformLocation(lineProg, "uProj");
    const lineCamZLoc = gl.getUniformLocation(lineProg, "uCamZ");

    const pointPosLoc = gl.getAttribLocation(pointProg, "aPos");
    const pointSizeLoc = gl.getAttribLocation(pointProg, "aSize");
    const pointColLoc = gl.getAttribLocation(pointProg, "aColor");
    const pointProjLoc = gl.getUniformLocation(pointProg, "uProj");
    const pointCamZLoc = gl.getUniformLocation(pointProg, "uCamZ");
    const pointDprLoc = gl.getUniformLocation(pointProg, "uDpr");

    const lineBuffer = gl.createBuffer();
    const pointBuffer = gl.createBuffer();

    // Deterministic ambient dust in 3D space
    const dustSeeds = Array.from({ length: AMBIENT_DUST_COUNT }, (_, i) => {
      const a = i * 2.39996;
      const r = 0.75 + ((i * 19) % 100) / 55;
      const y = (((i * 37) % 100) / 100 - 0.5) * 1.6;
      const speed = 0.04 + ((i * 13) % 10) * 0.008;
      const size = 2.2 + ((i * 7) % 4) * 1.1;
      return { a, r, y, speed, size };
    });

    let width = stage.clientWidth;
    let height = stage.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = stage.clientWidth || 640;
      height = stage.clientHeight || 420;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const onPointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      stateRef.current.targetYaw = nx * 0.28;
      stateRef.current.targetPitch = 0.24 + ny * 0.16;
    };

    const onPointerLeave = () => {
      stateRef.current.targetYaw = 0;
      stateRef.current.targetPitch = 0.24;
    };

    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    const startTime = performance.now();

    const render = (now: number) => {
      const t = (now - startTime) * 0.001;
      const st = stateRef.current;

      // Smooth damped camera parallax
      st.yaw += (st.targetYaw - st.yaw) * 0.05;
      st.pitch += (st.targetPitch - st.pitch) * 0.05;

      const isNarrow = width < 640;
      const camZ = isNarrow ? 5.15 : 4.25;
      const fovRad = (isNarrow ? 48 : 42) * (Math.PI / 180);
      const aspect = Math.max(0.5, width / Math.max(1, height));
      const proj = createPerspective(fovRad, aspect, 0.1, 20);

      // Gentle orbital rotation (pauses slightly when inspecting)
      const orbitDrift =
        st.expandedIdx !== null ? t * 0.025 : t * 0.075;

      const rippleAge = (now - st.rippleStart) * 0.001;
      const rippleActive = rippleAge >= 0 && rippleAge < 1.8;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

      // Build line vertices: [x, y, z, r, g, b, a]
      const lineData: number[] = [];
      // Build point vertices: [x, y, z, size, r, g, b, a]
      const pointData: number[] = [];

      // 1. Two delicate 3D orbital rings
      const rings = [
        { rx: 1.62, rz: 1.42, tiltX: 0.18, tiltZ: 0.08, alpha: 0.13 },
        { rx: 1.05, rz: 0.95, tiltX: -0.22, tiltZ: -0.12, alpha: 0.1 },
      ];
      for (const ring of rings) {
        for (let i = 0; i < RING_SEGMENTS; i++) {
          const a0 = (i / RING_SEGMENTS) * Math.PI * 2;
          const a1 = ((i + 1) / RING_SEGMENTS) * Math.PI * 2;
          const p0Raw: Vec3 = {
            x: Math.cos(a0) * ring.rx,
            y: Math.sin(a0) * ring.tiltX + Math.cos(a0) * ring.tiltZ,
            z: Math.sin(a0) * ring.rz,
          };
          const p1Raw: Vec3 = {
            x: Math.cos(a1) * ring.rx,
            y: Math.sin(a1) * ring.tiltX + Math.cos(a1) * ring.tiltZ,
            z: Math.sin(a1) * ring.rz,
          };
          const p0 = rotatePoint(p0Raw, st.yaw, st.pitch);
          const p1 = rotatePoint(p1Raw, st.yaw, st.pitch);
          lineData.push(
            p0.x,
            p0.y,
            p0.z,
            0.92,
            0.84,
            0.74,
            ring.alpha,
            p1.x,
            p1.y,
            p1.z,
            0.92,
            0.84,
            0.74,
            ring.alpha,
          );
        }
      }

      // 2. Center Record of Truth luminous orb layers
      const breathe = 1 + Math.sin(t * 2.1) * 0.06;
      const rippleBoost = rippleActive
        ? Math.sin((rippleAge / 1.8) * Math.PI) * 0.45
        : 0;
      const centerPos = rotatePoint({ x: 0, y: 0, z: 0 }, st.yaw, st.pitch);

      // Soft outer terracotta aura
      pointData.push(
        centerPos.x,
        centerPos.y,
        centerPos.z,
        (78 + rippleBoost * 42) * breathe,
        0.84,
        0.48,
        0.32,
        0.34 + rippleBoost * 0.2,
      );
      // Warm champagne inner core
      pointData.push(
        centerPos.x,
        centerPos.y,
        centerPos.z,
        (36 + rippleBoost * 16) * breathe,
        0.98,
        0.88,
        0.78,
        0.88,
      );

      // 3. Project 3D nodes, curved silk filaments, and bidirectional light motes
      const projectedLabels: ProjectedLabel[] = [];
      const radiusScale = isNarrow ? 0.86 : 1.0;

      PROJECTS.forEach((project, idx) => {
        const seed = ORBIT_SEEDS[idx] ?? ORBIT_SEEDS[0]!;
        const angle = seed.angle + orbitDrift;
        const rawPos: Vec3 = {
          x: Math.cos(angle) * seed.radius * radiusScale,
          y:
            seed.yOffset * radiusScale +
            Math.sin(t * 0.9 + idx * 1.1) * 0.055,
          z: Math.sin(angle) * seed.radius * 0.62 * radiusScale,
        };

        const nodePos = rotatePoint(rawPos, st.yaw, st.pitch);
        const matchesCap =
          !st.highlightedCapability ||
          project.capabilities.includes(st.highlightedCapability);
        const isSelected = st.expandedIdx === idx;
        const isHovered = st.hoveredIdx === idx;
        const isReceded =
          (st.expandedIdx !== null && !isSelected) || !matchesCap;
        const isLit = isSelected || isHovered || rippleActive;

        // Curved 3D control point (lifted subtly for botanical elegance)
        const ctrlRaw: Vec3 = {
          x: rawPos.x * 0.48,
          y: rawPos.y * 0.55 + seed.tilt * 0.85,
          z: rawPos.z * 0.48 + 0.25,
        };
        const ctrlPos = rotatePoint(ctrlRaw, st.yaw, st.pitch);

        const filamentAlpha = isReceded
          ? 0.08
          : isLit
            ? 0.62
            : 0.24;
        const rCol = isLit ? 0.93 : 0.85;
        const gCol = isLit ? 0.6 : 0.72;
        const bCol = isLit ? 0.43 : 0.6;

        let prev = centerPos;
        for (let s = 1; s <= CURVE_SEGMENTS; s++) {
          const frac = s / CURVE_SEGMENTS;
          const cur = quadBezier3D(centerPos, ctrlPos, nodePos, frac);
          const segAlpha = filamentAlpha * (0.45 + 0.55 * Math.sin(frac * Math.PI));
          lineData.push(
            prev.x,
            prev.y,
            prev.z,
            rCol,
            gCol,
            bCol,
            segAlpha,
            cur.x,
            cur.y,
            cur.z,
            rCol,
            gCol,
            bCol,
            segAlpha,
          );
          prev = cur;
        }

        // Bidirectional light motes traveling along the 3D silk filament
        if (!isReceded) {
          const speed = isLit ? 0.44 : 0.2;
          const outT = (t * speed + idx * 0.17) % 1;
          const outMote = quadBezier3D(centerPos, ctrlPos, nodePos, outT);
          pointData.push(
            outMote.x,
            outMote.y,
            outMote.z,
            isLit ? 12.5 : 7.0,
            0.96,
            0.66,
            0.46,
            isLit ? 0.95 : 0.55,
          );

          if (isLit) {
            const inT = 1 - ((t * speed + idx * 0.17 + 0.5) % 1);
            const inMote = quadBezier3D(centerPos, ctrlPos, nodePos, inT);
            pointData.push(
              inMote.x,
              inMote.y,
              inMote.z,
              10.5,
              0.98,
              0.9,
              0.8,
              0.85,
            );
          }
        }

        // Ripple wave outward when center Record of Truth is clicked
        if (rippleActive) {
          const rt = Math.min(1, rippleAge / 1.15);
          const rp = quadBezier3D(centerPos, ctrlPos, nodePos, rt);
          pointData.push(
            rp.x,
            rp.y,
            rp.z,
            16 * (1 - rt * 0.4),
            0.98,
            0.78,
            0.58,
            (1 - rt) * 0.95,
          );
        }

        // Sculpted project node sphere
        const depthNorm = Math.max(0, Math.min(1, (nodePos.z + 1.4) / 2.8));
        pointData.push(
          nodePos.x,
          nodePos.y,
          nodePos.z,
          isLit ? 22 : isReceded ? 10 : 14 + depthNorm * 4,
          isLit ? 0.96 : 0.92,
          isLit ? 0.68 : 0.82,
          isLit ? 0.5 : 0.72,
          isReceded ? 0.22 : isLit ? 0.98 : 0.65 + depthNorm * 0.28,
        );

        // Project 3D node coordinate -> 2D CSS pixel position for crisp serif label
        const vz = nodePos.z - camZ;
        const clipX = (nodePos.x * proj[0]!) / -vz;
        const clipY = (nodePos.y * proj[5]!) / -vz;
        const screenX = (clipX * 0.5 + 0.5) * width;
        const screenY = (1 - (clipY * 0.5 + 0.5)) * height;

        projectedLabels.push({
          x: screenX,
          y: screenY,
          scale: 0.88 + depthNorm * 0.16,
          depth: depthNorm,
        });
      });

      // 4. Subtle ambient gold-dust particles floating in 3D space
      for (const d of dustSeeds) {
        const a = d.a + t * d.speed;
        const dp = rotatePoint(
          {
            x: Math.cos(a) * d.r,
            y: d.y + Math.sin(t * 0.5 + d.a) * 0.08,
            z: Math.sin(a) * d.r,
          },
          st.yaw * 0.6,
          st.pitch * 0.6,
        );
        pointData.push(dp.x, dp.y, dp.z, d.size, 0.94, 0.84, 0.72, 0.22);
      }

      // Draw Lines
      gl.useProgram(lineProg);
      gl.uniformMatrix4fv(lineProjLoc, false, proj);
      gl.uniform1f(lineCamZLoc, camZ);
      gl.bindBuffer(gl.ARRAY_BUFFER, lineBuffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(lineData),
        gl.DYNAMIC_DRAW,
      );
      const lineStride = 7 * 4;
      gl.enableVertexAttribArray(linePosLoc);
      gl.vertexAttribPointer(linePosLoc, 3, gl.FLOAT, false, lineStride, 0);
      gl.enableVertexAttribArray(lineColLoc);
      gl.vertexAttribPointer(
        lineColLoc,
        4,
        gl.FLOAT,
        false,
        lineStride,
        3 * 4,
      );
      gl.drawArrays(gl.LINES, 0, lineData.length / 7);

      // Draw Glowing Points
      gl.useProgram(pointProg);
      gl.uniformMatrix4fv(pointProjLoc, false, proj);
      gl.uniform1f(pointCamZLoc, camZ);
      gl.uniform1f(pointDprLoc, dpr);
      gl.bindBuffer(gl.ARRAY_BUFFER, pointBuffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array(pointData),
        gl.DYNAMIC_DRAW,
      );
      const pointStride = 8 * 4;
      gl.enableVertexAttribArray(pointPosLoc);
      gl.vertexAttribPointer(pointPosLoc, 3, gl.FLOAT, false, pointStride, 0);
      gl.enableVertexAttribArray(pointSizeLoc);
      gl.vertexAttribPointer(
        pointSizeLoc,
        1,
        gl.FLOAT,
        false,
        pointStride,
        3 * 4,
      );
      gl.enableVertexAttribArray(pointColLoc);
      gl.vertexAttribPointer(
        pointColLoc,
        4,
        gl.FLOAT,
        false,
        pointStride,
        4 * 4,
      );
      gl.drawArrays(gl.POINTS, 0, pointData.length / 8);

      // Sync crisp HTML typography overlays directly to projected 3D coordinates
      projectedLabels.forEach((pl, idx) => {
        const el = labelRefs.current[idx];
        if (!el) return;
        const clampedX = Math.max(54, Math.min(width - 54, pl.x));
        const clampedY = Math.max(24, Math.min(height - 24, pl.y));
        el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${pl.scale.toFixed(3)})`;
        el.style.zIndex = String(Math.round(10 + pl.depth * 20));
      });

      if (centerBtnRef.current) {
        centerBtnRef.current.style.transform = `translate3d(${(width / 2).toFixed(1)}px, ${(height / 2).toFixed(1)}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      gl.deleteBuffer(lineBuffer);
      gl.deleteBuffer(pointBuffer);
      gl.deleteProgram(lineProg);
      gl.deleteProgram(pointProg);
    };
  }, []);

  const expandedProject: ProjectItem | null =
    expandedIdx !== null ? (PROJECTS[expandedIdx] ?? null) : null;

  const handleToggleProject = (idx: number) => {
    setCenterAwake(false);
    setExpandedIdx((prev) => (prev === idx ? null : idx));
  };

  const handleWakeCenter = () => {
    setExpandedIdx(null);
    setCenterAwake(true);
    stateRef.current.rippleStart = performance.now();
    setTimeout(() => setCenterAwake(false), 1800);
    onAskRecordOfTruth(
      "Hi — tell me what Oscar has been working on, or how I can check fit with a job description.",
      "Record of Truth",
    );
  };

  return (
    <div className={styles.webglStageShell}>
      {activeCapabilityObj && onClearCapability && (
        <div className={styles.webglFilterRow}>
          <span>
            Highlighting: <strong>{activeCapabilityObj.title}</strong>
          </span>
          <button
            type="button"
            className={styles.webglFilterClear}
            onClick={() => {
              setExpandedIdx(null);
              onClearCapability();
            }}
          >
            Show all
          </button>
        </div>
      )}

      <div
        ref={stageRef}
        className={styles.webglViewport}
        aria-label="Interactive 3D constellation connecting Oscar's Record of Truth to 8 projects"
      >
        <canvas ref={canvasRef} className={styles.webglCanvas} />

        {/* Center Record of Truth Interactive Target */}
        <button
          ref={centerBtnRef}
          type="button"
          className={`${styles.webglCenterTarget} ${centerAwake ? styles.webglCenterAwake : ""}`}
          onClick={handleWakeCenter}
          aria-label="Talk to Oscar's Record of Truth AI guide"
        >
          <span className={styles.webglCenterLine1}>Record</span>
          <em className={styles.webglCenterLine2}>of Truth</em>
          <span className={styles.webglCenterHint}>Ask AI</span>
        </button>

        {/* Frameless Serif Project Labels Projected Directly from 3D Coordinates */}
        {PROJECTS.map((project, idx) => {
          const isSelected = idx === expandedIdx;
          const isReceded =
            (expandedIdx !== null && expandedIdx !== idx) ||
            (highlightedCapability !== null &&
              !project.capabilities.includes(highlightedCapability));

          return (
            <button
              key={project.id}
              ref={(el) => {
                labelRefs.current[idx] = el;
              }}
              type="button"
              aria-expanded={isSelected}
              className={`${styles.webglNodeLabel} ${isSelected ? styles.webglNodeActive : ""} ${isReceded ? styles.webglNodeReceded : ""}`}
              onClick={() => handleToggleProject(idx)}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <span className={styles.webglNodeText}>{project.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Choreographed In-Place Expansion Panel */}
      <div
        className={`${styles.orbitExpandShell} ${expandedProject ? styles.orbitExpandOpen : ""}`}
        aria-live="polite"
      >
        <div className={styles.orbitExpandInner}>
          {expandedProject && (
            <div className={styles.orbitExpandCard}>
              <div className={styles.orbitExpandTop}>
                <div className={styles.hubDetailMeta}>
                  <span className={styles.monoIndex}>
                    {expandedProject.index}
                  </span>
                  <span className={styles.spreadCategory}>
                    {expandedProject.category}
                  </span>
                  <span className={styles.monoYear}>
                    {expandedProject.year}
                  </span>
                </div>
                <button
                  type="button"
                  className={styles.orbitExpandClose}
                  onClick={() => setExpandedIdx(null)}
                  aria-label="Collapse project preview"
                >
                  Close &times;
                </button>
              </div>

              <h3 className={styles.orbitExpandTitle}>
                {expandedProject.title}
              </h3>

              <div className={styles.orbitContrastRow}>
                <div className={styles.orbitContrastBox}>
                  <span className={styles.contrastTag}>Before</span>
                  <p className={styles.orbitContrastText}>
                    {expandedProject.caseStudy.before}
                  </p>
                </div>
                <div
                  className={`${styles.orbitContrastBox} ${styles.orbitContrastBoxAfter}`}
                >
                  <span className={styles.contrastTagAccent}>After</span>
                  <p className={styles.orbitContrastText}>
                    {expandedProject.caseStudy.after}
                  </p>
                </div>
              </div>

              <p className={styles.orbitLoopNote}>
                <strong>Record of Truth loop:</strong>{" "}
                {expandedProject.hubLoop.contextIn}{" "}
                {expandedProject.hubLoop.learningsBack}
              </p>

              <div className={styles.orbitExpandActions}>
                <Link
                  href={`/labs/01-warm-editorial/projects/${expandedProject.id}`}
                  className={styles.primaryBtn}
                >
                  Open full project page &rarr;
                </Link>
                <button
                  type="button"
                  className={styles.inlineGuideBtn}
                  onClick={() =>
                    onAskRecordOfTruth(
                      expandedProject.guidePrompt,
                      expandedProject.title,
                    )
                  }
                >
                  Ask Record of Truth
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {!expandedProject && (
        <p className={styles.webglWhisper}>
          Move to tilt &middot; Tap any project to expand &middot; Tap{" "}
          <strong>Record of Truth</strong> to ask my AI
        </p>
      )}
    </div>
  );
}
