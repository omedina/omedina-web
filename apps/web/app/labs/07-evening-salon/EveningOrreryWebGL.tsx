"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SalonProject } from "./data";
import styles from "./evening-salon.module.css";

interface EveningOrreryWebGLProps {
  readonly projects: readonly SalonProject[];
  readonly selectedProject: SalonProject | null;
  readonly onSelectProject: (project: SalonProject | null) => void;
  readonly onOpenDetails: (project: SalonProject) => void;
  readonly onAskProject: (project: SalonProject) => void;
  readonly onWakeAi: (prompt?: string) => void;
}

const BG_VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const BG_FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 vUv;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uRippleAge;
  uniform float uSunRadiusPx;
  uniform float uOuterRx;
  uniform float uOuterRy;
  uniform float uInnerRx;
  uniform float uInnerRy;

  float ellipseStroke(vec2 p, vec2 radii, float thickness) {
    vec2 q = p / max(radii, vec2(1.0));
    float d = length(q) - 1.0;
    // Approximate screen-space distance to ellipse perimeter
    vec2 grad = q / max(radii, vec2(1.0));
    float pxDist = abs(d) / max(length(grad), 0.0001);
    return 1.0 - smoothstep(0.0, thickness, pxDist);
  }

  void main() {
    vec2 px = (vUv - 0.5) * uResolution;
    float dist = length(px);
    float minDim = min(uResolution.x, uResolution.y);

    // Base espresso-obsidian (#0D0B09)
    vec3 baseColor = vec3(0.051, 0.043, 0.035);
    vec3 gold = vec3(0.847, 0.682, 0.400);       // #D8AE66
    vec3 warmGold = vec3(0.953, 0.835, 0.588);   // highlight gold
    vec3 color = baseColor;

    // Seamless edge vignette mask so canvas melts invisibly into #0D0B09
    vec2 edgeNorm = abs(vUv - 0.5) * 2.0;
    float edgeFade = smoothstep(1.0, 0.72, max(edgeNorm.x, edgeNorm.y));

    // Warm golden solar corona behind Record of Truth center sun
    float breath = 1.0 + 0.06 * sin(uTime * 0.9);
    float coreGlow = exp(-dist / (uSunRadiusPx * 1.45 * breath));
    float wideHalo = exp(-dist / (minDim * 0.42));
    color += gold * coreGlow * 0.24 * edgeFade;
    color += gold * wideHalo * 0.08 * edgeFade;

    // Concentric elliptical champagne-gold orbital rings
    float rOuter = ellipseStroke(px, vec2(uOuterRx, uOuterRy), 1.35);
    float rMid = ellipseStroke(px, vec2(uOuterRx * 0.78, uOuterRy * 0.78), 1.15);
    float rInner = ellipseStroke(px, vec2(uInnerRx, uInnerRy), 1.1);

    // Subtle shimmer traveling slowly along rings
    float angle = atan(px.y, px.x);
    float shimmerOuter = 0.68 + 0.32 * sin(angle * 2.0 - uTime * 0.45);
    float shimmerInner = 0.62 + 0.38 * sin(angle * 2.0 + uTime * 0.55);

    color += gold * rOuter * 0.22 * shimmerOuter * edgeFade;
    color += gold * rMid * 0.16 * shimmerInner * edgeFade;
    color += gold * rInner * 0.20 * shimmerOuter * edgeFade;

    // Delicate diagonal celestial resonance lines (matching approved AFTER aesthetic)
    float diagScale = uOuterRy / max(uOuterRx, 1.0);
    float d1 = abs(px.y - px.x * diagScale * 0.88);
    float d2 = abs(px.y + px.x * diagScale * 0.88);
    float diagMask = smoothstep(uOuterRx * 0.98, uSunRadiusPx * 0.95, dist) *
                     smoothstep(uSunRadiusPx * 0.2, uSunRadiusPx * 0.9, dist);
    float line1 = (1.0 - smoothstep(0.0, 1.15, d1)) * diagMask;
    float line2 = (1.0 - smoothstep(0.0, 1.15, d2)) * diagMask;
    color += gold * (line1 + line2) * 0.17 * edgeFade;

    // Center sun fine golden halo rim (complements HTML button ring)
    float sunRim = 1.0 - smoothstep(0.0, 2.4, abs(dist - uSunRadiusPx));
    color += warmGold * sunRim * 0.35;

    // Golden solar ripple triggered on Record of Truth click
    if (uRippleAge >= 0.0 && uRippleAge < 2.2) {
      float progress = uRippleAge / 2.2;
      float rippleRadius = uSunRadiusPx + progress * max(uOuterRx, uOuterRy) * 1.18;
      float rippleWidth = 2.0 + progress * 14.0;
      float ring = exp(-pow((dist - rippleRadius) / rippleWidth, 2.0));
      float fade = (1.0 - progress) * (1.0 - progress);
      color += warmGold * ring * fade * 0.72 * edgeFade;
    }

    gl_FragColor = vec4(color, 1.0);
  }
