"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./personal-letter.module.css";

export type LetterCapabilityId =
  | "product-direction"
  | "hands-on-craft"
  | "ai-workflows"
  | "zero-to-one";

export interface LetterProject {
  slug: string;
  index: string;
  year: string;
  category: string;
  shortLabel: string;
  title: string;
  role: string;
  summary: string;
  capabilities: LetterCapabilityId[];
  before: string;
  after: string;
  owned: string[];
  outcome: string;
  askPrompt: string;
  aiAnswer: string;
}

interface PersonalLetterWebGLProps {
  projects: LetterProject[];
  highlightedCapability: LetterCapabilityId | null;
  highlightedCapabilityLabel: string | null;
  onClearCapability: () => void;
  onOpenProjectDetails: (project: LetterProject) => void;
  onAskAI: (prompt: string, contextLabel?: string) => void;
  onWakeRecordOfTruth: () => void;
}

interface Impulse {
  x: number; // normalized 0..1
  y: number; // normalized 0..1 (WebGL bottom-up)
  startTime: number;
  strength: number;
}

interface NodePosition {
  slug: string;
  x: number;
  y: number;
  angle: number;
}

const VERTEX_SHADER_SRC = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
precision highp float;

varying vec2 v_uv;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_center;
uniform vec2 u_pointer;
uniform float u_pointerActive;
uniform vec3 u_activeNode; // xy = WebGL UV, z = strength (0..1)
uniform vec4 u_impulses[4];
uniform float u_reducedMotion;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

// Distance from point p to line segment a-b, returning (distance, parameter t in 0..1)
vec2 segmentDist(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float lenSq = max(dot(ab, ab), 0.00001);
  float t = clamp(dot(p - a, ab) / lenSq, 0.0, 1.0);
  vec2 proj = a + ab * t;
  return vec2(length(p - proj), t);
}

