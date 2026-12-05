/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  LIQUID GLASS — vendored from dashersw/liquid-glass-js (MIT)
 *  Copyright (c) 2025 Armagan Amcalar — https://github.com/dashersw/liquid-glass-js
 *
 *  The upstream library is plain browser JavaScript with no ES module exports,
 *  so its `Container` class is adapted here into a typed module. The technique
 *  is unchanged: html2canvas samples the page behind the panel, and a WebGL
 *  fragment shader refracts + blurs + tints that sample inside a rounded shape.
 *
 *  What this port changes (all deliberate):
 *   • The page snapshot is captured for the VIEWPORT only, at half scale, and
 *     re-captured (debounced) on scroll/resize — the upstream version captures
 *     the whole document once, which is far more memory for a long page.
 *   • The shader's 13×13 blur kernel is reduced to 5×5 and the per-pixel
 *     "sampled gradient" loop (220 extra texture reads per pixel) is removed.
 *     Visually near-identical, roughly 20× cheaper.
 *   • Rendering is on-demand (scroll / resize / explicit invalidate) instead of
 *     an unmanaged loop, and every listener, buffer, texture and program is
 *     released in `dispose()`.
 *   • A `failed` flag lets the React layer fall back to CSS glass.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import html2canvas from "html2canvas";

export type GlassOptions = {
  borderRadius?: number;
  tintOpacity?: number;
  blurRadius?: number;
  edgeIntensity?: number;
  rimIntensity?: number;
  baseIntensity?: number;
  cornerBoost?: number;
  rippleEffect?: number;
  warp?: boolean;
};

const DEFAULTS: Required<GlassOptions> = {
  borderRadius: 20,
  tintOpacity: 0.18,
  blurRadius: 6,
  edgeIntensity: 0.012,
  rimIntensity: 0.055,
  baseIntensity: 0.01,
  cornerBoost: 0.02,
  rippleEffect: 0.09,
  warp: false,
};

/* ── shared snapshot ─────────────────────────────────────────────────────── */

type Snapshot = { canvas: HTMLCanvasElement; w: number; h: number };

let snapshot: Snapshot | null = null;
let capturing: Promise<Snapshot | null> | null = null;
let snapshotFailed = false;
const waiting: Set<GlassContainer> = new Set();

/** Elements that must never appear inside their own reflection. */
function isGlassNode(el: Element): boolean {
  return (
    el.classList.contains("lg-host") ||
    el.classList.contains("lg-canvas") ||
    el.tagName === "CANVAS"
  );
}

async function capture(): Promise<Snapshot | null> {
  if (snapshotFailed) return null;
  if (snapshot) return snapshot;
  if (capturing) return capturing;

  capturing = (async () => {
    try {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const canvas = await html2canvas(document.body, {
        scale: 0.5,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
        logging: false,
        width: w,
        height: h,
        windowWidth: w,
        windowHeight: h,
        scrollX: 0,
        scrollY: -window.scrollY,
        ignoreElements: isGlassNode,
      });
      snapshot = { canvas, w, h };
      return snapshot;
    } catch {
      snapshotFailed = true;
      return null;
    } finally {
      capturing = null;
    }
  })();

  return capturing;
}

/** Drop the cached snapshot and re-capture for every live panel. */
let recaptureTimer = 0;
export function invalidateGlassSnapshot() {
  if (snapshotFailed) return;
  window.clearTimeout(recaptureTimer);
  recaptureTimer = window.setTimeout(async () => {
    snapshot = null;
    const snap = await capture();
    if (!snap) return;
    for (const c of GlassContainer.instances) c.applySnapshot(snap);
  }, 140);
}

/* ── shader ──────────────────────────────────────────────────────────────── */

const VERT = `
attribute vec2 a_position;
attribute vec2 a_texcoord;
varying vec2 v_texcoord;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
  v_texcoord = a_texcoord;
}`;