`;

const DUST_VERTEX_SHADER = `
  attribute vec3 aSeed; // x: baseX (-1..1), y: baseY (-1..1), z: phase/size seed
  uniform float uTime;
  uniform vec2 uResolution;
  uniform float uDpr;
  varying float vAlpha;
  varying float vWarmth;

  void main() {
    float phase = aSeed.z * 6.2831853;
    float speed = 0.08 + fract(aSeed.z * 7.13) * 0.14;
    vec2 pos = aSeed.xy;
    pos.x += sin(uTime * speed + phase) * 0.028;
    pos.y += cos(uTime * speed * 0.85 + phase * 1.3) * 0.025;

    // Fade dust near edges so canvas stays completely borderless
    float edgeFade = smoothstep(1.0, 0.74, max(abs(pos.x), abs(pos.y)));
    float twinkle = 0.38 + 0.62 * (0.5 + 0.5 * sin(uTime * (0.7 + fract(aSeed.z * 3.7)) + phase));

    vAlpha = edgeFade * twinkle * (0.28 + 0.45 * fract(aSeed.z * 11.3));
    vWarmth = fract(aSeed.z * 5.17);

    float baseSize = 1.4 + fract(aSeed.z * 17.9) * 2.4;
    gl_PointSize = baseSize * uDpr;
    gl_Position = vec4(pos, 0.0, 1.0);
  }
`;

const DUST_FRAGMENT_SHADER = `
  precision mediump float;
  varying float vAlpha;
  varying float vWarmth;

  void main() {
    vec2 d = gl_PointCoord - vec2(0.5);
    float r = length(d);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, r);
    vec3 ivory = vec3(0.953, 0.929, 0.890); // #F3EDE3
    vec3 gold = vec3(0.847, 0.682, 0.400);  // #D8AE66
    vec3 col = mix(ivory, gold, vWarmth);
    gl_FragColor = vec4(col, soft * vAlpha);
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

interface OrbitGeometry {
  width: number;
  height: number;
  cx: number;
  cy: number;
  sunRadius: number;
  outerRx: number;
  outerRy: number;
  innerRx: number;
  innerRy: number;
  minExclusionRadius: number;
}

function computeOrbitGeometry(width: number, height: number): OrbitGeometry {
  const isCompact = width < 560;
  const sunRadius = isCompact ? 54 : 64;
  const minExclusionRadius = sunRadius + (isCompact ? 42 : 50);

  const outerRx = Math.min(width * 0.43, isCompact ? 172 : 310);
  const outerRy = Math.max(
    minExclusionRadius + 24,
    Math.min(height * 0.37, isCompact ? 132 : 168),
  );

  const innerRx = Math.max(minExclusionRadius + 14, outerRx * 0.68);
  const innerRy = Math.max(minExclusionRadius + 6, outerRy * 0.66);

  return {
    width,
    height,
    cx: width * 0.5,
    cy: height * 0.5,
    sunRadius,
    outerRx,
    outerRy,
    innerRx,
    innerRy,
    minExclusionRadius,
  };
}

