"use client";

import { useEffect, useRef } from "react";

interface JadeOrbWebGLProps {
  size?: number;
  className?: string;
}

const VERTEX_SHADER_SOURCE = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SOURCE = `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;

  mat3 rotateY(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(
      c, 0.0, s,
      0.0, 1.0, 0.0,
      -s, 0.0, c
    );
  }

  mat3 rotateX(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat3(
      1.0, 0.0, 0.0,
      0.0, c, -s,
      0.0, s, c
    );
  }

  float meridianMask(vec3 p) {
    // Architectural latitude + longitude wireframe lines
    float lon = atan(p.x, p.z);
    float lat = asin(clamp(p.y, -1.0, 1.0));

    // 4 clean meridian arcs (every 90 deg) + subtle secondary arc
    float lonGrid = abs(sin(lon * 2.0));
    float lonLine = 1.0 - smoothstep(0.012, 0.042, lonGrid);

    // Equator + two calm parallels
    float eqLine = 1.0 - smoothstep(0.012, 0.04, abs(lat));
    float parLine = 1.0 - smoothstep(0.012, 0.038, abs(abs(lat) - 0.62));

    return max(lonLine, max(eqLine, parLine * 0.72));
  }

  void main() {
    vec2 p = vUv;
    float r = length(p);
    float radius = 0.66;

    // Soft outer emerald halo
    float halo = exp(-max(0.0, r - radius) * 5.2) * 0.42;
    halo *= smoothstep(1.0, 0.62, r);
    vec3 haloColor = vec3(0.55, 0.88, 0.73) * halo;

    if (r > radius) {
      gl_FragColor = vec4(haloColor, clamp(halo * 1.15, 0.0, 1.0));
      return;
    }

    // Analytic sphere surface normal
    vec2 sp = p / radius;
    float z = sqrt(max(0.0, 1.0 - dot(sp, sp)));
    vec3 normal = normalize(vec3(sp, z));

    // Subtle architectural rotation
    mat3 rot = rotateX(0.32) * rotateY(uTime * 0.28 + 0.55);
    vec3 frontPos = rot * normal;
    vec3 backPos = rot * vec3(normal.x, normal.y, -normal.z);

    // Lighting & translucent jade shading
    vec3 lightDir = normalize(vec3(-0.42, 0.62, 0.66));
    float diff = max(dot(normal, lightDir), 0.0);
    float fresnel = pow(1.0 - max(normal.z, 0.0), 2.35);
    float spec = pow(max(dot(reflect(-lightDir, normal), vec3(0.0, 0.0, 1.0)), 0.0), 18.0);

    vec3 deepJade = vec3(0.09, 0.24, 0.17);
    vec3 midJade = vec3(0.19, 0.44, 0.33);
    vec3 rimMint = vec3(0.76, 0.96, 0.87);

    vec3 base = mix(deepJade, midJade, 0.35 + diff * 0.65);
    base += rimMint * fresnel * 0.68;
    base += vec3(0.86, 0.99, 0.93) * spec * 0.24;

    // Wireframe meridians (front crisp, back faint for glass depth)
    float frontLines = meridianMask(frontPos);
    float backLines = meridianMask(backPos) * 0.26;
    float wire = clamp(frontLines * 0.78 + backLines, 0.0, 1.0);
    vec3 wireColor = vec3(0.82, 0.97, 0.90);

    vec3 color = mix(base, wireColor, wire * 0.72);

    // Crisp anti-aliased sphere edge blended with outer halo
    float edgeAlpha = smoothstep(radius, radius - 0.025, r);
    vec3 finalRgb = mix(haloColor, color, edgeAlpha);
    float finalAlpha = max(edgeAlpha * 0.96, clamp(halo * 1.15, 0.0, 1.0));

    gl_FragColor = vec4(finalRgb, finalAlpha);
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

function draw2DFallback(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  angle: number,
) {
  ctx.clearRect(0, 0, width, height);
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(width, height) * 0.33;

  // Outer halo
  const halo = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 1.5);
  halo.addColorStop(0, "rgba(140, 224, 186, 0.36)");
  halo.addColorStop(1, "rgba(140, 224, 186, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Jade sphere fill
  const fill = ctx.createRadialGradient(
    cx - r * 0.3,
    cy - r * 0.35,
    r * 0.1,
    cx,
    cy,
    r,
  );
  fill.addColorStop(0, "rgba(116, 188, 152, 0.85)");
  fill.addColorStop(0.55, "rgba(38, 94, 69, 0.92)");
  fill.addColorStop(1, "rgba(18, 52, 37, 0.96)");

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.clip();

  // Meridian ellipses
  ctx.strokeStyle = "rgba(210, 247, 230, 0.55)";
  ctx.lineWidth = Math.max(1, width * 0.012);

  // Equator
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.08, r * 0.98, r * 0.28, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating vertical meridians
  const rx1 = Math.max(r * 0.08, Math.abs(Math.cos(angle)) * r);
  const rx2 = Math.max(r * 0.08, Math.abs(Math.sin(angle)) * r);

  ctx.beginPath();
  ctx.ellipse(cx, cy, rx1, r * 0.98, 0.16, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(210, 247, 230, 0.32)";
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx2, r * 0.98, 0.16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Rim highlight
  ctx.strokeStyle = "rgba(206, 246, 227, 0.72)";
  ctx.lineWidth = Math.max(1, width * 0.015);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function JadeOrbWebGL({ size = 76, className }: JadeOrbWebGLProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelSize = Math.round(size * dpr);
    canvas.width = pixelSize;
    canvas.height = pixelSize;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = motionQuery.matches;

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
    };
    motionQuery.addEventListener("change", handleMotionChange);

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: "low-power",
    });

    let rafId = 0;

    if (gl) {
      const vertexShader = compileShader(
        gl,
        gl.VERTEX_SHADER,
        VERTEX_SHADER_SOURCE,
      );
      const fragmentShader = compileShader(
        gl,
        gl.FRAGMENT_SHADER,
        FRAGMENT_SHADER_SOURCE,
      );

      if (vertexShader && fragmentShader) {
        const program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vertexShader);
          gl.attachShader(program, fragmentShader);
          gl.linkProgram(program);

          if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
            const buffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
              gl.STATIC_DRAW,
            );

            const positionLoc = gl.getAttribLocation(program, "aPosition");
            const timeLoc = gl.getUniformLocation(program, "uTime");

            gl.viewport(0, 0, pixelSize, pixelSize);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            gl.useProgram(program);
            gl.enableVertexAttribArray(positionLoc);
            gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

            const start = performance.now();
            const renderFrame = (now: number) => {
              const elapsed = reduceMotion ? 0 : (now - start) / 1000;
              gl.clearColor(0, 0, 0, 0);
              gl.clear(gl.COLOR_BUFFER_BIT);
              gl.uniform1f(timeLoc, elapsed);
              gl.drawArrays(gl.TRIANGLES, 0, 6);

              if (!reduceMotion) {
                rafId = window.requestAnimationFrame(renderFrame);
              }
            };

            renderFrame(start);

            return () => {
              window.cancelAnimationFrame(rafId);
              motionQuery.removeEventListener("change", handleMotionChange);
              gl.deleteBuffer(buffer);
              gl.deleteProgram(program);
              gl.deleteShader(vertexShader);
              gl.deleteShader(fragmentShader);
            };
          }

          gl.deleteProgram(program);
        }
      }

      if (vertexShader) gl.deleteShader(vertexShader);
      if (fragmentShader) gl.deleteShader(fragmentShader);
    }

    // 2D Canvas fallback
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return () => {
        motionQuery.removeEventListener("change", handleMotionChange);
      };
    }

    const start = performance.now();
    const render2D = (now: number) => {
      const angle = reduceMotion ? 0.6 : 0.6 + ((now - start) / 1000) * 0.3;
      draw2DFallback(ctx, pixelSize, pixelSize, angle);
      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(render2D);
      }
    };
    render2D(start);

    return () => {
      window.cancelAnimationFrame(rafId);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className={className}
      style={{ width: `${size}px`, height: `${size}px`, display: "block" }}
      aria-hidden="true"
    />
  );
}
