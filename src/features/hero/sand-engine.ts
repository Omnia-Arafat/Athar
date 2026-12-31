import { fontFamily } from "@/lib/engine/fonts";
import { clamp, mix } from "@/lib/engine/math";
import type { Engine } from "@/lib/engine/run";
import { createProgram, type Program } from "@/lib/engine/webgl";
import { isStill } from "@/lib/preferences";

import { SAND_SHADER } from "./sand-shader";

type Box = [number, number, number, number];
/** The sand as a height map, for browsers without WebGL. */
interface HeightMap {
  w: number;
  h: number;
  zr: Float32Array;
  sx: Float32Array;
  g: Float32Array;
  v: Float32Array;
  t: Float32Array;
  k: Float32Array;
}

/** Height of the sun in degrees, and how deep the words are pressed. */
const SUN = 28;
const DEPTH = 1;
const HIDDEN = 9;
const SHOWN = -9;

/**
 * The hero's sand. The page's heading is carved into it, the pointer leaves a trace that the wind takes, and the hoopoe
 * walks over it. Drawn by WebGL, or by the processor (only the parts that changed) where WebGL is missing.
 */
export class SandEngine implements Engine {
  /** How far the words have been written: from `edge` to `-edge`. */
  reveal = HIDDEN;
  edge = 1;
  /** The middle of the words, in pixels from the top of the hero. */
  wordY = 0;
  ready = false;
  writing = false;

