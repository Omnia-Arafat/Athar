import { fontFamily } from "@/lib/engine/fonts";
import { HoopoeSprite, POSE } from "@/lib/engine/hoopoe-sprite";
import { clamp, mix, pixelRatio, smoothstep } from "@/lib/engine/math";
import type { Engine } from "@/lib/engine/run";
import { isStill } from "@/lib/preferences";

interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}
type Rgb = [number, number, number];
/** A word pressed into the sand, and the stretch of the road (s0 to s1) that writes it. */
interface Word {
  el: HTMLElement;
  font: string;
  t: string;
  w: number;
  cx: number;
  fs: number;
  base: number;
  top: number;
  bot: number;
  img: HTMLCanvasElement | null;
  X: number;
  Y: number;
  W: number;
  H: number;
  x: number | null;
  i0: number;
  i1: number;
  s0: number;
  s1: number;
  end: number;
  y0: number;
}
interface Line {
  el: HTMLElement;
  f: number;
  ok?: boolean;
  hid?: boolean;
}
interface Passage {
  a: Line[];
  on: boolean;
  s: number;
  i: number;
}

/**
 * "Why Athar?": the hoopoe walks down the page with the reader, forwards only, and under every word it passes the
 * word is pressed into the sand and its text is written. The road runs from the right in Arabic, mirrored in English.
 */
export class TrailEngine implements Engine {
  private readonly words: Word[];
  private readonly texts: Passage[];
  private readonly sprite: HoopoeSprite;
  private readonly bird: {
    at: number;
    dir: number;
    want: number;
    tp: number;
    w: number;
    fly: number;
    seen: number;
    ph: number;
    goal: number;
    last: number;
    v: number;
    up: boolean;
    go: boolean;
  };
  private laidFor = "";
  private path: [number, number, number][] = [];
  private stops: [number, number][] = [];
  private calm: Area[] = [];
  private calmGrid = new Float32Array(0);
  private cols = 0;
  private sine = new Float32Array(0);
  private noise = new Float32Array(0);
  private noiseAt = 0;
  private pen!: CanvasRenderingContext2D;
  private ratio = 1;
  private size = 1;
  private length = 0;
  private printed = 0;
  private pace = 0;
  private later = 0;

  /** The fonts must be ready first: the words are measured here. */
  constructor(
    private readonly els: {
      root: HTMLElement;
      sand: HTMLCanvasElement;
      bird: HTMLElement;
      sprite: HTMLCanvasElement;
      title: HTMLElement;
      lead: HTMLElement;
      words: HTMLElement[];
      end: HTMLElement;
      say: HTMLElement;
    },
    private readonly rtl: boolean,
  ) {
    const way = rtl ? -1 : 1;
    this.bird = {
      at: 0,
      dir: way,
      want: way,
      tp: 0,
      w: 0,
      fly: 0,
      seen: 0,
      ph: 0,
      goal: 0,
      last: 0,
      v: 0,
      up: false,
      go: false,
    };
    this.sprite = new HoopoeSprite(els.sprite);
    const lines = (list: Iterable<Element>): Passage => ({
      a: [...list].map((el) => ({ el: el as HTMLElement, f: 0 })),
      on: false,
      s: 1e9,
      i: 0,
    });
    this.words = [els.title, ...els.words].map((el) => ({
      el,
      font: "",
      t: "",
      w: 0,
      cx: 0,
      fs: 0,
      base: 0,
      top: 0,
      bot: 0,
      img: null,
      X: 0,
      Y: 0,
      W: 0,
      H: 0,
      x: null,
      i0: 0,
      i1: 0,
      s0: 0,
      s1: 0,
      end: 0,
      y0: 0,
    }));
    this.texts = [
      lines([els.lead]),
      ...els.words.map((el) => lines(el.nextElementSibling!.children)),
      lines([...els.say.children].filter((el) => !("now" in (el as HTMLElement).dataset))),
    ];
    if (!isStill()) this.words.forEach((o) => (o.el.style.color = "transparent"));
    this.writeOut(0);
    this.layOut();
  }

