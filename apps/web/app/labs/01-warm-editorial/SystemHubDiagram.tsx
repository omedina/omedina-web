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

// 8 evenly-spaced perimeter angles so nodes ALWAYS orbit around the center orb
// and NEVER cross into the center Record of Truth circle.
const BASE_ANGLES = Array.from(
  { length: 8 },
  (_, i) => (i / 8) * Math.PI * 2 - Math.PI * 0.75,
);

const CURVE_SEGMENTS = 32;
const RING_SEGMENTS = 88;
const AMBIENT_DUST_COUNT = 80;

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
    gl_PointSize = (aSize * uDpr * 4.4) / dist;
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
    float core = exp(-r * r * 6.0);
    float halo = pow(1.0 - r, 2.3) * 0.65;
    float alpha = (core + halo) * vColor.a;
    vec3 col = mix(vColor.rgb, vec3(1.0, 0.96, 0.9), core * 0.6);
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

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [centerAwake, setCenterAwake] = useState(false);

  const stateRef = useRef({
    selectedIdx: null as number | null,
    hoveredIdx: null as number | null,
    highlightedCapability: null as CapabilityId | null,
    rippleStart: -10000,
    targetYaw: 0,
    targetPitch: 0.08,
    yaw: 0,
    pitch: 0.08,
  });

  stateRef.current.selectedIdx = selectedIdx;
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
      setSelectedIdx(firstMatchIdx);
    }
  }, [highlightedCapability]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (modalProject) {
          setModalProject(null);
        } else {
          setSelectedIdx(null);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalProject]);

  // WebGL 3D Sculptural Constellation with Guaranteed Center Exclusion Zone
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

    const dustSeeds = Array.from({ length: AMBIENT_DUST_COUNT }, (_, i) => {
      const a = i * 2.39996;
      const r = 0.85 + ((i * 19) % 100) / 50;
      const y = (((i * 37) % 100) / 100 - 0.5) * 2.2;
      const speed = 0.03 + ((i * 13) % 10) * 0.006;
      const size = 2.0 + ((i * 7) % 4) * 0.95;
      return { a, r, y, speed, size };
    });

    let width = stage.clientWidth;
    let height = stage.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = stage.clientWidth || 640;
      height = stage.clientHeight || 460;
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
      stateRef.current.targetYaw = nx * 0.18;
      stateRef.current.targetPitch = 0.08 + ny * 0.12;
    };

    const onPointerLeave = () => {
      stateRef.current.targetYaw = 0;
      stateRef.current.targetPitch = 0.08;
    };

    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    const startTime = performance.now();

    const render = (now: number) => {
      const t = (now - startTime) * 0.001;
      const st = stateRef.current;

      st.yaw += (st.targetYaw - st.yaw) * 0.05;
      st.pitch += (st.targetPitch - st.pitch) * 0.05;

      const isNarrow = width < 640;
      const camZ = isNarrow ? 5.2 : 4.35;
      const fovRad = (isNarrow ? 48 : 42) * (Math.PI / 180);
      const aspect = Math.max(0.65, width / Math.max(1, height));
      const proj = createPerspective(fovRad, aspect, 0.1, 20);

      // Slow, meditative perimeter orbit (never crosses center)
      const orbitDrift = st.selectedIdx !== null ? t * 0.015 : t * 0.048;
      const rippleAge = (now - st.rippleStart) * 0.001;
      const rippleActive = rippleAge >= 0 && rippleAge < 1.8;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

      const lineData: number[] = [];
      const pointData: number[] = [];

      // 1. Sculptural 3D Rotating Geodesic Gyroscope Rings around the Center Orb
      const orbRadius = 0.38;
      const gyroRings = [
        { rx: orbRadius, ry: orbRadius, tiltY: t * 0.35, tiltX: 0.45, alpha: 0.34 },
        { rx: orbRadius * 1.12, ry: orbRadius * 1.12, tiltY: -t * 0.28, tiltX: -0.7, alpha: 0.24 },
        { rx: orbRadius * 1.24, ry: orbRadius * 1.24, tiltY: t * 0.2, tiltX: 1.15, alpha: 0.16 },
      ];
      for (const gr of gyroRings) {
        const segs = 48;
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2;
          const a1 = ((i + 1) / segs) * Math.PI * 2;
          const p0 = rotatePoint(
            rotatePoint(
              { x: Math.cos(a0) * gr.rx, y: Math.sin(a0) * gr.ry, z: 0 },
              gr.tiltY,
              gr.tiltX,
            ),
            st.yaw,
            st.pitch,
          );
          const p1 = rotatePoint(
            rotatePoint(
              { x: Math.cos(a1) * gr.rx, y: Math.sin(a1) * gr.ry, z: 0 },
              gr.tiltY,
              gr.tiltX,
            ),
            st.yaw,
            st.pitch,
          );
          lineData.push(
            p0.x, p0.y, p0.z, 0.94, 0.68, 0.5, gr.alpha,
            p1.x, p1.y, p1.z, 0.94, 0.68, 0.5, gr.alpha,
          );
        }
      }

      // 2. Delicate Outer Perimeter Track in XY Plane
      const ringRx = isNarrow ? 1.18 : 1.72;
      const ringRy = isNarrow ? 1.16 : 1.16;
      for (let i = 0; i < RING_SEGMENTS; i++) {
        const a0 = (i / RING_SEGMENTS) * Math.PI * 2;
        const a1 = ((i + 1) / RING_SEGMENTS) * Math.PI * 2;
        const p0 = rotatePoint(
          { x: Math.cos(a0) * ringRx, y: Math.sin(a0) * ringRy, z: 0 },
          st.yaw,
          st.pitch,
        );
        const p1 = rotatePoint(
          { x: Math.cos(a1) * ringRx, y: Math.sin(a1) * ringRy, z: 0 },
          st.yaw,
          st.pitch,
        );
        lineData.push(
          p0.x, p0.y, p0.z, 0.92, 0.84, 0.74, 0.11,
          p1.x, p1.y, p1.z, 0.92, 0.84, 0.74, 0.11,
        );
      }

      // 3. Center Record of Truth Luminous Core
      const breathe = 1 + Math.sin(t * 2.1) * 0.06;
      const rippleBoost = rippleActive
        ? Math.sin((rippleAge / 1.8) * Math.PI) * 0.5
        : 0;
      const centerPos = rotatePoint({ x: 0, y: 0, z: 0 }, st.yaw, st.pitch);

      pointData.push(
        centerPos.x,
        centerPos.y,
        centerPos.z,
        (76 + rippleBoost * 46) * breathe,
        0.84,
        0.48,
        0.32,
        0.36 + rippleBoost * 0.22,
      );
      pointData.push(
        centerPos.x,
        centerPos.y,
        centerPos.z,
        (34 + rippleBoost * 16) * breathe,
        0.98,
        0.89,
        0.78,
        0.86,
      );

      // 4. 8 Perimeter Project Nodes (Guaranteed Outside Center Exclusion Zone)
      const cxScreen = width / 2;
      const cyScreen = height / 2;
      const minScreenClearance = isNarrow ? 104 : 132;

      PROJECTS.forEach((project, idx) => {
        const baseA = BASE_ANGLES[idx] ?? 0;
        const angle = baseA + orbitDrift;
        const waveZ = Math.sin(angle * 2 + t * 0.45) * 0.24;

        const rawPos: Vec3 = {
          x: Math.cos(angle) * ringRx,
          y: Math.sin(angle) * ringRy,
          z: waveZ,
        };

        // Start filament cleanly at outer rim of center orb
        const startRaw: Vec3 = {
          x: Math.cos(angle) * orbRadius * 0.95,
          y: Math.sin(angle) * orbRadius * 0.95,
          z: 0,
        };

        // Graceful tangential curve control point
        const perpX = -Math.sin(angle) * 0.22;
        const perpY = Math.cos(angle) * 0.18;
        const ctrlRaw: Vec3 = {
          x: rawPos.x * 0.54 + perpX,
          y: rawPos.y * 0.54 + perpY,
          z: waveZ * 0.5 + 0.18,
        };

        const startPos = rotatePoint(startRaw, st.yaw, st.pitch);
        const ctrlPos = rotatePoint(ctrlRaw, st.yaw, st.pitch);
        const nodePos = rotatePoint(rawPos, st.yaw, st.pitch);

        const matchesCap =
          !st.highlightedCapability ||
          project.capabilities.includes(st.highlightedCapability);
        const isSelected = st.selectedIdx === idx;
        const isHovered = st.hoveredIdx === idx;
        const isReceded =
          (st.selectedIdx !== null && !isSelected) || !matchesCap;
        const isLit = isSelected || isHovered || rippleActive;

        const filamentAlpha = isReceded ? 0.08 : isLit ? 0.68 : 0.26;
        const rCol = isLit ? 0.94 : 0.86;
        const gCol = isLit ? 0.62 : 0.74;
        const bCol = isLit ? 0.44 : 0.62;

        let prev = startPos;
        for (let s = 1; s <= CURVE_SEGMENTS; s++) {
          const frac = s / CURVE_SEGMENTS;
          const cur = quadBezier3D(startPos, ctrlPos, nodePos, frac);
          const segAlpha =
            filamentAlpha * (0.4 + 0.6 * Math.sin(frac * Math.PI));
          lineData.push(
            prev.x, prev.y, prev.z, rCol, gCol, bCol, segAlpha,
            cur.x, cur.y, cur.z, rCol, gCol, bCol, segAlpha,
          );
          prev = cur;
        }

        // Bidirectional glowing motes
        if (!isReceded) {
          const speed = isLit ? 0.48 : 0.22;
          const outT = (t * speed + idx * 0.14) % 1;
          const outMote = quadBezier3D(startPos, ctrlPos, nodePos, outT);
          pointData.push(
            outMote.x,
            outMote.y,
            outMote.z,
            isLit ? 12 : 6.8,
            0.96,
            0.66,
            0.46,
            isLit ? 0.96 : 0.55,
          );

          if (isLit) {
            const inT = 1 - ((t * speed + idx * 0.14 + 0.5) % 1);
            const inMote = quadBezier3D(startPos, ctrlPos, nodePos, inT);
            pointData.push(
              inMote.x,
              inMote.y,
              inMote.z,
              10,
              0.98,
              0.9,
              0.8,
              0.88,
            );
          }
        }

        if (rippleActive) {
          const rt = Math.min(1, rippleAge / 1.15);
          const rp = quadBezier3D(startPos, ctrlPos, nodePos, rt);
          pointData.push(
            rp.x,
            rp.y,
            rp.z,
            15 * (1 - rt * 0.35),
            0.98,
            0.78,
            0.58,
            (1 - rt) * 0.95,
          );
        }

        // Sculpted glowing node + halo ring when selected
        const depthNorm = Math.max(0, Math.min(1, (nodePos.z + 0.6) / 1.2));
        pointData.push(
          nodePos.x,
          nodePos.y,
          nodePos.z,
          isLit ? 22 : isReceded ? 9.5 : 14 + depthNorm * 3,
          isLit ? 0.96 : 0.93,
          isLit ? 0.68 : 0.84,
          isLit ? 0.5 : 0.74,
          isReceded ? 0.22 : isLit ? 0.98 : 0.7 + depthNorm * 0.22,
        );

        // Project 3D node -> 2D CSS pixel with hard center-circle exclusion guard
        const vz = nodePos.z - camZ;
        let sx = (((nodePos.x * proj[0]!) / -vz) * 0.5 + 0.5) * width;
        let sy = (1 - (((nodePos.y * proj[5]!) / -vz) * 0.5 + 0.5)) * height;

        const dx = sx - cxScreen;
        const dy = sy - cyScreen;
        const dist = Math.hypot(dx, dy);
        if (dist < minScreenClearance && dist > 0.001) {
          sx = cxScreen + (dx / dist) * minScreenClearance;
          sy = cyScreen + (dy / dist) * minScreenClearance;
        }

        sx = Math.max(58, Math.min(width - 58, sx));
        sy = Math.max(26, Math.min(height - 56, sy));

        const el = labelRefs.current[idx];
        if (el) {
          const sc = 0.92 + depthNorm * 0.1;
          el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${sc.toFixed(3)})`;
          el.style.zIndex = String(Math.round(10 + depthNorm * 10));
        }
      });

      // 5. Ambient 3D gold-dust depth
      for (const d of dustSeeds) {
        const a = d.a + t * d.speed;
        const dp = rotatePoint(
          {
            x: Math.cos(a) * d.r * 1.15,
            y: d.y + Math.sin(t * 0.4 + d.a) * 0.08,
            z: Math.sin(a) * d.r * 0.5,
          },
          st.yaw * 0.5,
          st.pitch * 0.5,
        );
        pointData.push(dp.x, dp.y, dp.z, d.size, 0.94, 0.84, 0.72, 0.2);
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
      gl.enableVertexAttribArray(linePosLoc);
      gl.vertexAttribPointer(linePosLoc, 3, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(lineColLoc);
      gl.vertexAttribPointer(lineColLoc, 4, gl.FLOAT, false, 28, 12);
      gl.drawArrays(gl.LINES, 0, lineData.length / 7);

      // Draw Points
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
      gl.enableVertexAttribArray(pointPosLoc);
      gl.vertexAttribPointer(pointPosLoc, 3, gl.FLOAT, false, 32, 0);
      gl.enableVertexAttribArray(pointSizeLoc);
      gl.vertexAttribPointer(pointSizeLoc, 1, gl.FLOAT, false, 32, 12);
      gl.enableVertexAttribArray(pointColLoc);
      gl.vertexAttribPointer(pointColLoc, 4, gl.FLOAT, false, 32, 16);
      gl.drawArrays(gl.POINTS, 0, pointData.length / 8);

      if (centerBtnRef.current) {
        centerBtnRef.current.style.transform = `translate3d(${cxScreen.toFixed(1)}px, ${cyScreen.toFixed(1)}px, 0) translate(-50%, -50%)`;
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

  const selectedProject: ProjectItem | null =
    selectedIdx !== null ? (PROJECTS[selectedIdx] ?? null) : null;

  const handleToggleProject = (idx: number) => {
    setCenterAwake(false);
    setSelectedIdx((prev) => (prev === idx ? null : idx));
  };

  const handleWakeCenter = () => {
    setSelectedIdx(null);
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
              setSelectedIdx(null);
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

        {/* Center Record of Truth Interactive Orb */}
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

        {/* Frameless Serif Project Labels Strictly Orbiting the Perimeter */}
        {PROJECTS.map((project, idx) => {
          const isSelected = idx === selectedIdx;
          const isReceded =
            (selectedIdx !== null && selectedIdx !== idx) ||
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

        {/* Sleek Compact Blurb Overlay inside the WebGL Stage (Zero Bulky Card) */}
        {selectedProject && (
          <div className={styles.webglBlurbBar} role="status" aria-live="polite">
            <div className={styles.webglBlurbCopy}>
              <span className={styles.webglBlurbTitle}>
                {selectedProject.shortLabel}
              </span>
              <span className={styles.webglBlurbText}>
                {selectedProject.summary}
              </span>
            </div>
            <div className={styles.webglBlurbActions}>
              <button
                type="button"
                className={styles.webglBlurbBtnPrimary}
                onClick={() => setModalProject(selectedProject)}
              >
                Open details
              </button>
              <button
                type="button"
                className={styles.webglBlurbBtnGhost}
                onClick={() =>
                  onAskRecordOfTruth(
                    selectedProject.guidePrompt,
                    selectedProject.title,
                  )
                }
              >
                Ask AI
              </button>
              <button
                type="button"
                className={styles.webglBlurbClose}
                onClick={() => setSelectedIdx(null)}
                aria-label="Close blurb"
              >
                &times;
              </button>
            </div>
          </div>
        )}
      </div>

      {!selectedProject && (
        <p className={styles.webglWhisper}>
          Tap any project for a quick look &middot; Tap{" "}
          <strong>Record of Truth</strong> to ask my AI
        </p>
      )}

      {/* Full Editorial Project Modal (Links to Full Project Page) */}
      {modalProject && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setModalProject(null)}
        >
          <section
            className={styles.briefModal}
            role="dialog"
            aria-modal="true"
            aria-label={modalProject.title}
            onClick={(e) => e.stopPropagation()}
          >
            <header className={styles.briefHeader}>
              <div>
                <p className={styles.sectionKicker}>
                  <span className={styles.monoIndex}>{modalProject.index}</span>{" "}
                  &middot; {modalProject.category} &middot; {modalProject.year}
                </p>
                <h2 className={styles.briefTitle}>{modalProject.title}</h2>
              </div>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                onClick={() => setModalProject(null)}
              >
                Close
              </button>
            </header>

            <div className={styles.orbitContrastRow}>
              <div className={styles.orbitContrastBox}>
                <span className={styles.contrastTag}>Before</span>
                <p className={styles.orbitContrastText}>
                  {modalProject.caseStudy.before}
                </p>
              </div>
              <div
                className={`${styles.orbitContrastBox} ${styles.orbitContrastBoxAfter}`}
              >
                <span className={styles.contrastTagAccent}>After</span>
                <p className={styles.orbitContrastText}>
                  {modalProject.caseStudy.after}
                </p>
              </div>
            </div>

            <p
              className={styles.orbitLoopNote}
              style={{ marginTop: "1rem", marginBottom: "1.25rem" }}
            >
              <strong>Record of Truth loop:</strong>{" "}
              {modalProject.hubLoop.contextIn}{" "}
              {modalProject.hubLoop.learningsBack}
            </p>

            <footer className={styles.briefFooter}>
              <Link
                href={`/labs/01-warm-editorial/projects/${modalProject.id}`}
                className={styles.primaryBtn}
              >
                Open full project page &rarr;
              </Link>
              <button
                type="button"
                className={styles.inlineGuideBtn}
                onClick={() => {
                  const p = modalProject;
                  setModalProject(null);
                  onAskRecordOfTruth(p.guidePrompt, p.title);
                }}
              >
                Discuss with AI
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