/**
 * Deterministic seeded bokeh dust points so SSR/hydration and renders stay consistent.
 */
function generateDustSeeds(count: number): Float32Array {
  const data = new Float32Array(count * 3);
  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i += 1) {
    data[i * 3] = nextRand() * 1.9 - 0.95;
    data[i * 3 + 1] = nextRand() * 1.9 - 0.95;
    data[i * 3 + 2] = nextRand();
  }
  return data;
}

export function EveningOrreryWebGL({
  projects,
  selectedProject,
  onSelectProject,
  onOpenDetails,
  onAskProject,
  onWakeAi,
}: EveningOrreryWebGLProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pausedRef = useRef(false);
  const rippleStartRef = useRef<number | null>(null);
  const [sunPulsing, setSunPulsing] = useState(false);

  const triggerSunRipple = useCallback(() => {
    rippleStartRef.current = performance.now();
    setSunPulsing(true);
    window.setTimeout(() => setSunPulsing(false), 900);
    onWakeAi();
  }, [onWakeAi]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const gl =
      (canvas.getContext("webgl", {
        alpha: false,
        antialias: true,
        powerPreference: "high-performance",
      }) as WebGLRenderingContext | null) ??
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);

    let bgProgram: WebGLProgram | null = null;
    let dustProgram: WebGLProgram | null = null;
    let quadBuffer: WebGLBuffer | null = null;
    let dustBuffer: WebGLBuffer | null = null;
    const dustCount = 76;

    if (gl) {
      bgProgram = createProgram(gl, BG_VERTEX_SHADER, BG_FRAGMENT_SHADER);
      dustProgram = createProgram(gl, DUST_VERTEX_SHADER, DUST_FRAGMENT_SHADER);

      quadBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW,
      );

      dustBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, dustBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, generateDustSeeds(dustCount), gl.STATIC_DRAW);
    }

    const ctx2d = !gl ? canvas.getContext("2d") : null;

    let geometry = computeOrbitGeometry(
      stage.clientWidth || 360,
      stage.clientHeight || 380,
    );
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(300, Math.round(rect.width));
      const h = Math.max(320, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      geometry = computeOrbitGeometry(w, h);
      if (gl) {
        gl.viewport(0, 0, canvas.width, canvas.height);
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);

    let rafId = 0;
    let simTime = 0;
    let lastNow = performance.now();

    const positionProjectNodes = (t: number) => {
      const {
        width,
        height,
        cx,
        cy,
        outerRx,
        outerRy,
        innerRx,
        innerRy,
        minExclusionRadius,
      } = geometry;

      const padX = width < 480 ? 52 : 68;
      const padY = 26;

      projects.forEach((project, idx) => {
        const el = nodeRefs.current[idx];
        if (!el) return;

        const isOuter = project.ring === "outer";
        const rx = isOuter ? outerRx : innerRx;
        const ry = isOuter ? outerRy : innerRy;
        const angularVelocity = prefersReducedMotion
          ? 0
          : isOuter
            ? 0.055
            : -0.075;
        const rad = (project.baseAngleDeg * Math.PI) / 180 + t * angularVelocity;

        let x = cx + Math.cos(rad) * rx;
        let y = cy + Math.sin(rad) * ry;

        // Hard screen-space radial exclusion guard:
        // NO orbiting project can EVER enter the Record of Truth center circle.
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < minExclusionRadius) {
          const safeAngle = dist > 0.001 ? Math.atan2(dy, dx) : rad;
          x = cx + Math.cos(safeAngle) * minExclusionRadius;
          y = cy + Math.sin(safeAngle) * minExclusionRadius;
        }

        // Gentle viewport edge containment while preserving exclusion guard
        x = Math.max(padX, Math.min(width - padX, x));
        y = Math.max(padY, Math.min(height - padY, y));

        const clampedDx = x - cx;
        const clampedDy = y - cy;
        const clampedDist = Math.hypot(clampedDx, clampedDy);
        if (clampedDist < minExclusionRadius) {
          const safeAngle =
            clampedDist > 0.001 ? Math.atan2(clampedDy, clampedDx) : rad;
          x = cx + Math.cos(safeAngle) * minExclusionRadius;
          y = cy + Math.sin(safeAngle) * minExclusionRadius;
        }

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%)`;
      });
    };

    const draw2dFallback = (rippleAge: number) => {
      if (!ctx2d) return;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w * 0.5;
      const cy = h * 0.5;
      ctx2d.fillStyle = "#0D0B09";
      ctx2d.fillRect(0, 0, w, h);

      const glow = ctx2d.createRadialGradient(
        cx,
        cy,
        geometry.sunRadius * 0.3 * dpr,
        cx,
        cy,
        geometry.outerRx * 1.15 * dpr,
      );
      glow.addColorStop(0, "rgba(216, 174, 102, 0.24)");
      glow.addColorStop(0.55, "rgba(216, 174, 102, 0.06)");
      glow.addColorStop(1, "rgba(13, 11, 9, 0)");
      ctx2d.fillStyle = glow;
      ctx2d.fillRect(0, 0, w, h);

      ctx2d.strokeStyle = "rgba(216, 174, 102, 0.22)";
      ctx2d.lineWidth = dpr;
      const rings: readonly [number, number][] = [
        [geometry.outerRx * dpr, geometry.outerRy * dpr],
        [geometry.outerRx * 0.78 * dpr, geometry.outerRy * 0.78 * dpr],
        [geometry.innerRx * dpr, geometry.innerRy * dpr],
      ];
      for (const [rx, ry] of rings) {
        ctx2d.beginPath();
        ctx2d.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx2d.stroke();
      }

      if (rippleAge >= 0 && rippleAge < 2.2) {
        const p = rippleAge / 2.2;
        const r = (geometry.sunRadius + p * geometry.outerRx * 1.15) * dpr;
        ctx2d.strokeStyle = `rgba(243, 213, 150, ${(1 - p) * 0.65})`;
        ctx2d.lineWidth = 2 * dpr;
        ctx2d.beginPath();
        ctx2d.arc(cx, cy, r, 0, Math.PI * 2);
        ctx2d.stroke();
      }
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      if (!pausedRef.current && !prefersReducedMotion) {
        simTime += dt;
      }

      let rippleAge = -1;
      if (rippleStartRef.current !== null) {
        rippleAge = (now - rippleStartRef.current) / 1000;
        if (rippleAge > 2.3) {
          rippleStartRef.current = null;
          rippleAge = -1;
        }
      }

      positionProjectNodes(simTime);

      if (gl && bgProgram && dustProgram && quadBuffer && dustBuffer) {
        gl.disable(gl.BLEND);
        gl.useProgram(bgProgram);
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
        const aPos = gl.getAttribLocation(bgProgram, "aPosition");
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        gl.uniform2f(
          gl.getUniformLocation(bgProgram, "uResolution"),
          canvas.width,
          canvas.height,
        );
        gl.uniform1f(gl.getUniformLocation(bgProgram, "uTime"), simTime);
        gl.uniform1f(gl.getUniformLocation(bgProgram, "uRippleAge"), rippleAge);
        gl.uniform1f(
          gl.getUniformLocation(bgProgram, "uSunRadiusPx"),
          geometry.sunRadius * dpr,
        );
        gl.uniform1f(
          gl.getUniformLocation(bgProgram, "uOuterRx"),
          geometry.outerRx * dpr,
        );
        gl.uniform1f(
          gl.getUniformLocation(bgProgram, "uOuterRy"),
          geometry.outerRy * dpr,
        );
        gl.uniform1f(
          gl.getUniformLocation(bgProgram, "uInnerRx"),
          geometry.innerRx * dpr,
        );
        gl.uniform1f(
          gl.getUniformLocation(bgProgram, "uInnerRy"),
          geometry.innerRy * dpr,
        );
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        // Pass 2: Starlight bokeh dust
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.useProgram(dustProgram);
        gl.bindBuffer(gl.ARRAY_BUFFER, dustBuffer);
        const aSeed = gl.getAttribLocation(dustProgram, "aSeed");
        gl.enableVertexAttribArray(aSeed);
        gl.vertexAttribPointer(aSeed, 3, gl.FLOAT, false, 0, 0);

        gl.uniform1f(gl.getUniformLocation(dustProgram, "uTime"), simTime);
        gl.uniform2f(
          gl.getUniformLocation(dustProgram, "uResolution"),
          canvas.width,
          canvas.height,
        );
        gl.uniform1f(gl.getUniformLocation(dustProgram, "uDpr"), dpr);
        gl.drawArrays(gl.POINTS, 0, dustCount);
      } else {
        draw2dFallback(rippleAge);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      if (gl) {
        if (bgProgram) gl.deleteProgram(bgProgram);
        if (dustProgram) gl.deleteProgram(dustProgram);
        if (quadBuffer) gl.deleteBuffer(quadBuffer);
        if (dustBuffer) gl.deleteBuffer(dustBuffer);
      }
    };
  }, [projects]);

  return (
    <div
      className={styles.orrerySection}
      aria-label="Interactive golden celestial orrery of Oscar’s projects orbiting the Record of Truth"
    >
      <div
        ref={stageRef}
        className={styles.orreryStage}
        onMouseEnter={() => {
          pausedRef.current = true;
        }}
        onMouseLeave={() => {
          pausedRef.current = false;
        }}
      >
        <canvas
          ref={canvasRef}
          className={styles.orreryCanvas}
          aria-hidden="true"
        />

        {/* Center Sun: Record of Truth */}
        <button
          type="button"
          className={`${styles.sunButton} ${sunPulsing ? styles.sunButtonPulsing : ""}`}
          onClick={triggerSunRipple}
          aria-label="Record of Truth — click to send solar pulse and converse with Oscar’s AI"
        >
          <span className={styles.sunTitlePrimary}>Record</span>
          <span className={styles.sunTitleAccent}>of Truth</span>
        </button>

        {/* 8 Orbiting Projects */}
        {projects.map((project, index) => {
          const isSelected = selectedProject?.slug === project.slug;
          const isOuter = project.ring === "outer";
          return (
            <button
              key={project.slug}
              ref={(el) => {
                nodeRefs.current[index] = el;
              }}
              type="button"
              className={`${styles.orbitNode} ${
                isOuter ? styles.orbitNodeOuter : styles.orbitNodeInner
              } ${isSelected ? styles.orbitNodeActive : ""}`}
              onClick={() =>
                onSelectProject(isSelected ? null : project)
              }
              onFocus={() => {
                pausedRef.current = true;
              }}
              onBlur={() => {
                pausedRef.current = false;
              }}
              aria-pressed={isSelected}
              aria-label={`${project.shortLabel} (${project.category}, ${project.year}) — ${project.summary}`}
            >
              <span className={styles.orbitDot} aria-hidden="true" />
              <span className={styles.orbitLabel}>{project.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Sleek Glass Blurb Bar when a project star is selected */}
      {selectedProject && (
        <div
          className={styles.blurbBar}
          role="region"
          aria-live="polite"
          aria-label={`Selected project: ${selectedProject.shortLabel}`}
        >
          <div className={styles.blurbCopy}>
            <div className={styles.blurbMeta}>
              <span>{selectedProject.index}</span>
              <span>·</span>
              <span>{selectedProject.category}</span>
              <span>·</span>
              <span>{selectedProject.year}</span>
            </div>
            <h3 className={styles.blurbTitle}>
              {selectedProject.shortLabel} — <em>{selectedProject.title}</em>
            </h3>
            <p className={styles.blurbSummary}>{selectedProject.summary}</p>
            <p className={styles.blurbOutcome}>{selectedProject.outcome}</p>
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
              className={styles.blurbSecondaryBtn}
              onClick={() => onAskProject(selectedProject)}
            >
              Ask AI
            </button>
            <button
              type="button"
              className={styles.blurbCloseBtn}
              onClick={() => onSelectProject(null)}
              aria-label="Dismiss project blurb"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