  resize() {
    clearTimeout(this.later);
    this.later = window.setTimeout(() => this.layOut(), 160);
  }

  destroy() {
    clearTimeout(this.later);
    for (const o of this.words) o.el.style.color = "";
    for (const e of this.texts.flatMap((g) => g.a)) e.el.removeAttribute("style");
  }

  /** The road: under each word from its first letter to its last, then down beside its text. */
  private layOut() {
    const R = this.els.root.getBoundingClientRect(),
      W = R.width,
      H = this.els.end.getBoundingClientRect().top - R.top,
      key = [Math.round(W), Math.round(H), isStill()].join();
    if (key === this.laidFor || W < 1) return;
    this.laidFor = key;
    const flip = !this.rtl,
      box = (el: Element): Area => {
        const b = el.getBoundingClientRect(),
          x = b.left - R.left;
        return { x: flip ? W - x - b.width : x, y: b.top - R.top, w: b.width, h: b.height };
      },
      sm = W <= 820,
      P: [number, number][] = [],
      mk = (x: number, y: number) => P.push([x, y]) - 1;
    this.size = sm ? 0.5 : 0.85;
    const c0 = document.createElement("canvas").getContext("2d")!;
    this.words.forEach((o) => {
      const b = box(o.el),
        cs = getComputedStyle(o.el),
        fs = parseFloat(cs.fontSize);
      o.font = "700 " + fs + "px " + fontFamily("display");
      o.t = (o.el.textContent ?? "").trim();
      c0.font = o.font;
      c0.direction = this.rtl ? "rtl" : "ltr";
      const m = c0.measureText(o.t),
        as = m.fontBoundingBoxAscent,
        ds = m.fontBoundingBoxDescent;
      o.w = m.width;
      o.cx =
        cs.textAlign === "center" ? b.x + b.w / 2 : b.x + b.w - parseFloat(cs.paddingInlineStart) - o.w / 2;
      o.fs = fs;
      o.base = b.y + (b.h - as - ds) / 2 + as;
      o.top = o.base - m.actualBoundingBoxAscent;
      o.bot = o.base + m.actualBoundingBoxDescent;
      o.img = null;
    });
    const put = (o: Word, inX?: number, inY?: number) => {
      const y = o.bot + (sm ? 26 : 44),
        r = o.cx + o.w / 2,
        l = o.cx - o.w / 2;
      if (inX != null && inY != null) mk(inX, inY);
      o.i0 = mk(Math.min(r + (sm ? 0 : 26), W - 14), y);
      mk((r + l) / 2, y + 5);
      o.i1 = mk(l - (sm ? 4 : 20), y);
      return y;
    };
    const h = this.words[0]!,
      vs = this.words.slice(1),
      le = box(this.els.lead),
      tx = this.texts,
      bx = vs.map((o) => box(o.el.parentElement!));
    put(h);
    tx[0]!.i = h.i1;
    mk(Math.max(sm ? 24 : 70, Math.min(le.x, h.cx - h.w / 2) - 40), le.y + le.h * 0.5);
    if (sm) mk(Math.max(34, le.x - 26), le.y + le.h + 14);
    const heroEnd = mk(W * 0.42, le.y + le.h + (sm ? 46 : 62));
    vs.forEach((o, i) => {
      const c = bx[i]!,
        r = o.cx + o.w / 2,
        gap = c.y - (sm ? 34 : 56);
      if (sm || i % 2 === 0) {
        mk(W * 0.55, gap - (sm ? 0 : 14));
        mk(Math.min(r - 6, W - 40), Math.min(gap + 6, o.top - (sm ? 14 : 26)));
        put(o, Math.min(r + (sm ? 34 : 70), W - 14), o.top + (o.bot - o.top) * 0.5);
        tx[i + 1]!.i = o.i1;
        if (sm) {
          mk(32, o.bot + 90);
          o.end = mk(30, c.y + c.h - 30);
        } else {
          mk(W / 2 - 4, o.bot + 90);
          o.end = mk(W / 2 + 10, Math.max(c.y + c.h, o.bot + 130));
        }
      } else {
        tx[i + 1]!.i = mk(W / 2 + 6, c.y + 20);
        mk(W / 2 - 14, o.base - 20);
        put(o);
        o.end = mk(o.cx - o.w / 2 - 20, Math.max(o.bot + 120, c.y + c.h - 20));
      }
      o.y0 = c.y;
    });
    mk(W * (sm ? 0.2 : 0.27), H - 4);
    // English is the same road seen in a mirror.
    if (flip) {
      P.forEach((p) => {
        p[0] = W - p[0];
      });
      this.words.forEach((o) => {
        o.cx = W - o.cx;
      });
    }
    this.spread(W, H, box, flip);
    const L: [number, number, number][] = (this.path = [[P[0]![0], P[0]![1], 0]]);
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i - 1] ?? P[i]!,
        b = P[i]!,
        c = P[i + 1]!,
        d = P[i + 2] || c;
      for (let k = 1; k <= 40; k++) {
        const u = k / 40,
          q = (j: 0 | 1) => {
            const m0 = (c[j] - a[j]) * 0.38,
              m1 = (d[j] - b[j]) * 0.38;
            return (
              b[j] * (2 * u * u * u - 3 * u * u + 1) +
              m0 * (u * u * u - 2 * u * u + u) +
              c[j] * (3 * u * u - 2 * u * u * u) +
              m1 * (u * u * u - u * u)
            );
          },
          l = L[L.length - 1]!,
          x = clamp(q(0), 18, W - 13),
          y = q(1);
        L.push([x, y, l[2] + Math.hypot(x - l[0], y - l[1])]);
      }
    }
    const at = (i: number) => L[i * 40]![2],
      b = this.bird;
    this.length = L[L.length - 1]![2];
    this.words.forEach((o) => {
      o.s0 = at(o.i0);
      o.s1 = at(o.i1);
      o.x = null;
    });
    tx.forEach((o, i) => {
      o.s = i > 4 ? 1e9 : i ? Math.min(at(o.i), this.words[i]!.s0) : at(o.i);
    });
    const road: [number, number][] = [
      [-1e9, at(heroEnd)],
      ...vs.map((o): [number, number] => [o.y0 + (sm ? 40 : 90), at(o.end)]),
      [H - 30, this.length],
    ];
    this.stops = road;
    const k = b.last ? this.length / b.last : 0;
    b.at = isStill() ? this.length : b.at * k;
    b.goal = b.goal * k;
    b.seen = b.at;
    b.last = this.length;
    this.printed = 0;
    if (isStill())
      tx.forEach((o) => {
        o.on = true;
        o.a.forEach((e) => {
          e.f = 1e9;
        });
      });
    this.words.forEach((o) => this.press(o));
    this.carve();
    this.prints(b.seen - 30 * this.size);
    this.writeOut(0);
  }

  /** The height of the sand: ripples that bend, and lie flatter under text. What changes slowly is kept every 8px. */
  private settle(W: number, H: number) {
    const q = 8,
      c = (this.cols = Math.ceil(W / q) + 12),
      r = Math.ceil(H / q) + 12,
      G = (this.calmGrid = new Float32Array(c * r * 5));
    if (!this.sine.length) {
      this.sine = new Float32Array(2049);
      for (let i = 0; i < 2049; i++) {
        const p = (i / 2048) * 6.283185;
        this.sine[i] = Math.sin(p + 0.5 * Math.sin(p));
      }
      this.noise = new Float32Array(65536);
      for (let i = 0; i < 65536; i++) this.noise[i] = (Math.random() - 0.5) * 15;
    }
    for (let j = 0, o = 0; j < r; j++)
      for (let i = 0; i < c; i++, o += 5) {
        const x = (i - 5) * q,
          y = (j - 5) * q;
        const w =
            2.3 * Math.sin(x * 0.0041 + y * 0.0013) +
            1.2 * Math.sin(x * 0.0098 - y * 0.0036 + 1.7) +
            0.55 * Math.sin(x * 0.0215 + y * 0.0091 + 4),
          p = y * 0.112 + w * 1.7 + 1.6 * Math.sin(y * 0.0068 + x * 0.0012),
          p2 = y * 0.139 - w * 1.15 + 2.2 * Math.sin(x * 0.0052 + 1),
          m = smoothstep(0.3, 0.7, 0.5 + 0.5 * Math.sin(x * 0.0044 + y * 0.0061 + 2)),
          a = 0.62 + 0.38 * Math.sin(x * 0.0071 - y * 0.0083 + w);
        let k = 1;
        for (const c of this.calm) {
          const dx = Math.max(c.x - x, 0, x - c.x - c.w),
            dy = Math.max(c.y - y, 0, y - c.y - c.h);
          if (dx < 90 && dy < 90) k = Math.min(k, 0.3 + 0.7 * smoothstep(0, 90, Math.hypot(dx, dy)));
        }
        G[o] = p;
        G[o + 1] = p2;
        G[o + 2] = (1 - m) * a * k * 5;
        G[o + 3] = m * a * k * 5;
        G[o + 4] = Math.sin(x * 0.013 + y * 0.021 + w) * 2.2 * a * k;
      }
  }

  private height(x: number, y: number) {
    const G = this.calmGrid,
      S = this.sine,
      c = this.cols,
      X = clamp(x / 8 + 5, 0, c - 2),
      Y = Math.max(0, y / 8 + 5),
      i = X | 0,
      j = Y | 0,
      u = X - i,
      v = Y - j,
      o = (j * c + i) * 5,
      n = o + c * 5;
    if (n + 9 >= G.length) return 0;
    const a = (1 - u) * (1 - v),
      b = u * (1 - v),
      d = (1 - u) * v,
      e = u * v,
      p = (G[o] * a + G[o + 5] * b + G[n] * d + G[n + 5] * e) * 0.1591549,
      q = (G[o + 1] * a + G[o + 6] * b + G[n + 1] * d + G[n + 6] * e) * 0.1591549;
    return (
      S[((p - Math.floor(p)) * 2048) | 0] * (G[o + 2] * a + G[o + 7] * b + G[n + 2] * d + G[n + 7] * e) +
      S[((q - Math.floor(q)) * 2048) | 0] * (G[o + 3] * a + G[o + 8] * b + G[n + 3] * d + G[n + 8] * e) +
      G[o + 4] * a +
      G[o + 9] * b +
      G[n + 4] * d +
      G[n + 9] * e
    );
  }

  private shade(D: Uint8ClampedArray, i: number, gx: number, gy: number, m: number) {
    const t = clamp(0.6 - (gx * 0.42 + gy * 0.9) * 0.56, 0, 1),
      n = this.noise[(this.noiseAt = (this.noiseAt + 40503) & 65535)],
      u = t < 0.6 ? t / 0.6 : (t - 0.6) / 0.4,
      A: Rgb = t < 0.6 ? [174, 137, 96] : [231, 202, 150],
      B: Rgb = t < 0.6 ? [231, 202, 150] : [251, 231, 186],
      f = 1 - m;
    D[i] = (A[0] + (B[0] - A[0]) * u) * f + 84 * m + n;
    D[i + 1] = (A[1] + (B[1] - A[1]) * u) * f + 56 * m + n;
    D[i + 2] = (A[2] + (B[2] - A[2]) * u) * f + 35 * m + n;
    D[i + 3] = 255;
  }

  private spread(W: number, H: number, box: (el: Element) => Area, flip: boolean) {
    this.calm = [box(this.els.lead), ...this.words.slice(1).map((o) => box(o.el.nextElementSibling!))].map(
      (b) => ({ x: flip ? W - b.x - b.w : b.x, y: b.y, w: b.w, h: b.h }),
    );
    this.settle(W, H);
    const q = 2,
      w = Math.ceil(W / q),
      h = Math.ceil(H / q),
      Z = new Float32Array((w + 1) * (h + 1));
    for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) Z[j * (w + 1) + i] = this.height(i * q, j * q);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d")!,
      I = x.createImageData(w, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const z = Z[j * (w + 1) + i];
        this.shade(
          I.data,
          (j * w + i) * 4,
          (Z[j * (w + 1) + i + 1] - z) / q,
          (Z[(j + 1) * (w + 1) + i] - z) / q,
          0,
        );
      }
    x.putImageData(I, 0, 0);
    const cv = this.els.sand,
      d = (this.ratio = Math.min(pixelRatio(1.5), 12000 / H));
    cv.width = W * d;
    cv.height = H * d;
    cv.style.height = H + "px";
    const g = (this.pen = cv.getContext("2d")!);
    g.setTransform(d, 0, 0, d, 0, 0);
    g.imageSmoothingQuality = "high";
    g.drawImage(c, 0, 0, w * q, h * q);
  }

  /** A word in the same sand and the same light: a darker floor, and a raised rim. */
  private press(o: Word) {
    const q = 1 / this.ratio,
      m = 26,
      X = Math.floor(o.cx - o.w / 2 - m),
      Y = Math.floor(o.top - m),
      w = Math.ceil((o.w + 2 * m) / q),
      h = Math.ceil((o.bot - o.top + 2 * m) / q),
      c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d", { willReadFrequently: true })!;
    x.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    x.font = o.font;
    x.direction = this.rtl ? "rtl" : "ltr";
    x.textAlign = "center";
    x.fillText(o.t, o.cx - X, o.base - Y);
    x.setTransform(1, 0, 0, 1, 0, 0);
    const S = x.getImageData(0, 0, w, h).data,
      M = new Float32Array(w * h);
    for (let i = 0; i < M.length; i++) M[i] = S[i * 4 + 3] / 255;
    const blur = (A: Float32Array, r: number) => {
      let a = A;
      for (let n = 0; n < 2; n++) {
        const b = new Float32Array(w * h),
          e = new Float32Array(w * h),
          k = 1 / (2 * r + 1);
        for (let j = 0; j < h; j++) {
          let t = 0;
          for (let i = -r; i < w; i++) {
            if (i + r < w) t += a[j * w + i + r];
            if (i - r - 1 >= 0) t -= a[j * w + i - r - 1];
            if (i >= 0) b[j * w + i] = t * k;
          }
        }
        for (let i = 0; i < w; i++) {
          let t = 0;
          for (let j = -r; j < h; j++) {
            if (j + r < h) t += b[(j + r) * w + i];
            if (j - r - 1 >= 0) t -= b[(j - r - 1) * w + i];
            if (j >= 0) e[j * w + i] = t * k;
          }
        }
        a = e;
      }
      return a;
    };
    const f = this.ratio * clamp(o.fs / 140, 0.5, 1),
      N = blur(M, f < 0.8 ? 1 : Math.round(1.6 * f)),
      F = blur(M, Math.max(3, Math.round(6 * f))),
      Z = new Float32Array(w * h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const p = j * w + i;
        Z[p] = this.height(X + i * q, Y + j * q) * (1 - N[p] * 0.85) - N[p] * 9 + F[p] * (1 - N[p]) * 7;
      }
    const I = x.createImageData(w, h);
    for (let j = 0; j < h - 1; j++)
      for (let i = 0; i < w - 1; i++) {
        const p = j * w + i;
        this.shade(I.data, p * 4, (Z[p + 1] - Z[p]) / q, (Z[p + w] - Z[p]) / q, N[p] * 0.88);
        I.data[p * 4 + 3] = 255 * smoothstep(0.01, 0.12, F[p]);
      }
    x.putImageData(I, 0, 0);
    o.img = c;
    o.X = X;
    o.Y = Y;
    o.W = w * q;
    o.H = h * q;
    o.el.style.color = "transparent";
  }

  /** What the hoopoe has reached of a word shows, from the side it is written from. */
  private carve() {
    const { seen } = this.bird,
      q = this.ratio;
    for (const o of this.words) {
      if (!o.img || seen <= o.s0) continue;
      const E = o.X + o.W,
        done = seen >= o.s1,
        x = this.at(seen)[0];
      let from: number, to: number;
      if (this.rtl) {
        to = o.x ?? E;
        from = done ? o.X : clamp(x - 6, o.X, to);
      } else {
        from = o.x ?? o.X;
        to = done ? E : clamp(x + 6, from, E);
      }
      if (to - from < 0.5) continue;
      const sx = Math.floor((from - o.X) * q),
        sw = Math.min(o.img.width - sx, Math.ceil((to - o.X) * q) - sx);
      if (sw > 0) this.pen.drawImage(o.img, sx, 0, sw, o.img.height, o.X + sx / q, o.Y, sw / q, o.H);
      o.x = this.rtl ? from : to;
    }
  }

  /** Text is written line by line, from its own first side. */
  private writeOut(dt: number) {
    for (const g of this.texts) {
      let go = g.on;
      for (const e of g.a) {
        if (e.ok) continue;
        const st = e.el.style,
          set = (k: string, v: string) => {
            st.setProperty("-webkit-mask-" + k, v);
            st.setProperty("mask-" + k, v);
          };
        if (isStill()) {
          set("image", "none");
          e.ok = true;
          continue;
        }
        if (!go) {
          if (!e.hid) {
            set("image", "linear-gradient(transparent,transparent)");
            e.hid = true;
          }
          continue;
        }
        const ar = getComputedStyle(e.el).direction === "rtl",
          w = e.el.clientWidth,
          h = e.el.clientHeight,
          n = Math.max(1, Math.round(h / parseFloat(getComputedStyle(e.el).lineHeight))) || 1,
          lh = h / n;
        e.f += dt * 640;
        const k = Math.floor(e.f / (w + 60)),
          p = e.f - k * (w + 60);
        if (k >= n) {
          set("image", "none");
          e.ok = true;
          continue;
        }
        set(
          "image",
          "linear-gradient(#000,#000),linear-gradient(to " +
            (ar ? "left" : "right") +
            ",#000 calc(100% - 60px),transparent)",
        );
        set("repeat", "no-repeat");
        set("size", "100% " + k * lh + "px," + (p + 1) + "px " + lh + "px");
        set("position", "0 0," + (ar ? "100% " : "0 ") + k * lh + "px");
        go = false;
      }
    }
  }

  /** The point of the road after `l` pixels of walking: x, y and the way it faces. */
  private at(l: number): [number, number, number] {
    const L = this.path;
    let a = 0,
      b = L.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (L[m]![2] <= l) a = m;
      else b = m;
    }
    const p = L[a]!,
      q = L[b]!,
      u = clamp((l - p[2]) / Math.max(0.001, q[2] - p[2]), 0, 1);
    return [mix(p[0], q[0], u), mix(p[1], q[1], u), Math.atan2(q[1] - p[1], q[0] - p[0])];
  }

  private prints(to: number) {
    const g = this.pen,
      k = this.size,
      st = 36 * k;
    while (this.printed * st < to) {
      const i = this.printed++,
        [x, y, a] = this.at(i * st),
        o = (i % 2 ? 1 : -1) * 9 * k;
      g.save();
      g.translate(x - Math.sin(a) * o, y + Math.cos(a) * o);
      g.lineCap = "round";
      const c = Math.cos(a),
        s = Math.sin(a);
      for (const [d, w, col] of [
        [2, 4.6, "rgba(255,240,205,.85)"],
        [-0.8, 4.2, "rgba(96,66,38,.55)"],
        [0, 3.2, "rgba(92,62,36,.85)"],
      ] as const) {
        g.lineWidth = w * k;
        g.strokeStyle = col;
        g.beginPath();
        for (const [tx, ty] of [
          [14, 0],
          [11, 8],
          [11, -8],
          [-8, 0],
        ] as const) {
          g.moveTo(0, d * k);
          g.lineTo((tx * c - ty * s) * k, (tx * s + ty * c) * k + d * k);
        }
        g.stroke();
      }
      g.restore();
    }
  }

  frame(n: number, step: number) {
    const dt = Math.min(0.12, step);
    if (!this.path.length) return;
    const b = this.bird,
      tall = innerHeight > this.els.sand.offsetHeight * 0.8,
      top = this.els.root.getBoundingClientRect().top;
    if (isStill()) b.at = this.length;
    else {
      // يمشي مع التصفّح خطوة بخطوة، إلى الأمام دائمًا، ولا يقف في وسط كلمة
      const y = innerHeight * 0.68 - top,
        L = this.path;
      let to = this.length;
      if (!tall && y < L[L.length - 1]![1]) {
        let i = 0;
        while (i < L.length - 1 && L[i]![1] < y) i++;
        to = L[i]![2];
      }
      to = Math.max(to, this.stops[0]![1], b.goal);
      for (const o of this.words) if (to > o.s0 - 40 && to < o.s1 + 40) to = Math.min(this.length, o.s1 + 40);
      b.goal = to;
      const sd = (this.pace = mix(this.pace || dt, dt, 0.15)),
        far = Math.max(0, to - b.at),
        lost = this.at(b.at)[1] + top < 30,
        pen = this.words.some((o) => b.at > o.s0 - 30 && b.at < o.s1);
      if (!tall && (far > 1700 || (lost && far > 500))) b.up = true;
      else if (far < 420 && !pen) b.up = false;
      b.fly = clamp(b.fly + (b.up ? sd / 0.3 : -sd / 0.3), 0, 1);
      // السرعة تتغيّر بالتدريج، ويتباطأ قبل أن يقف
      const v = Math.min(
          b.up
            ? clamp(far * 1.1, 600, 2200)
            : pen
              ? tall
                ? 165
                : clamp(far * 0.3, 165, 240)
              : tall
                ? 290
                : clamp(far * 0.55, 250, 400),
          Math.sqrt(2 * 230 * far) + 5,
        ),
        a = b.up ? 1500 : 420;
      b.v = b.v + clamp(v - b.v, -Math.max(a, b.v * 2.2) * sd, a * sd);
      const ds = Math.min(far, b.v * sd);
      b.at += ds;
      b.go = far > 0.5;
      if (!b.go) b.v = 0;
      b.w += ds / (92 * this.size);
      b.ph += dt * 2.6;
      const h = this.at(b.at + 70 * this.size),
        e = this.at(b.at);
      if (b.go && Math.abs(h[0] - e[0]) > 30 * this.size) b.want = h[0] > e[0] ? 1 : -1;
    }
    if (b.at > b.seen) b.seen = b.at;
    this.carve();
    this.prints(b.seen - 30 * this.size);
    for (const g of this.texts)
      if (
        !g.on &&
        (b.seen >= g.s ||
          (g.s < 1e9 && g.a[0]!.el.getBoundingClientRect().top < innerHeight * 0.3 && !tall && b.goal >= g.s))
      )
        g.on = true;
    const J = this.texts.at(-1)!;
    if (!J.on && (tall || this.els.say.getBoundingClientRect().top < innerHeight * 0.8)) J.on = true;
    this.writeOut(dt);
    if (b.want !== b.dir) {
      b.tp += dt / 0.24;
      if (b.tp >= 1) {
        b.dir = b.want;
        b.tp = 1;
      }
    } else b.tp = Math.max(0, b.tp - dt / 0.24);
    const [x, y] = this.at(b.at),
      s = this.size,
      hop = b.fly * 46 * s;
    this.els.bird.style.transform =
      "translate3d(" +
      (x - 75 * s).toFixed(2) +
      "px," +
      (y - 112 * s - hop).toFixed(2) +
      "px,0) scale(" +
      s +
      ")";
    const pose =
      b.fly > 0.7
        ? POSE.fly(b.ph * 10)
        : b.fly > 0.05
          ? POSE.wings(b.fly * 4)
          : b.tp > 0
            ? POSE.turn(b.tp)
            : b.go
              ? POSE.walk(b.w * 8)
              : POSE.stand(0, 0, !isStill() && n % 4300 < 130);
    this.sprite.draw(pose, b.dir);
  }
}