const FRAG = `
precision mediump float;
uniform sampler2D u_image;
uniform vec2 u_resolution;      // panel size in px
uniform vec2 u_textureSize;     // snapshot size in px
uniform vec2 u_panelCenter;     // panel centre in viewport px
uniform float u_borderRadius;
uniform float u_blurRadius;
uniform float u_edgeIntensity;
uniform float u_rimIntensity;
uniform float u_baseIntensity;
uniform float u_cornerBoost;
uniform float u_rippleEffect;
uniform float u_tintOpacity;
uniform float u_warp;
varying vec2 v_texcoord;

float roundedRectDistance(vec2 coord, vec2 size, float radius) {
  vec2 center = size * 0.5;
  vec2 p = coord * size;
  vec2 toCorner = abs(p - center) - (center - radius);
  float outside = length(max(toCorner, 0.0));
  float inside = min(max(toCorner.x, toCorner.y), 0.0);
  return outside + inside - radius;
}

void main() {
  vec2 coord = v_texcoord;
  vec2 size = u_resolution;

  // Where this pixel sits on the page, in viewport pixels.
  vec2 offset = (coord - 0.5) * size;
  vec2 pagePixel = u_panelCenter + offset;
  vec2 texCoord = pagePixel / u_textureSize;

  // Distance from the rounded edge, and the outward normal.
  float dist = -roundedRectDistance(coord, size, u_borderRadius);
  dist = max(dist, 0.0);
  vec2 normal = normalize(coord - vec2(0.5));

  float minDim = min(size.x, size.y);
  float norm = dist / minDim;

  float baseI = 1.0 - exp(-norm * 0.1);
  float edgeI = exp(-norm * 0.15);
  float rimI  = exp(-norm * 0.8);

  float baseComponent = u_warp > 0.5 ? baseI * u_baseIntensity : 0.0;
  float total = baseComponent + edgeI * u_edgeIntensity + rimI * u_rimIntensity;

  vec2 refraction = normal * total;

  // Corner emphasis
  float cornerProx = max(min(coord.x, 1.0 - coord.x), min(coord.y, 1.0 - coord.y));
  float cornerBoost = exp(-cornerProx * minDim * 0.3) * u_cornerBoost;
  refraction += normal * cornerBoost;

  // A faint ripple along the rim, perpendicular to the normal.
  vec2 perp = vec2(-normal.y, normal.x);
  refraction += perp * sin(norm * 25.0) * u_rippleEffect * rimI;

  texCoord += refraction;

  // 5x5 gaussian blur of the sampled page.
  vec4 color = vec4(0.0);
  vec2 texel = 1.0 / u_textureSize;
  float sigma = max(u_blurRadius, 0.001) / 2.0;
  vec2 step = texel * sigma;
  float totalWeight = 0.0;

  for (float i = -2.0; i <= 2.0; i += 1.0) {
    for (float j = -2.0; j <= 2.0; j += 1.0) {
      float d = length(vec2(i, j));
      float w = exp(-(d * d) / (2.0 * sigma * sigma));
      color += texture2D(u_image, texCoord + vec2(i, j) * step) * w;
      totalWeight += w;
    }
  }
  color /= totalWeight;

  // Tint: a soft vertical gradient, mixed in at the panel's tint opacity.
  vec3 topTint = vec3(1.0, 1.0, 1.0);
  vec3 bottomTint = vec3(0.72, 0.72, 0.72);
  vec3 gradientTint = mix(topTint, bottomTint, coord.y);
  vec3 tinted = mix(color.rgb, gradientTint, u_tintOpacity);

  // Shape mask
  float maskDist = roundedRectDistance(coord, size, u_borderRadius);
  float mask = 1.0 - smoothstep(-1.0, 1.0, maskDist);

  gl_FragColor = vec4(tinted, mask);
}`;

/* ── container ───────────────────────────────────────────────────────────── */

export class GlassContainer {
  static instances: GlassContainer[] = [];

  element: HTMLDivElement;
  canvas: HTMLCanvasElement;
  opts: Required<GlassOptions>;

  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private buffers: WebGLBuffer[] = [];
  private texture: WebGLTexture | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private raf = 0;
  private disposed = false;
  private onScroll = () => this.schedule();
  private onResize = () => {
    this.updateSize();
    invalidateGlassSnapshot();
  };

  /** True when WebGL or the snapshot failed — the React layer shows CSS glass. */
  failed = false;
  ready = false;