  private program: Program | null;
  private cpu: CanvasRenderingContext2D | null = null;
  /** Where the sand is seen from. It never moves: only what is pressed into the sand answers the pointer. */
  private readonly cam = [0, 2.6, 1.75];
  private half: [number, number] | null = null;
  /** Where the ripples lie low, behind the quote: the middle and the reach, on the sand. */
  private calm = [0, 0, 1, 1];
  private wordMask = document.createElement("canvas");
  private trailMask = document.createElement("canvas");
  private map: HeightMap | null = null;
  private quality = 1;
  private dirty = 3;
  private trailChanged = true;
  private trailAt = 0;
  private fadedAt = 0;
  private drawnAt = 0;
  private average = 16;
  private shownReveal = 0;
  private changed: Box | null = null;
  private trailBox: Box | null = null;
  private lastPoint: [number, number] | null = null;
  private foot = 1;
  private readonly startedAt = performance.now();
  private readonly drop = new AbortController();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly hero: HTMLElement,
    private readonly title: HTMLElement,
    private readonly rtl: boolean,
  ) {
    this.program = createProgram(canvas, SAND_SHADER);
    if (!this.program) this.cpu = canvas.getContext("2d");
    if (this.program) {
      const { gl, uniform } = this.program;
      for (const unit of [0, 1]) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      }
      gl.uniform1i(uniform("tx"), 0);
      gl.uniform1i(uniform("tr"), 1);
      gl.uniform1f(uniform("flow"), rtl ? 1 : -1);
    }
    // The heading stays in the page for readers and search engines; the sand draws it for the eye.
    if (this.program || this.cpu) title.dataset.sand = "drawn";
    if (isStill()) this.showAll();
    const { signal } = this.drop;
    hero.addEventListener("pointermove", (e) => this.drag(e), { passive: true, signal });
    hero.addEventListener("pointerleave", () => (this.lastPoint = null), { signal });
  }

  /** Fonts are in: the words can be pressed into the sand. */
  begin() {
    this.ready = true;
    this.measure();
  }

  showAll() {
    this.reveal = SHOWN;
    this.dirty = 3;
  }

  resize() {
    if (isStill()) this.showAll();
    if (this.ready) this.measure();
  }

  destroy() {
    this.drop.abort();
    this.program?.gl.getExtension("WEBGL_lose_context")?.loseContext();
    delete this.title.dataset.sand;
  }

  /** From a point on the screen to a point on the sand. */
  private hit(x: number, y: number): [number, number] {
    const W = this.hero.clientWidth,
      Hh = this.hero.clientHeight,
      O = this.cam;
    const qx = ((((x / W) * 2 - 1) * W) / Hh) * 0.38,
      qy = (1 - (y / Hh) * 2) * 0.38;
    let f = [-O[0], -O[1], 0.05 - O[2]];
    const m = Math.hypot(...f);
    f = f.map((v) => v / m);
    let r = [-f[2], 0, f[0]];
    const rm = Math.hypot(...r);
    r = r.map((v) => v / rm);
    const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const d = [0, 1, 2].map((i) => f[i] + r[i] * qx + u[i] * qy),
      t = O[1] / d[1];
    return [O[0] - d[0] * t, O[2] - d[2] * t];
  }

  private behindQuote(W: number) {
    const quote = this.hero.querySelector("figure");
    if (!quote) return [0, 99, 1, 1];
    const y = quote.offsetTop + quote.offsetHeight / 2,
      reach = quote.offsetHeight / 2 + 34;
    const [x, z] = this.hit(W / 2, y);
    return [x, z, this.hit(W / 2 + Math.min(560, W * 0.62), y)[0] - x, this.hit(W / 2, y + reach)[1] - z];
  }

  private measure() {
    if (!this.program && !this.cpu) return;
    const W = this.hero.clientWidth,
      Hh = this.hero.clientHeight;
    if (!W) return;
    const dp = Math.min(devicePixelRatio || 1, 1.25) * this.quality;
    if (this.program) {
      this.canvas.width = W * dp;
      this.canvas.height = Hh * dp;
      this.program.gl.viewport(0, 0, W * dp, Hh * dp);
    }
    const far = this.hit(W, 0),
      near = this.hit(W, Hh);
    this.half = [far[0] * 1.08, Math.max(-far[1], near[1]) * 1.08];
    this.calm = this.behindQuote(W);
    const D = 400,
      tc = this.wordMask;
    tc.width = Math.min(3000, this.half[0] * 2 * D);
    const S = tc.width / (this.half[0] * 2);
    tc.height = this.half[1] * 2 * S;
    const c = tc.getContext("2d")!,
      h = this.title,
      words = (h.textContent ?? "").trim(),
      fs = parseFloat(getComputedStyle(h).fontSize),
      cy = h.offsetTop + h.offsetHeight / 2;
    const a = this.hit(W / 2, cy),
      b = this.hit(W / 2 + 100, cy),
      px = ((b[0] - a[0]) / 100) * S;
    c.fillStyle = "#000";
    c.fillRect(0, 0, tc.width, tc.height);
    c.direction = this.rtl ? "rtl" : "ltr";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "700 " + fs * px * 1.02 + "px " + fontFamily("display");
    c.save();
    const Y = (a[1] / (2 * this.half[1]) + 0.5) * tc.height;
    c.translate(tc.width / 2, Y);
    c.scale(1, 1.16);
    c.shadowColor = "#fff";
    c.shadowBlur = Math.max(5, fs * px * 0.06);
    c.shadowOffsetX = 5000;
    c.fillStyle = "#fff";
    c.fillText(words, -5000, 0);
    c.restore();
    this.edge = c.measureText(words).width / 2 / S + 0.1;
    this.wordY = cy;
    if (!this.program) return this.build(W, Hh);
    const { gl: g } = this.program;
    this.trailMask.width = this.half[0] * 320;
    this.trailMask.height = this.half[1] * 320;
    const k = this.trailMask.getContext("2d")!;
    k.fillStyle = "#000";
    k.fillRect(0, 0, 9999, 9999);
    g.activeTexture(g.TEXTURE0);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, tc);
    this.dirty = 3;
    this.trailChanged = true;
  }

  /** Without WebGL: the height map is built once, then lit on the processor. */
  private build(W: number, Hh: number) {
    const w = Math.round(Math.min(W * 0.62, 900)),
      h = Math.round((w * Hh) / W),
      z = (this.map = {
        w,
        h,
        zr: new Float32Array(h),
        sx: new Float32Array(h),
        g: new Float32Array(w * h),
        v: new Float32Array(w * h),
        t: new Float32Array(w * h),
        k: new Float32Array(w * h),
      });
    this.canvas.width = w;
    this.canvas.height = h;
    const tw = this.wordMask.width,
      th = this.wordMask.height,
      im = this.wordMask.getContext("2d")!.getImageData(0, 0, tw, th).data,
      R = this.half!;
    const hs = (a: number, b: number) => {
        const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
        return x - Math.floor(x);
      },
      T = new Float32Array(65536);
    for (let i = 0; i < 65536; i++) T[i] = hs(i & 255, i >> 8);
    const ns = (x: number, y: number) => {
      const i = Math.floor(x),
        j = Math.floor(y);
      let a = x - i,
        b = y - j;
      a = a * a * (3 - 2 * a);
      b = b * b * (3 - 2 * b);
      const q = (m: number, n: number) => T[(m & 255) | ((n & 255) << 8)];
      return (
        (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b
      );
    };
    const [cx, cz, rx, rz] = this.calm as [number, number, number, number];
    for (let y = 0; y < h; y++) {
      const a = this.hit(W / 2, (y / h) * Hh),
        b = this.hit(W / 2 + 100, (y / h) * Hh);
      z.zr[y] = a[1];
      z.sx[y] = ((b[0] / 100) * W) / w;
      const pz = a[1],
        ty = Math.round((pz / (2 * R[1]) + 0.5) * th);
      for (let x = 0; x < w; x++) {
        const px = (x - w / 2) * z.sx[y],
          i = y * w + x,
          tx = Math.round((px / (2 * R[0]) + 0.5) * tw);
        z.v[i] = tx >= 0 && ty >= 0 && tx < tw && ty < th ? im[(ty * tw + tx) * 4] / 255 : 0;
        const o = ns(px * 1.1 + 40, pz * 1.1 + 40) * 4 + ns(px * 2.7 + 47, pz * 2.7 + 47) * 1.6,
          s = Math.sin(pz * 30 + px * 5 + o * 2.6) * 0.5 + 0.5,
          q = ((px - cx) / rx) ** 2 + ((pz - cz) / rz) ** 2,
          low = 1 - 0.86 * Math.exp(-1.3 * q * q);
        z.g[i] =
          s * s * 0.011 * low * (0.35 + ns(px * 0.9 + 43, pz * 0.9 + 43)) +
          ns(px * 0.8 + 40, pz * 0.8 + 40) * 0.09;
        z.k[i] = hs(x, y);
      }
    }
    this.shownReveal = this.reveal;
    this.shade(0, 0, w, h);
  }

  private shade(x0: number, y0: number, x1: number, y1: number) {
    const z = this.map!,
      w = z.w,
      h = z.h;
    x0 = Math.max(0, Math.floor(x0));
    y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(w, Math.ceil(x1));
    y1 = Math.min(h, Math.ceil(y1));
    if (x1 <= x0 || y1 <= y0) return;
    const el = (SUN * Math.PI) / 180,
      dep = DEPTH,
      Lx = -0.703 * Math.cos(el),
      Lz = -0.711 * Math.cos(el),
      Ly = Math.sin(el),
      sl = Math.tan(el),
      rev = this.reveal,
      S = (a: number, b: number, v: number) => {
        v = (v - a) / (b - a);
        v = v < 0 ? 0 : v > 1 ? 1 : v;
        return v * v * (3 - 2 * v);
      };
    const mk = (x: number, y: number) => {
      if (x < 0) x = 0;
      else if (x >= w) x = w - 1;
      if (y < 0) y = 0;
      else if (y >= h) y = h - 1;
      const i = y * w + x,
        v = z.v[i];
      return Math.max(
        v ? v * S(rev - 0.12, rev + 0.12, (this.rtl ? x - w / 2 : w / 2 - x) * z.sx[y]) : 0,
        z.t[i],
      );
    };
    const rl = (v: number) =>
      v < 0.03 ? 0 : dep * (-0.075 * S(0.3, 0.82, v) + 0.02 * S(0.03, 0.2, v) * (1 - S(0.2, 0.42, v)));
    const out = this.cpu!.createImageData(x1 - x0, y1 - y0),
      D = out.data;
    let o = 0;
    for (let y = y0; y < y1; y++) {
      const sx = z.sx[y],
        y2 = Math.min(h - 1, y + 1),
        ym = Math.max(0, y2 - 1),
        dz = z.zr[y2] - z.zr[ym],
        fy = 1 - y / h,
        X = (-0.703 * 0.016) / sx,
        Y = (-0.711 * 0.016) / dz,
        hz = S(0.62, 1.05, fy) * 0.55,
        ft = 1 - S(0, 0.13, fy);
      for (let x = x0; x < x1; x++) {
        const i = y * w + x,
          v = mk(x, y),
          b = rl(v),
          H = b + z.g[i],
          xr = Math.min(w - 1, x + 1),
          a = v > 0.1 ? 0.6 : 1,
          nx = (H - rl(mk(xr, y)) - z.g[y * w + xr]) / sx,
          nz = (H - rl(mk(x, y2)) - z.g[y2 * w + x]) / dz,
          m = 1 / Math.sqrt(nx * nx + 1 + nz * nz);
        let sh = 0;
        for (let q = 1; q < 12 && sh < 1; q++) {
          const e =
            rl(mk(Math.round(x + X * (q + z.k[i] - 0.5)), Math.round(y + Y * (q + z.k[i] - 0.5)))) -
            b -
            q * 0.016 * sl;
          if (e > 0) sh = Math.max(sh, S(0, 0.016, e));
        }
        let d = Math.max(0, (nx * a * Lx + Ly + nz * a * Lz) * m) / Ly;
        d = d * (1 - sh * 0.85) + Math.min(d, 0.25) * sh * 0.85;
        const t = Math.min(1, d * 0.86),
          u = Math.max(0, d - 1),
          n = (1 - 0.16 * S(0.45, 0.95, v)) * (0.94 + 0.1 * z.k[i]);
        let r = (0.37 + 0.575 * t + 0.1 * u) * n,
          g = (0.31 + 0.525 * t + 0.075 * u) * n,
          l = (0.33 + 0.3 * t + 0.03 * u) * n;
        r += (0.8 - r) * hz;
        g += (0.86 - g) * hz;
        l += (0.84 - l) * hz;
        r += (0.937 - r) * ft;
        g += (0.882 - g) * ft;
        l += (0.776 - l) * ft;
        D[o++] = r * 255;
        D[o++] = g * 255;
        D[o++] = l * 255;
        D[o++] = 255;
      }
    }
    this.cpu!.putImageData(out, x0, y0);
  }

  private pressMap(px: number, pz: number, r: number, a: number) {
    const z = this.map;
    if (!z) return;
    let lo = 0,
      hi = z.h - 1;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (z.zr[m] < pz) lo = m + 1;
      else hi = m;
    }
    const X = px / z.sx[lo] + z.w / 2,
      dz = (z.zr[Math.min(z.h - 1, lo + 1)] - z.zr[Math.max(0, lo - 1)]) / 2 || 0.003,
      rx = Math.max(2.1, (r / z.sx[lo]) * 0.6),
      ry = Math.max(1.9, (r / dz) * 0.6);
    for (let y = Math.max(0, Math.floor(lo - ry)); y <= Math.min(z.h - 1, lo + ry); y++)
      for (let x = Math.max(0, Math.floor(X - rx)); x <= Math.min(z.w - 1, X + rx); x++) {
        const q = 1 - Math.hypot((x - X) / rx, (y - lo) / ry);
        if (q > 0) {
          const i = y * z.w + x;
          z.t[i] += (0.95 - z.t[i]) * a * Math.min(1, q * 1.5);
        }
      }
    const g = (B: Box | null): Box =>
      B
        ? [Math.min(B[0], X - rx), Math.min(B[1], lo - ry), Math.max(B[2], X + rx), Math.max(B[3], lo + ry)]
        : [X - rx, lo - ry, X + rx, lo + ry];
    this.changed = g(this.changed);
    this.trailBox = g(this.trailBox);
  }

  private drawMap(n: number) {
    const z = this.map;
    if (!z) return;
    if (this.shownReveal !== this.reveal) {
      const m = z.sx[Math.round(z.h * 0.5)],
        a = Math.min(this.shownReveal, this.reveal),
        b = Math.max(this.shownReveal, this.reveal);
      this.shownReveal = this.reveal;
      if (this.rtl)
        this.shade(z.w / 2 + (a - 0.3) / z.sx[z.h - 1], z.h * 0.2, z.w / 2 + (b + 0.3) / m + 24, z.h * 0.72);
      else
        this.shade(z.w / 2 - (b + 0.3) / m - 24, z.h * 0.2, z.w / 2 - (a - 0.3) / z.sx[z.h - 1], z.h * 0.72);
    }
    if (this.trailBox && !isStill() && n - this.fadedAt > 420) {
      this.fadedAt = n;
      const [a, b, c, d] = this.trailBox.map(Math.round);
      let mx = 0;
      for (let y = Math.max(0, b); y <= Math.min(z.h - 1, d); y++)
        for (let x = Math.max(0, a); x <= Math.min(z.w - 1, c); x++) {
          const i = y * z.w + x;
          z.t[i] *= 0.9;
          if (z.t[i] > mx) mx = z.t[i];
        }
      if (mx < 0.03) {
        this.trailBox = null;
        z.t.fill(0);
      }
      this.changed = [a, b, c, d];
    }
    if (this.changed) {
      const [a, b, c, d] = this.changed;
      this.changed = null;
      this.shade(a - 3, b - 3, c + 26, d + 26);
    }
  }

  /** The visitor's trace: pressed all along the way from the last point, so a quick stroke is not dotted. */
  private drag(e: PointerEvent) {
    if (!this.half || (isStill() && !e.buttons && e.pointerType === "mouse")) return;
    const b = this.hero.getBoundingClientRect(),
      p = this.hit(e.clientX - b.left, e.clientY - b.top),
      l = this.lastPoint || p;
    this.lastPoint = p;
    const n = Math.min(40, Math.ceil(Math.hypot(p[0] - l[0], p[1] - l[1]) / 0.018)) || 1;
    for (let i = 1; i <= n; i++) this.press(mix(l[0], p[0], i / n), mix(l[1], p[1], i / n), 0.046, 0.3);
  }

  private press(x: number, z: number, r: number, a: number) {
    if (!this.program) return this.pressMap(x, z, r, a);
    const c = this.trailMask.getContext("2d")!,
      X = (x / (2 * this.half![0]) + 0.5) * this.trailMask.width,
      Y = (z / (2 * this.half![1]) + 0.5) * this.trailMask.height,
      q = r * 160;
    const g = c.createRadialGradient(X, Y, 0, X, Y, q);
    g.addColorStop(0, "rgba(255,255,255," + a + ")");
    g.addColorStop(0.45, "rgba(255,255,255," + a * 0.6 + ")");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(X - q, Y - q, q * 2, q * 2);
    this.trailAt = performance.now();
    this.trailChanged = true;
  }

  /** One footprint of the hoopoe, at a point of the screen. */
  print(sx: number, sy: number, dir: number) {
    if (!this.half) return;
    const b = this.hero.getBoundingClientRect();
    if (sy > b.bottom - 90) return;
    const p = this.hit(sx - b.left, sy - b.top);
    this.foot = -this.foot;
    const z = p[1] + this.foot * 0.035;
    for (let i = 0; i < 6; i++) {
      const t = (i / 5) * 0.075;
      for (const s of [-0.55, 0, 0.55])
        this.press(p[0] + dir * t * Math.cos(s), z + t * Math.sin(s), 0.02, 0.42);
      this.press(p[0] - dir * t * 0.5, z, 0.02, 0.4);
    }
  }

  frame(n: number) {
    if (this.cpu) return this.drawMap(n);
    if (!this.program || !this.half) return;
    const live = n - this.trailAt < 9000,
      act = this.trailChanged || this.writing;
    if (isStill() ? !(this.dirty > 0 || this.trailChanged) : !act && n - this.drawnAt < 60) return;
    const dt = n - (this.drawnAt || n);
    this.drawnAt = n;
    if (this.dirty > 0) this.dirty--;
    if (act && dt < 200) {
      this.average = mix(this.average, dt, 0.06);
      if (this.average > 24 && this.quality > 0.5 && n - this.startedAt > 1500) {
        this.quality *= 0.75;
        this.average = 16;
        this.measure();
      }
    }
    const { gl: g, uniform: u } = this.program;
    if (live && !isStill() && n - this.fadedAt > 90) {
      this.fadedAt = n;
      const c = this.trailMask.getContext("2d")!;
      c.fillStyle = "rgba(0,0,0,.027)";
      c.fillRect(0, 0, this.trailMask.width, this.trailMask.height);
      this.trailChanged = true;
    }
    if (this.trailChanged) {
      g.activeTexture(g.TEXTURE1);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, this.trailMask);
      this.trailChanged = false;
    }
    const sc = clamp(scrollY / 840, 0, 1),
      t = isStill() ? 0 : (n - this.startedAt) / 1000;
    g.uniform2f(u("res"), this.canvas.width, this.canvas.height);
    g.uniform2f(u("R"), this.half[0], this.half[1]);
    g.uniform4f(u("calm"), this.calm[0]!, this.calm[1]!, this.calm[2]!, this.calm[3]!);
    g.uniform3f(u("O"), this.cam[0], this.cam[1], this.cam[2]);
    g.uniform1f(u("T"), t);
    g.uniform1f(u("rev"), this.reveal);
    g.uniform1f(u("dep"), DEPTH);
    g.uniform1f(u("elev"), ((SUN - sc * 14) * Math.PI) / 180);
    g.uniform1f(u("azi"), -2.35 + Math.sin(t * 0.07) * 0.22 + sc * 0.5);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