void main() {
  vec2 res = max(u_resolution, vec2(1.0));
  vec2 uv = v_uv;
  float aspect = res.x / res.y;

  // Aspect-corrected coordinates relative to dynamic wax-seal center
  vec2 c = u_center;
  vec2 p = (uv - c) * vec2(aspect, 1.0);
  float dist = length(p);

  // Deep midnight-navy water gradient (#0F1726 -> #172238)
  vec3 deepNavy = vec3(0.0588, 0.0902, 0.1490);
  vec3 midNavy  = vec3(0.0902, 0.1333, 0.2196);
  vec3 cobalt   = vec3(0.3608, 0.5333, 0.9098); // #5C88E8
  vec3 linen    = vec3(0.9843, 0.9843, 0.9725); // #FBFBF8

  float radialBg = smoothstep(0.95, 0.0, dist);
  vec3 col = mix(deepNavy, midNavy, radialBg * 0.88);

  float t = u_reducedMotion > 0.5 ? 1.8 : u_time;

  // Concentric harmonic ink ripples radiating from the wax-seal center
  float wave1 = sin(dist * 34.0 - t * 1.28);
  float wave2 = sin(dist * 60.0 - t * 1.95 + 0.9) * 0.45;
  float wave3 = cos(dist * 17.0 - t * 0.68) * 0.35;
  float harmonic = (wave1 + wave2 + wave3) / 1.8;

  // Crisp luminous ring crests modulated by distance envelope
  float envelope = smoothstep(0.075, 0.16, dist) * smoothstep(0.90, 0.18, dist);
  float crest = pow(max(0.0, harmonic * 0.5 + 0.5), 5.6) * envelope;
  float fineRing = smoothstep(0.915, 0.995, abs(sin(dist * 25.0 - t * 0.82))) * envelope;

  col += cobalt * crest * 0.26;
  col += mix(cobalt, linen, 0.58) * fineRing * 0.125;

  // Ambient ink halo around the center wax seal
  float centerGlow = exp(-dist * 4.8);
  col += cobalt * centerGlow * 0.30;
  col += linen * exp(-dist * 10.5) * 0.17;

  // Luminous cobalt-and-linen water filament connecting center seal to active/hovered project
  if (u_activeNode.z > 0.01) {
    vec2 target = (u_activeNode.xy - c) * vec2(aspect, 1.0);
    vec2 seg = segmentDist(p, vec2(0.0), target);
    float dLine = seg.x;
    float sParam = seg.y;

    // Gentle organic water-surface shimmer along the filament
    float sway = sin(sParam * 14.0 - t * 3.1) * 0.0045 * sin(sParam * 3.14159);
    float dSway = abs(dLine - abs(sway));

    float coreFilament = exp(-pow(dSway * 125.0, 2.0));
    float haloFilament = exp(-pow(dLine * 28.0, 2.0));
    float pulseTravel = 0.65 + 0.35 * sin(sParam * 18.0 - t * 4.2);
    float endFade = smoothstep(0.04, 0.18, sParam) * smoothstep(1.0, 0.86, sParam);

    vec3 filamentCol = mix(cobalt, linen, 0.52 * coreFilament + 0.15);
    col += filamentCol * (coreFilament * 0.62 * pulseTravel + haloFilament * 0.18) * endFade * u_activeNode.z;

    // Soft caustic pool directly beneath the active project node
    float nodeDist = length(p - target);
    float nodeHalo = exp(-nodeDist * 14.0);
    float nodeRing = exp(-pow((nodeDist - 0.055) * 48.0, 2.0)) * 0.45;
    col += mix(cobalt, linen, 0.42) * (nodeHalo * 0.32 + nodeRing) * u_activeNode.z;
  }

  // Interactive click/hover shockwaves
  for (int i = 0; i < 4; i++) {
    vec4 imp = u_impulses[i];
    if (imp.w > 0.001) {
      float age = max(0.0, t - imp.z);
      if (age < 3.6) {
        vec2 ip = (imp.xy - c) * vec2(aspect, 1.0);
        float d = length(p - ip);
        float radius = age * 0.38;
        float band = exp(-pow((d - radius) * 26.0, 2.0));
        float secondary = exp(-pow((d - radius * 0.76) * 34.0, 2.0)) * 0.45;
        float fade = exp(-age * 1.15) * imp.w;
        float rippleEnergy = (band + secondary) * fade;
        col += mix(cobalt, linen, 0.50) * rippleEnergy * 0.58;
      }
    }
  }

  // Gentle water surface shimmer around pointer
  if (u_pointerActive > 0.5) {
    vec2 mp = (u_pointer - c) * vec2(aspect, 1.0);
    float md = length(p - mp);
    float mRipple = sin(md * 44.0 - t * 3.0) * 0.5 + 0.5;
    float mEnv = exp(-md * 9.5);
    col += cobalt * mRipple * mEnv * 0.14;
  }

  // Subtle vignette + archival linen micro-grain
  float vignette = smoothstep(1.12, 0.34, dist);
  col *= mix(0.75, 1.0, vignette);
  float grain = (hash(gl_FragCoord.xy + fract(t * 0.07)) - 0.5) * 0.015;
  col += grain;

  gl_FragColor = vec4(col, 1.0);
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

export function PersonalLetterWebGL({
  projects,
  highlightedCapability,
  highlightedCapabilityLabel,
  onClearCapability,
  onOpenProjectDetails,
  onAskAI,
  onWakeRecordOfTruth,
}: PersonalLetterWebGLProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [stageSize, setStageSize] = useState({ width: 760, height: 520 });
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [sealPulse, setSealPulse] = useState(false);
  const [nodePositions, setNodePositions] = useState<NodePosition[]>([]);

  const impulsesRef = useRef<Impulse[]>([
    { x: 0.5, y: 0.5, startTime: -10, strength: 0 },
    { x: 0.5, y: 0.5, startTime: -10, strength: 0 },
    { x: 0.5, y: 0.5, startTime: -10, strength: 0 },
    { x: 0.5, y: 0.5, startTime: -10, strength: 0 },
  ]);
  const impulseCursorRef = useRef(0);
  const timeRef = useRef(0);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: 0 });
  const centerNormRef = useRef({ x: 0.5, y: 0.5 }); // WebGL UV (bottom-up)
  const activeNodeRef = useRef({ x: 0.5, y: 0.5, strength: 0 });
  const reducedMotionRef = useRef(false);

  const selectedProject =
    projects.find((p) => p.slug === selectedSlug) ?? null;

  // Dynamic vertical center: shifts slightly up when bottom blurb bar is open so zero nodes collide
  const isCompactStage = stageSize.width < 520;
  const centerYRatio = selectedSlug ? (isCompactStage ? 0.39 : 0.435) : 0.5;
  const cx = stageSize.width / 2;
  const cy = stageSize.height * centerYRatio;

  // Keep shader center uniform synced with wax-seal position
  useEffect(() => {
    centerNormRef.current = {
      x: 0.5,
      y: 1 - centerYRatio,
    };
  }, [centerYRatio]);

  // Keep shader active-node filament uniform synced with hovered or selected node
  useEffect(() => {
    const focusSlug = hoveredSlug ?? selectedSlug;
    if (!focusSlug || stageSize.width <= 0 || stageSize.height <= 0) {
      activeNodeRef.current = { x: 0.5, y: 0.5, strength: 0 };
      return;
    }
    const pos = nodePositions.find((n) => n.slug === focusSlug);
    if (!pos) {
      activeNodeRef.current = { x: 0.5, y: 0.5, strength: 0 };
      return;
    }
    activeNodeRef.current = {
      x: pos.x / stageSize.width,
      y: 1 - pos.y / stageSize.height,
      strength: selectedSlug === focusSlug ? 1.0 : 0.78,
    };
  }, [hoveredSlug, selectedSlug, nodePositions, stageSize]);

  const triggerImpulse = useCallback(
    (normX: number, normYTopDown: number, strength = 1.0) => {
      const idx = impulseCursorRef.current % 4;
      impulseCursorRef.current += 1;
      impulsesRef.current[idx] = {
        x: Math.min(1, Math.max(0, normX)),
        y: Math.min(1, Math.max(0, 1 - normYTopDown)),
        startTime: timeRef.current,
        strength,
      };
    },
    [],
  );

  // Track stage size responsively
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Compute floating outer-perimeter node positions with AIRTIGHT radial exclusion + blurb-bar guard
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = media.matches;

    let rafId = 0;
    const count = projects.length;

    const computePositions = (elapsedSec: number) => {
      const { width, height } = stageSize;
      const compact = width < 520;
      const ultraCompact = width < 410;

      const centerX = width / 2;
      const centerY = height * (selectedSlug ? (compact ? 0.39 : 0.435) : 0.5);

      // Center wax-seal visual radius + generous safety clearance (airtight on 375px mobile)
      const sealRadius = ultraCompact ? 45 : compact ? 50 : 64;
      const safetyBuffer = ultraCompact ? 48 : compact ? 54 : 70;
      const minExclusionR = sealRadius + safetyBuffer;

      // Safe viewport bounds: clear top bar, side edges, AND bottom blurb bar when open
      const padX = ultraCompact ? 54 : compact ? 64 : 86;
      const topSafeY = compact ? 54 : 56;
      const bottomBlurbReserve = selectedSlug
        ? ultraCompact
          ? 148
          : compact
            ? 136
            : 108
        : compact
          ? 34
          : 44;
      const bottomSafeY = height - bottomBlurbReserve;

      // Outer ellipse radii fit cleanly inside the remaining safe canvas
      const availRx = Math.max(minExclusionR + 4, width / 2 - padX);
      const availRyUp = Math.max(minExclusionR + 4, centerY - topSafeY);
      const availRyDown = Math.max(minExclusionR + 4, bottomSafeY - centerY);
      const availRy = Math.min(availRyUp, availRyDown);

      const rx = Math.min(availRx, width * (compact ? 0.40 : 0.39));
      const ry = Math.min(availRy, height * (selectedSlug ? 0.31 : 0.365));

      const next: NodePosition[] = projects.map((proj, i) => {
        // Staggered angle so no node sits directly at 6 o'clock over the blurb bar
        const baseAngle = -Math.PI / 2 + (i * Math.PI * 2) / count + 0.22;
        const motionAmp = reducedMotionRef.current ? 0 : 1;
        const angleDrift =
          Math.sin(elapsedSec * 0.30 + i * 1.15) * 0.04 * motionAmp;
        const radialDrift =
          Math.cos(elapsedSec * 0.42 + i * 1.7) * (compact ? 3 : 6) * motionAmp;

        const angle = baseAngle + angleDrift;
        let px = centerX + Math.cos(angle) * (rx + radialDrift);
        let py = centerY + Math.sin(angle) * (ry + radialDrift * 0.65);

        // Pass 1: Clamp inside safe box (clears edges + bottom blurb bar)
        px = Math.min(width - padX, Math.max(padX, px));
        py = Math.min(bottomSafeY, Math.max(topSafeY, py));

        // Pass 2: AIRTIGHT screen-space radial exclusion guard around center wax seal
        const dx = px - centerX;
        const dy = py - centerY;
        const dist = Math.hypot(dx, dy);
        if (dist < minExclusionR) {
          const safeAngle = dist > 0.001 ? Math.atan2(dy, dx) : angle;
          let candX = centerX + Math.cos(safeAngle) * minExclusionR;
          let candY = centerY + Math.sin(safeAngle) * minExclusionR;

          // If pushing outward would breach bottomSafeY, swing horizontally along the exclusion circle
          if (candY > bottomSafeY) {
            const maxDy = Math.max(0, bottomSafeY - centerY);
            const neededDx = Math.sqrt(
              Math.max(0, minExclusionR * minExclusionR - maxDy * maxDy),
            );
            const side = dx >= 0 ? 1 : -1;
            candX = centerX + side * neededDx;
            candY = bottomSafeY;
          }

          px = Math.min(width - 44, Math.max(44, candX));
          py = Math.min(bottomSafeY, Math.max(topSafeY, candY));
        }

        return {
          slug: proj.slug,
          x: px,
          y: py,
          angle,
        };
      });

      setNodePositions(next);
    };

    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - start) * 0.001;
      computePositions(elapsed);
      if (!reducedMotionRef.current) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    computePositions(0);
    if (!reducedMotionRef.current) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [projects, stageSize, selectedSlug]);

  // WebGL Luminous Ink-on-Water Ripple Canvas (with 2D canvas fallback)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = media.matches;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: true,
      powerPreference: "high-performance",
    });

    let rafId = 0;
    const startTime = performance.now();

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(stageSize.width * dpr));
      const h = Math.max(1, Math.floor(stageSize.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      if (gl) {
        gl.viewport(0, 0, w, h);
      }
    };

    syncCanvasSize();

    if (gl) {
      const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
      const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
      const program = gl.createProgram();

      if (vert && frag && program) {
        gl.attachShader(program, vert);
        gl.attachShader(program, frag);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);

          const buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW,
          );

          const posLoc = gl.getAttribLocation(program, "a_position");
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

          const uRes = gl.getUniformLocation(program, "u_resolution");
          const uTime = gl.getUniformLocation(program, "u_time");
          const uCenter = gl.getUniformLocation(program, "u_center");
          const uPointer = gl.getUniformLocation(program, "u_pointer");
          const uPointerActive = gl.getUniformLocation(
            program,
            "u_pointerActive",
          );
          const uActiveNode = gl.getUniformLocation(program, "u_activeNode");
          const uReduced = gl.getUniformLocation(program, "u_reducedMotion");
          const uImpulses = [
            gl.getUniformLocation(program, "u_impulses[0]"),
            gl.getUniformLocation(program, "u_impulses[1]"),
            gl.getUniformLocation(program, "u_impulses[2]"),
            gl.getUniformLocation(program, "u_impulses[3]"),
          ];

          const renderGL = (now: number) => {
            syncCanvasSize();
            const elapsed = (now - startTime) * 0.001;
            timeRef.current = elapsed;

            gl.uniform2f(uRes, canvas.width, canvas.height);
            gl.uniform1f(uTime, elapsed);
            gl.uniform2f(
              uCenter,
              centerNormRef.current.x,
              centerNormRef.current.y,
            );
            gl.uniform2f(uPointer, pointerRef.current.x, pointerRef.current.y);
            gl.uniform1f(uPointerActive, pointerRef.current.active);
            gl.uniform3f(
              uActiveNode,
              activeNodeRef.current.x,
              activeNodeRef.current.y,
              activeNodeRef.current.strength,
            );
            gl.uniform1f(uReduced, reducedMotionRef.current ? 1.0 : 0.0);

            for (let i = 0; i < 4; i++) {
              const imp = impulsesRef.current[i];
              const loc = uImpulses[i];
              if (imp && loc) {
                gl.uniform4f(loc, imp.x, imp.y, imp.startTime, imp.strength);
              }
            }

            gl.drawArrays(gl.TRIANGLES, 0, 6);
            rafId = window.requestAnimationFrame(renderGL);
          };

          rafId = window.requestAnimationFrame(renderGL);

          return () => {
            window.cancelAnimationFrame(rafId);
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
            gl.deleteShader(vert);
            gl.deleteShader(frag);
          };
        }
      }
    }

    // Graceful 2D Canvas fallback if WebGL is unavailable
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const render2D = (now: number) => {
      syncCanvasSize();
      const elapsed = (now - startTime) * 0.001;
      timeRef.current = elapsed;
      const { width, height } = canvas;
      const drawCx = width * centerNormRef.current.x;
      const drawCy = height * (1 - centerNormRef.current.y);

      const bg = ctx.createRadialGradient(
        drawCx,
        drawCy,
        0,
        drawCx,
        drawCy,
        Math.max(width, height) * 0.65,
      );
      bg.addColorStop(0, "#172238");
      bg.addColorStop(1, "#0F1726");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const maxR = Math.hypot(width, height) * 0.48;
      for (let i = 0; i < 7; i++) {
        const phase = ((elapsed * 0.16 + i / 7) % 1) * maxR;
        const alpha = Math.sin((phase / maxR) * Math.PI) * 0.24;
        ctx.beginPath();
        ctx.arc(drawCx, drawCy, phase, 0, Math.PI * 2);
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(92, 136, 232, ${alpha.toFixed(3)})`
            : `rgba(251, 251, 248, ${(alpha * 0.55).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      if (!reducedMotionRef.current) {
        rafId = window.requestAnimationFrame(render2D);
      }
    };

    rafId = window.requestAnimationFrame(render2D);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [stageSize]);

  const handleStagePointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    pointerRef.current = {
      x: (event.clientX - rect.left) / rect.width,
      y: 1 - (event.clientY - rect.top) / rect.height,
      active: 1,
    };
  };

  const handleStagePointerLeave = () => {
    pointerRef.current.active = 0;
  };

  const handleCenterClick = () => {
    triggerImpulse(0.5, centerYRatio, 1.4);
    setSealPulse(true);
    window.setTimeout(() => setSealPulse(false), 650);
    onWakeRecordOfTruth();
  };

  const handleProjectClick = (proj: LetterProject, pos?: NodePosition) => {
    setSelectedSlug((prev) => (prev === proj.slug ? null : proj.slug));
    if (pos && stageSize.width > 0 && stageSize.height > 0) {
      triggerImpulse(pos.x / stageSize.width, pos.y / stageSize.height, 1.0);
    } else {
      triggerImpulse(0.5, centerYRatio, 0.85);
    }
  };

  return (
    <div
      ref={stageRef}
      className={styles.webglStage}
      onPointerMove={handleStagePointerMove}
      onPointerLeave={handleStagePointerLeave}
      aria-label="Interactive Record of Truth ink-on-water map"
    >
      <canvas
        ref={canvasRef}
        className={styles.webglCanvas}
        aria-hidden="true"
      />

      {/* Top metadata bar inside the dark water stage */}
      <div className={styles.webglTopBar}>
        <span className={styles.webglStamp}>
          <span className={styles.webglPulseDot} aria-hidden="true" />
          RECORD OF TRUTH &middot; 8 PROJECTS
        </span>

        {highlightedCapability && highlightedCapabilityLabel ? (
          <button
            type="button"
            className={styles.webglFilterPill}
            onClick={onClearCapability}
          >
            <span>Filtered: {highlightedCapabilityLabel}</span>
            <span aria-hidden="true">&times;</span>
          </button>
        ) : (
          <span className={styles.webglHint}>
            Select a node or tap the seal
          </span>
        )}
      </div>

      {/* Subtle SVG hairlines reinforcing the GLSL water filament */}
      <svg
        className={styles.webglTetherSvg}
        viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
        aria-hidden="true"
      >
        {nodePositions.map((pos) => {
          const proj = projects.find((p) => p.slug === pos.slug);
          if (!proj) return null;
          const isSelected = selectedSlug === proj.slug;
          const isHovered = hoveredSlug === proj.slug;
          const isMatch =
            highlightedCapability !== null &&
            proj.capabilities.includes(highlightedCapability);

          if (!isSelected && !isHovered && !isMatch) return null;

          return (
            <line
              key={proj.slug}
              x1={cx}
              y1={cy}
              x2={pos.x}
              y2={pos.y}
              className={
                isSelected
                  ? styles.webglTetherActive
                  : styles.webglTetherSubtle
              }
            />
          );
        })}
      </svg>

      {/* Wax-seal-inspired glowing Record of Truth center medallion */}
      <button
        type="button"
        className={`${styles.waxSealBtn} ${sealPulse ? styles.waxSealPulsing : ""}`}
        style={{ top: `${centerYRatio * 100}%` }}
        onClick={handleCenterClick}
        aria-label="Wake Record of Truth AI assistant"
      >
        <span className={styles.waxSealRingOuter} aria-hidden="true" />
        <span className={styles.waxSealRingInner} aria-hidden="true" />
        <span className={styles.waxSealMonogram} aria-hidden="true">
          OM
        </span>
        <span className={styles.waxSealTitle}>Record of Truth</span>
        <span className={styles.waxSealSub}>Tap to ask</span>
      </button>

      {/* 8 Projects floating on the outer ripple perimeter */}
      {nodePositions.map((pos) => {
        const proj = projects.find((p) => p.slug === pos.slug);
        if (!proj) return null;

        const isSelected = selectedSlug === proj.slug;
        const isHighlighted =
          highlightedCapability !== null &&
          proj.capabilities.includes(highlightedCapability);
        const isDimmed =
          highlightedCapability !== null && !isHighlighted && !isSelected;

        return (
          <button
            key={proj.slug}
            type="button"
            className={`${styles.rippleNode} ${isSelected ? styles.rippleNodeSelected : ""} ${isHighlighted ? styles.rippleNodeHighlighted : ""} ${isDimmed ? styles.rippleNodeDimmed : ""}`}
            style={{
              left: `${pos.x}px`,
              top: `${pos.y}px`,
            }}
            aria-pressed={isSelected}
            onMouseEnter={() => setHoveredSlug(proj.slug)}
            onMouseLeave={() =>
              setHoveredSlug((prev) => (prev === proj.slug ? null : prev))
            }
            onClick={() => handleProjectClick(proj, pos)}
          >
            <span className={styles.rippleNodeIndex}>{proj.index}</span>
            <span className={styles.rippleNodeLabel}>{proj.shortLabel}</span>
          </button>
        );
      })}

      {/* Sleek compact blurb bar inside the WebGL viewport */}
      {selectedProject && (
        <div
          className={styles.webglBlurbBar}
          role="region"
          aria-label={`${selectedProject.shortLabel} summary`}
        >
          <div className={styles.webglBlurbMeta}>
            <div className={styles.webglBlurbHeader}>
              <span className={styles.webglBlurbIndex}>
                {selectedProject.index} &middot; {selectedProject.year}
              </span>
              <strong className={styles.webglBlurbTitle}>
                {selectedProject.shortLabel} — {selectedProject.title}
              </strong>
            </div>
            <p className={styles.webglBlurbSummary}>
              {selectedProject.summary}
            </p>
          </div>

          <div className={styles.webglBlurbActions}>
            <button
              type="button"
              className={styles.webglBlurbPrimary}
              onClick={() => onOpenProjectDetails(selectedProject)}
            >
              Open details
            </button>
            <button
              type="button"
              className={styles.webglBlurbSecondary}
              onClick={() =>
                onAskAI(selectedProject.askPrompt, selectedProject.shortLabel)
              }
            >
              Ask AI
            </button>
            <button
              type="button"
              className={styles.webglBlurbClose}
              onClick={() => setSelectedSlug(null)}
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