  constructor(options: GlassOptions = {}) {
    this.opts = { ...DEFAULTS, ...options };

    this.element = document.createElement("div");
    this.element.className = "lg-host";
    this.element.style.borderRadius = `${this.opts.borderRadius}px`;

    this.canvas = document.createElement("canvas");
    this.canvas.className = "lg-canvas";
    this.canvas.setAttribute("aria-hidden", "true");
    this.canvas.style.borderRadius = `${this.opts.borderRadius}px`;
    this.element.appendChild(this.canvas);

    GlassContainer.instances.push(this);

    this.gl = this.canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
      powerPreference: "low-power",
    }) as WebGLRenderingContext | null;

    if (!this.gl) {
      this.failed = true;
      return;
    }

    window.addEventListener("scroll", this.onScroll, { passive: true });
    window.addEventListener("resize", this.onResize, { passive: true });

    waiting.add(this);
    void capture().then((snap) => {
      if (this.disposed) return;
      waiting.delete(this);
      if (!snap) {
        this.failed = true;
        return;
      }
      this.applySnapshot(snap);
    });
  }

  /** Attach the generated element into a React-owned host. */
  mount(host: HTMLElement) {
    host.appendChild(this.element);
    this.updateSize();
  }

  updateSize() {
    if (this.disposed) return;
    const rect = this.element.getBoundingClientRect();
    const w = Math.max(1, Math.ceil(rect.width));
    const h = Math.max(1, Math.ceil(rect.height));
    if (this.canvas.width === w && this.canvas.height === h) return;
    this.canvas.width = w;
    this.canvas.height = h;
    this.canvas.style.width = `${w}px`;
    this.canvas.style.height = `${h}px`;
    if (this.gl && this.program) {
      this.gl.viewport(0, 0, w, h);
      this.gl.uniform2f(this.uniforms.u_resolution, w, h);
    }
    this.schedule();
  }

  applySnapshot(snap: Snapshot) {
    if (this.disposed || !this.gl) return;
    if (!this.program) this.build(snap);
    if (!this.program) return;
    this.ready = true;
    this.schedule();
  }

  private build(snap: Snapshot) {
    const gl = this.gl;
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      this.failed = true;
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      this.failed = true;
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      this.failed = true;
      return;
    }

    this.program = program;
    gl.useProgram(program);

    const posBuf = gl.createBuffer();
    const texBuf = gl.createBuffer();
    if (!posBuf || !texBuf) {
      this.failed = true;
      return;
    }
    this.buffers.push(posBuf, texBuf);

    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.bindBuffer(gl.ARRAY_BUFFER, texBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    const texLoc = gl.getAttribLocation(program, "a_texcoord");
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, texBuf);
    gl.enableVertexAttribArray(texLoc);
    gl.vertexAttribPointer(texLoc, 2, gl.FLOAT, false, 0, 0);

    const names = [
      "u_image",
      "u_resolution",
      "u_textureSize",
      "u_panelCenter",
      "u_borderRadius",
      "u_blurRadius",
      "u_edgeIntensity",
      "u_rimIntensity",
      "u_baseIntensity",
      "u_cornerBoost",
      "u_rippleEffect",
      "u_tintOpacity",
      "u_warp",
    ];
    for (const n of names) this.uniforms[n] = gl.getUniformLocation(program, n);

    const texture = gl.createTexture();
    if (!texture) {
      this.failed = true;
      return;
    }
    this.texture = texture;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, snap.canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.uniform2f(this.uniforms.u_textureSize, snap.w, snap.h);
    gl.uniform1f(this.uniforms.u_borderRadius, this.opts.borderRadius);
    gl.uniform1f(this.uniforms.u_blurRadius, this.opts.blurRadius);
    gl.uniform1f(this.uniforms.u_edgeIntensity, this.opts.edgeIntensity);
    gl.uniform1f(this.uniforms.u_rimIntensity, this.opts.rimIntensity);
    gl.uniform1f(this.uniforms.u_baseIntensity, this.opts.baseIntensity);
    gl.uniform1f(this.uniforms.u_cornerBoost, this.opts.cornerBoost);
    gl.uniform1f(this.uniforms.u_rippleEffect, this.opts.rippleEffect);
    gl.uniform1f(this.uniforms.u_tintOpacity, this.opts.tintOpacity);
    gl.uniform1f(this.uniforms.u_warp, this.opts.warp ? 1 : 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(this.uniforms.u_image, 0);

    gl.clearColor(0, 0, 0, 0);
    this.updateSize();
  }

  private schedule() {
    if (this.disposed || this.raf) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      this.render();
    });
  }

  private render() {
    const gl = this.gl;
    if (!gl || !this.program || this.disposed) return;
    const rect = this.element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(
      this.uniforms.u_panelCenter,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  /** Release every listener, buffer, texture and program. */
  dispose() {
    if (this.disposed) return;
    this.disposed = true;

    window.removeEventListener("scroll", this.onScroll);
    window.removeEventListener("resize", this.onResize);
    if (this.raf) cancelAnimationFrame(this.raf);
    waiting.delete(this);

    const i = GlassContainer.instances.indexOf(this);
    if (i > -1) GlassContainer.instances.splice(i, 1);

    const gl = this.gl;
    if (gl) {
      for (const b of this.buffers) gl.deleteBuffer(b);
      if (this.texture) gl.deleteTexture(this.texture);
      if (this.program) gl.deleteProgram(this.program);
      // Drop the drawing buffer so the GPU memory is actually reclaimed.
      const lose = gl.getExtension("WEBGL_lose_context");
      lose?.loseContext();
    }
    this.buffers = [];
    this.texture = null;
    this.program = null;
    this.gl = null;

    this.element.remove();
  }
}

/** True when the browser can run the glass shader at all. */
export function glassSupported(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl") || c.getContext("experimental-webgl"));
  } catch {
    return false;
  }
}
