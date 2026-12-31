import { fontFamily } from "@/lib/engine/fonts";
import { clamp, mix, pixelRatio, seeded } from "@/lib/engine/math";
import type { Engine } from "@/lib/engine/run";
import { isStill } from "@/lib/preferences";

/** A branch: its parent, its angle, its length and width, when it grows, and where it is now. */
interface Branch {
  p: number;
  a: number;
  d: number;
  len: number;
  w: number;
  t0: number;
  ph: number;
  o: number;
  v: number;
  s: number;
  g: number;
  b: number;
  e: number;
  x0: number;
  y0: number;
  mx: number;
  my: number;
  X: number;
  Y: number;
}
/** A leaf is a letter: its branch and place on it, which letter, how lit it is, and whether it has fallen. */
interface Leaf {
  n: number;
  u: number;
  x: number;
  y: number;
  c: number;
  j: number;
  t: number;
  ph: number;
  z: number;
  r: number;
  back: boolean;
  li: number;
  gone: number;
}
interface View {
  w: number;
  h: number;
  cx: number;
  by: number;
  S: number;
  st: [number, number][];
}

const LETTERS = [..."ابتثجحخدذرزسشصضطظعغفقكلمنهوي"];

/**
 * The word tree: it grows when it is reached, its branches lean away from the pointer and spring back, a press shakes
 * a few letters off, and a planted word climbs from the root to become leaves. The night behind it is painted once.
 */
export class TreeEngine implements Engine {
  private nodes: Branch[] = [];
  private leaves: Leaf[] = [];
  private roots: { a: number; l: number; w: number; k: number }[] = [];
  private stars: [number, number, number][] = [];
  private touch = { x: 0, y: 0, tx: 0, ty: 0, on: 0, k: 0 };
  private shaken: { l: Leaf; x: number; y: number; t: number; g: number; d: number }[] = [];
  private planted: { c: HTMLCanvasElement; k: number; t: number }[] = [];
  private falling = [0, 1, 2, 3, 4].map((i) => ({ u: -i * 0.22, x: 0, y: 0, c: 0, p: 0, set: false }));
  private atlas = document.createElement("canvas");
  private glyphs: { x: number; l: number; u: number; w: number; h: number }[] = [];
  private row = 0;
  private view: View | null = null;
  private ratio = 1;
  private grownAt = 0;
  private drawnAt = 0;
  private shookAt = 0;
  /** On a slow device: half the pixels, half the frames, and leaves that no longer turn. */
  private lite = false;
  private slow = 0;
  private upright = 0;
  private dirty = true;
  private readonly font = fontFamily("poetry");
  private readonly drop = new AbortController();

  constructor(
    private readonly els: {
      sky: HTMLCanvasElement;
      grove: HTMLCanvasElement;
      box: HTMLElement;
      words: Element[];
    },
  ) {
    this.grow();
    this.listen();
  }

  resize() {
    this.measure();
  }

  destroy() {
    this.drop.abort();
  }

  /** Turns the letters of a word into leaves that climb to the crown. */
  plant(word: string) {
    const ls = [...word.replace(/[\u064B-\u0652\u0670\u0640\s]/g, "")].slice(0, 16),
      n = performance.now(),
      D = this.ratio;
    const free = this.leaves
      .map((l, i) => i)
      .filter((i) => this.nodes[this.leaves[i].n].d > 3 && !this.planted.some((o) => o.k === i));
    ls.forEach((ch, i) => {
      const c = document.createElement("canvas");
      c.width = c.height = 84 * D;
      const g = c.getContext("2d")!;
      g.scale(D, D);
      g.font = "700 40px " + this.font;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#FFF1C2";
      g.shadowColor = "#FFB83D";
      g.shadowBlur = 14 * D;
      g.fillText(ch, 42, 42);
      g.fillText(ch, 42, 42);
      const k = free.splice(Math.floor(((i + 0.2 + Math.random() * 0.6) / ls.length) * free.length), 1)[0];
      if (k === undefined) return;
      this.planted.push({ c, k, t: n + i * 150 });
    });
    this.planted = this.planted.slice(-40);
    this.dirty = true;
  }

  /** Every branch owns its angle of the crown, so branches never cross, and leaves its parent along a curve. */
  private grow() {
    const rn = seeded(23),
      N = this.nodes,
      LEN = [0.5, 0.4, 0.32, 0.26, 0.2, 0.14];
    const go = (par: number, lo: number, hi: number, d: number) => {
      const a = (lo + hi) / 2 + (d ? (rn() - 0.5) * (hi - lo) * 0.3 : 0),
        i = N.length;
      N.push({
        p: par,
        a,
        d,
        len: LEN[d] * (0.88 + rn() * 0.26) * (d ? 1 - (0.2 * Math.abs(a)) / 1.5 : 1),
        w: d ? 0 : 0.062,
        t0: d ? N[par].t0 + 0.17 + rn() * 0.06 : 0,
        ph: rn() * 6.28,
        o: 0,
        v: 0,
        s: 0,
        g: 0,
        b: 0,
        e: 0,
        x0: 0,
        y0: 0,
        mx: 0,
        my: 0,
        X: 0,
        Y: 0,
      });
      if (d >= 2)
        for (let k = 0, n = d === 5 ? 3 : 1; k < n; k++) {
          const r = 0.035 + rn() * 0.085,
            q = rn() * 6.28;
          this.leaves.push({
            n: i,
            u: d === 5 ? 0.55 + rn() * 0.45 : rn(),
            x: Math.cos(q) * r,
            y: Math.sin(q) * r,
            c: Math.floor(rn() * 28),
            j: rn(),
            t: N[i].t0 + 0.16 + rn() * 0.3,
            ph: rn() * 6.28,
            z: 0.72 + rn() * 0.44,
            r: (rn() - 0.5) * 0.9,
            back: rn() < 0.4,
            li: 0,
            gone: 0,
          });
        }
      if (d < 5) {
        const n = d ? 2 : 5,
          hf = (hi - lo) / 2;
        for (let k = 0; k < n; k++) {
          const c = N.length,
            m = d ? a + (k ? 0.78 : -0.78) * hf : [-1.12, -0.56, -0.04, 0.5, 1.08][k],
            q = d ? hf * 0.8 : 0.42;
          go(i, m - q, m + q, d + 1);
          N[c].w = d ? 0.68 : [0.62, 0.72, 0.8, 0.7, 0.6][k];
        }
      }
    };
    go(-1, -1, 1, 0);
    N[0].a = 0.05;
    for (const q of N) {
      const p = N[q.p];
      if (p) q.w = p.w * 0.62 * q.w * 1.32;
    }
    this.roots = [-1.5, -1.2, -0.72, -0.2, 0.35, 0.85, 1.25, 1.5].map((a) => ({
      a,
      l: 0.2 + rn() * 0.17,
      w: 0.017 + rn() * 0.011,
      k: (rn() - 0.5) * 0.16,
    }));
  }

  /** The letters are drawn once in five degrees of light, then copied. */
  private drawAtlas() {
    const D = this.ratio,
      c = (this.atlas = document.createElement("canvas")),
      L = LETTERS,
      m = document.createElement("canvas").getContext("2d")!,
      F = "700 34px " + this.font;
    m.font = F;
    let x = 0;
    this.glyphs = L.map((l) => {
      const b = m.measureText(l),
        l0 = Math.ceil(b.actualBoundingBoxLeft) + 1,
        r0 = Math.ceil(b.actualBoundingBoxRight) + 1,
        u = Math.ceil(b.actualBoundingBoxAscent) + 1,
        d = Math.ceil(b.actualBoundingBoxDescent) + 1,
        o = { x, l: l0, u, w: l0 + r0, h: u + d };
      x += o.w + 2;
      return o;
    });
    const H = (this.row = Math.max(...this.glyphs.map((o) => o.h)) + 2);
    c.width = x * D;
    c.height = 5 * H * D;
    const g = c.getContext("2d")!;
    g.scale(D, D);
    g.font = F;
    ["#2C6268", "#4F8F8E", "#C27B45", "#F2B365", "#FCE8BF"].forEach((k, y) => {
      g.fillStyle = k;
      L.forEach((l, i) => g.fillText(l, this.glyphs[i].x + this.glyphs[i].l, y * H + this.glyphs[i].u));
    });
    this.lightLeaves();
  }

  /** The light of each leaf comes from its place in front of the moon. */
  private lightLeaves() {
    if (!this.view) return;
    this.pose(9, 0, true);
    this.leaves.forEach((l) => {
      const p = this.along(this.nodes[l.n], l.u);
      l.li = Math.floor(
        l.back
          ? l.j > 0.72
            ? 1
            : 0
          : clamp((p[1] + l.y - 1) * 0.7 - (p[0] + l.x) * 0.42 + l.j * 0.62 + 0.14, 0, 0.999) * 5,
      );
    });
  }

  private listen() {
    const { signal } = this.drop;
    const b = this.els.box,
      to = (e: MouseEvent): [number, number] => {
        const r = this.els.grove.getBoundingClientRect(),
          g = this.view!;
        return [
          (((e.clientX - r.left) * g.w) / r.width - g.cx) / g.S,
          (g.by - ((e.clientY - r.top) * g.h) / r.height) / g.S,
        ];
      };
    b.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse" || !this.view) return;
        const m = this.touch;
        [m.tx, m.ty] = to(e);
        if (m.k < 0.02) {
          m.x = m.tx;
          m.y = m.ty;
        }
        m.on = 1;
      },
      { passive: true, signal },
    );
    b.addEventListener(
      "pointerleave",
      () => {
        this.touch.on = 0;
      },
      { signal },
    );
    b.addEventListener(
      "click",
      (e) => {
        if (this.view) this.jolt(...to(e));
      },
      { signal },
    );
  }

  private sway(dt: number) {
    const m = this.touch,
      f = 1 - Math.exp(-dt * 7);
    m.x = mix(m.x, m.tx, f);
    m.y = mix(m.y, m.ty, f);
    m.k = mix(m.k, m.on, 1 - Math.exp(-dt * 4));
    const st = Math.max(1, Math.ceil(dt / 0.02)),
      h = dt / st;
    for (const q of this.nodes) {
      let to = 0;
      if (q.d > 1 && m.k > 0.01) {
        const dx = q.X - m.x,
          dy = q.Y - m.y,
          a = q.a + (q.s || 0);
        to =
          m.k *
          Math.exp(-(dx * dx + dy * dy) / 0.07) *
          Math.tanh((dx * Math.cos(a) - dy * Math.sin(a)) * 7) *
          [0, 0, 0.022, 0.04, 0.055, 0.07][q.d]!;
      }
      for (let i = 0; i < st; i++) {
        q.v += ((to - q.o) * 38 - q.v * 5.2) * h;
        q.o = clamp(q.o + q.v * h, -0.16, 0.16);
      }
    }
  }

  /** A press: a light shake of the nearest branch. A few letters fall from it, then grow again. */
  private jolt(x: number, y: number) {
    const n = performance.now();
    if (isStill() || !this.grownAt || n - this.grownAt < 3000 || n - this.shookAt < 260) return;
    this.shookAt = n;
    const trunk = y < 0.5 && Math.abs(x) < 0.16;
    let hit = 0;
    for (const q of this.nodes) {
      if (q.d < 2) continue;
      const dx = q.X - x,
        dy = q.Y - y,
        k = trunk ? 0.4 : Math.exp(-(dx * dx + dy * dy) / 0.05);
      if (k < 0.05) continue;
      hit = 1;
      const a = q.a + q.s;
      q.v = clamp(
        q.v +
          (trunk ? Math.sin(q.ph) : Math.tanh((dx * Math.cos(a) - dy * Math.sin(a)) * 9) || 0.4) *
            k *
            [0, 0, 0.16, 0.28, 0.4, 0.5][q.d]!,
        -0.7,
        0.7,
      );
    }
    if (!hit) return;
    const near = this.leaves
      .filter((l) => !l.gone)
      .map((l) => {
        const q = this.nodes[l.n],
          p = this.along(q, l.u),
          X = p[0] + l.x,
          Y = p[1] + l.y;
        return [l, X, Y, trunk ? Math.random() : Math.hypot(X - x, Y - y)] as const;
      })
      .filter((o) => trunk || o[3] < 0.3)
      .sort((a, b) => a[3] - b[3])
      .slice(0, 5);
    near.forEach(([l, X, Y], i) => {
      l.gone = n + i * 90;
      this.shaken.push({
        l,
        x: X,
        y: Y,
        t: l.gone,
        g: -0.02 - Math.random() * 0.1,
        d: (Math.random() - 0.5) * 0.3,
      });
    });
    this.shaken = this.shaken.slice(-30);
  }

  private along(q: Branch, u: number): [number, number] {
    const v = 1 - u;
    return [v * v * q.x0 + 2 * v * u * q.mx + u * u * q.X, v * v * q.y0 + 2 * v * u * q.my + u * u * q.Y];
  }

  private pose(G: number, t: number, rest: boolean) {
    const N = this.nodes,
      AMP = [0.006, 0.012, 0.018, 0.026, 0.036, 0.05];
    for (const q of N) {
      const p = N[q.p],
        k = 1 - clamp((G - q.t0) / 0.42, 0, 1),
        g = (q.g = 1 - k * k * k),
        own = rest
          ? 0
          : (Math.sin(t * 0.85 + (p ? p.X || 0 : 0) * 1.6 + q.d * -0.5) * 0.65 +
              Math.sin(t * 1.9 + q.ph) * 0.35) *
              AMP[q.d]! +
            q.o;
      q.s = (p ? p.s : 0) + own;
      const a = q.a + q.s,
        L = q.len * g;
      q.x0 = p ? p.X : 0;
      q.y0 = p ? p.Y : 0;
      const pa = p ? p.e : 0,
        m = L * (p ? 0.42 : 0.5);
      q.mx = q.x0 + Math.sin(pa) * m;
      q.my = q.y0 + Math.cos(pa) * m;
      q.X = q.x0 + Math.sin(a) * L;
      q.Y = q.y0 + Math.cos(a) * L;
      q.e = Math.atan2(q.X - q.mx, q.Y - q.my);
      q.b = pa;
    }
  }

  private measure() {
    const c = this.els.sky,
      d = this.lite ? 1 : pixelRatio(),
      W = c.clientWidth,
      H = c.clientHeight;
    c.width = W * d;
    c.height = H * d;
    this.ratio = d;
    this.paintSky();
    const g = this.els.grove,
      a = c.getBoundingClientRect(),
      b = this.els.box.getBoundingClientRect(),
      x = Math.max(0, b.left - a.left - 50),
      y = Math.max(0, b.top - a.top - 40),
      w = Math.min(W, b.right - a.left + 50) - x,
      h = H - y;
    Object.assign(g.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
    g.width = w * d;
    g.height = h * d;
    const cx = b.left - a.left + b.width / 2,
      by = this.dune(cx / W) * H + 9;
    this.view = {
      w,
      h,
      cx: cx - x,
      by: by - y,
      S: Math.min((by - y - 24) / 1.84, w / 2.42),
      st: this.stars
        .map((s): [number, number] => [s[0] * W - x, s[1] * H - y])
        .filter((s) => s[0] > 0 && s[1] > 0 && s[0] < w)
        .slice(0, 14),
    };
    this.drawAtlas();
    this.dirty = true;
  }

  private dune(x: number) {
    return (
      1 - (innerWidth < 820 ? 0.075 : 0.13) + Math.sin(x * 4.6 + 2.2) * 0.022 + Math.sin(x * 9.7) * 0.006
    );
  }

  private paintSky() {
    const T = this.els.sky,
      W = T.width,
      H = T.height,
      c = T.getContext("2d")!;
    if (!W) return;
    const D = this.ratio;
    const rn = seeded(5);
    let g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0B2530");
    g.addColorStop(0.6, "#14424E");
    g.addColorStop(0.9, "#4F7478");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    this.stars = Array.from({ length: 150 }, (): [number, number, number] => [rn(), rn() * 0.7, rn()]);
    for (const el of this.els.words) {
      const a = T.getBoundingClientRect(),
        t = el.getBoundingClientRect(),
        l = (t.left - a.left - 24) / a.width,
        r = (t.right - a.left + 24) / a.width,
        u = (t.top - a.top - 16) / a.height,
        d = (t.bottom - a.top + 16) / a.height;
      this.stars = this.stars.filter((s) => s[0] < l || s[0] > r || s[1] < u || s[1] > d);
    }
    for (const s of this.stars) {
      c.globalAlpha = 0.25 + s[2] * 0.6;
      c.fillStyle = "#FFF3CF";
      c.beginPath();
      c.arc(s[0] * W, s[1] * H, (0.5 + s[2]) * D, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    const sm = innerWidth < 820,
      r = (sm ? 19 : 32) * D,
      mx = W * 0.07 + 26 * D,
      my = sm ? 46 * D : 130 * D;
    g = c.createRadialGradient(mx, my, r * 0.4, mx, my, r * 4);
    g.addColorStop(0, "rgba(255,240,196,.3)");
    g.addColorStop(0.4, "rgba(255,240,196,.1)");
    g.addColorStop(1, "rgba(255,240,196,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, mx + r * 4, my + r * 4);
    c.save();
    c.translate(mx, my);
    c.rotate(-0.35);
    c.fillStyle = "#FFF0C4";
    c.beginPath();
    c.arc(0, 0, r, Math.PI / 3, (Math.PI * 5) / 3);
    const q = ((r * 0.5) / Math.cos(0.95)) * 1,
      ox = r * 0.5 + Math.sqrt(Math.max(0, q * q - r * r * 0.75));
    c.arc(
      ox,
      0,
      q > r * 0.867 ? q : r * 0.867,
      Math.PI + Math.asin(Math.min(1, (r * 0.866) / Math.max(q, r * 0.867))),
      Math.PI - Math.asin(Math.min(1, (r * 0.866) / Math.max(q, r * 0.867))),
      true,
    );
    c.fill();
    c.restore();
    const dn = (h: number, a: number, f: number, p: number, c1: string, c2: string) => {
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= 80; x++) c.lineTo((x / 80) * W, (h + Math.sin((x / 80) * f + p) * a) * H);
      c.lineTo(W, H);
      const q = c.createLinearGradient(0, (h - a) * H, 0, H);
      q.addColorStop(0, c1);
      q.addColorStop(0.7, c2);
      c.fillStyle = q;
      c.fill();
    };
    dn(0.8, 0.035, 5, 0.4, "#376068", "#24505A");
    dn(0.86, 0.03, 7, 2.6, "#7F8D7C", "#4C6A6A");
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= 120; x++) c.lineTo((x / 120) * W, this.dune(x / 120) * H);
    c.lineTo(W, H);
    g = c.createLinearGradient(0, H * 0.85, 0, H);
    g.addColorStop(0, "#D9C08C");
    g.addColorStop(1, "#EFE1C6");
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = "rgba(255,248,226,.8)";
    c.lineWidth = 2 * D;
    c.beginPath();
    for (let x = 0; x <= 120; x++) c.lineTo((x / 120) * W, this.dune(x / 120) * H);
    c.stroke();
  }

  frame(n: number) {
    if (!this.view || !this.atlas) {
      this.drawnAt = n;
      return;
    }
    if (isStill() && !this.dirty) return;
    this.dirty = false;
    if (this.lite && !isStill() && n - this.drawnAt < 30) return;
    const dt = Math.min(100, n - (this.drawnAt || n));
    this.drawnAt = n;
    if (!isStill() && !this.lite && this.grownAt) {
      this.slow = Math.max(0, this.slow + (dt > 24 ? dt : -dt));
      if (this.slow > 700) {
        this.lite = true;
        this.measure();
      }
    }
    if (!this.grownAt && (isStill() || this.els.box.getBoundingClientRect().top < innerHeight * 0.72))
      this.grownAt = n;
    const c = this.els.grove.getContext("2d")!,
      D = this.ratio,
      { w, h, cx, by, S, st } = this.view,
      N = this.nodes,
      G = isStill() ? 9 : this.grownAt ? (n - this.grownAt) / 1900 : 0,
      t = isStill() ? 0 : n / 1000,
      out = (k: number) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
    c.setTransform(D, 0, 0, D, 0, 0);
    c.clearRect(0, 0, w, h);
    c.fillStyle = "#FFF3CF";
    if (!isStill())
      st.forEach((s, i) => {
        c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.1 + i * 2.1);
        c.beginPath();
        c.arc(s[0], s[1], 1.6, 0, 7);
        c.fill();
      });
    c.globalAlpha = 1;
    // الغصن القريب من المؤشر ينحني عنه قليلًا بنابضٍ مخمَّد، ثم يعود
    if (!isStill()) this.sway(dt / 1000);
    if (this.lite && this.upright < 1) this.upright += 0.04;
    this.pose(G, t, isStill());
    const X = (x: number) => cx + x * S,
      Y = (y: number) => by - y * S,
      at = this.along,
      atlas = this.atlas;
    const put = (l: Leaf) => {
      const q = N[l.n];
      let k = clamp((G - l.t) / 0.3, 0, 1);
      if (l.gone && n > l.gone) {
        k = clamp((n - l.gone - 3200) / 700, 0, 1);
        if (k === 1) l.gone = 0;
      }
      if (!k || !q.g) return;
      const e = k < 1 ? 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2) : 1,
        o = at(q, l.u),
        fl = isStill() ? 0 : Math.sin(t * 1.5 + l.ph) * 0.1,
        x = o[0] + l.x * k,
        y = o[1] + l.y * k;
      const z = (S / 300) * l.z * e,
        r = this.upright >= 1 ? 0 : (l.r + fl + q.s) * (1 - this.upright),
        co = Math.cos(r) * z * D,
        si = Math.sin(r) * z * D;
      c.setTransform(co, si, -si, co, X(x) * D, Y(y) * D);
      const m = this.glyphs[l.c]!;
      c.drawImage(atlas, m.x * D, l.li * this.row * D, m.w * D, m.h * D, -m.w / 2, -m.h / 2, m.w, m.h);
    };
    for (const l of this.leaves) if (l.back) put(l);
    c.setTransform(D, 0, 0, D, 0, 0);
    // الجذور
    const rg = out(G / 0.5);
    if (rg) {
      c.fillStyle = "#7B5533";
      c.beginPath();
      for (const r of this.roots) {
        const l = r.l * rg,
          x = Math.sin(r.a) * l,
          y = -Math.cos(r.a) * l * 0.5 - 0.02 * rg,
          bx = Math.sin(r.a) * 0.035,
          wd = r.w * rg,
          mx = x * 0.5 + r.k * 0.3,
          my = y * 0.35;
        c.moveTo(X(bx - wd), Y(0.03));
        c.quadraticCurveTo(X(mx - wd * 0.4), Y(my + wd * 0.6), X(x), Y(y));
        c.quadraticCurveTo(X(mx + wd * 0.4), Y(my - wd * 0.6), X(bx + wd), Y(-0.012));
      }
      c.fill("nonzero");
    }
    // الخشب: مسارٌ واحد متصل
    const wood = c.createLinearGradient(X(-0.75), 0, X(0.75), 0);
    wood.addColorStop(0, "#C08A55");
    wood.addColorStop(0.46, "#9A6A40");
    wood.addColorStop(0.54, "#80532F");
    wood.addColorStop(1, "#5E4130");
    c.fillStyle = wood;
    c.beginPath();
    for (const q of N) {
      if (q.g < 0.02) continue;
      const k = Math.min(1, q.g * 1.2),
        w0 = (q.d ? q.w : q.w * 1.55) * k * S,
        w1 = (q.d === 5 ? 0.0016 : q.w * 0.64) * k * S,
        wm = ((w0 + w1) / 2) * (q.d ? 1 : 0.8),
        a0 = q.b,
        am = (q.b + q.e) / 2,
        a1 = q.e,
        x0 = X(q.x0),
        y0 = Y(q.y0) + (q.d ? 0 : 5),
        xm = X(q.mx),
        ym = Y(q.my),
        x1 = X(q.X),
        y1 = Y(q.Y),
        C = Math.cos,
        I = Math.sin;
      c.moveTo(x0 - C(a0) * w0, y0 - I(a0) * w0);
      c.quadraticCurveTo(xm - C(am) * wm, ym - I(am) * wm, x1 - C(a1) * w1, y1 - I(a1) * w1);
      c.arc(x1, y1, w1, a1 + Math.PI, a1 + Math.PI * 2);
      c.quadraticCurveTo(xm + C(am) * wm, ym + I(am) * wm, x0 + C(a0) * w0, y0 + I(a0) * w0);
      c.closePath();
    }
    c.fill();
    c.lineCap = "round";
    c.strokeStyle = "rgba(255,214,150,.5)";
    for (const q of N) {
      if (q.d > 2 || q.g < 0.1) continue;
      const o = -q.w * 0.5 * S * q.g,
        k = q.d ? 1 : 1.2;
      c.lineWidth = Math.max(0.7, q.w * S * 0.13);
      c.beginPath();
      c.moveTo(X(q.x0) + Math.cos(q.b) * o * k, Y(q.y0) + Math.sin(q.b) * o * k);
      c.quadraticCurveTo(
        X(q.mx) + o * 0.9,
        Y(q.my),
        X(q.X) + Math.cos(q.e) * o * 0.8,
        Y(q.Y) + Math.sin(q.e) * o * 0.8,
      );
      c.stroke();
    }
    const q0 = N[0];
    c.strokeStyle = "rgba(60,34,16,.4)";
    c.lineWidth = 1.2;
    if (q0.g > 0.1)
      for (const o of [0.1, 0.42, 0.7]) {
        c.beginPath();
        c.moveTo(X(q0.x0 + q0.w * o * 1.4), Y(0.05 + o * 0.06));
        c.quadraticCurveTo(
          X(q0.mx + q0.w * o * 0.6),
          Y(q0.my),
          X(q0.X + q0.w * o * 0.5),
          Y(q0.Y * (0.94 - o * 0.3)),
        );
        c.stroke();
      }
    for (const l of this.leaves) if (!l.back) put(l);
    // الكلمة المزروعة: تصعد من الجذر في الغصن حتى تصير ورقة
    for (const o of this.planted) {
      const l = this.leaves[o.k]!,
        path: Branch[] = [];
      let i = l.n;
      while (i >= 0) {
        path.unshift(N[i]!);
        i = N[i]!.p;
      }
      const k = isStill() ? 1 : (n - o.t) / 1500;
      if (k < 0) continue;
      const u = clamp(k, 0, 1),
        v = u * u * (3 - 2 * u) * (path.length - 1 + l.u),
        j = Math.min(path.length - 1, Math.floor(v)),
        p = at(path[j], v - j),
        b = clamp(k - 1, 0, 1),
        z =
          (S / 300) *
          (0.62 +
            (k > 1 ? 0.5 * (1 + Math.sin(Math.min(1, b * 2.2) * Math.PI) * 0.35) * Math.min(1, b * 5) : 0)),
        r = (l.r * 0.4 + (isStill() ? 0 : Math.sin(t * 1.5 + l.ph) * 0.1)) * Math.min(1, u);
      c.setTransform(
        Math.cos(r) * z * D,
        Math.sin(r) * z * D,
        -Math.sin(r) * z * D,
        Math.cos(r) * z * D,
        X(p[0] + l.x * Math.pow(u, 6)) * D,
        Y(p[1] + l.y * Math.pow(u, 6)) * D,
      );
      c.drawImage(o.c, -42, -42, 84, 84);
    }
    this.shaken = this.shaken.filter((o) => n - o.t < 3600);
    for (const o of this.shaken) {
      const e = (n - o.t) / 1000;
      if (e < 0) continue;
      const v = Math.min(1, e / (1.1 + o.y * 0.8)),
        j = v * v * (1.6 - 0.6 * v),
        x = o.x + o.d * v + Math.sin(e * 3.4 + o.l.ph) * 0.045 * Math.min(1, e * 2) * (1 - v * v),
        y = mix(o.y, o.g, j),
        r = this.upright >= 1 ? 0 : o.l.r + Math.sin(e * 3 + o.l.ph) * 0.5 * (1 - v),
        z = (S / 300) * o.l.z,
        m = this.glyphs[o.l.c]!;
      c.globalAlpha = clamp((3.6 - e) / 0.8, 0, 1);
      c.setTransform(
        Math.cos(r) * z * D,
        Math.sin(r) * z * D,
        -Math.sin(r) * z * D,
        Math.cos(r) * z * D,
        X(x) * D,
        Y(y) * D,
      );
      c.drawImage(
        atlas,
        m.x * D,
        Math.min(3, Math.max(2, o.l.li)) * this.row * D,
        m.w * D,
        m.h * D,
        -m.w / 2,
        -m.h / 2,
        m.w,
        m.h,
      );
    }
    c.globalAlpha = 1;
    // ورقٌ يسقط على الرمل
    if (!isStill() && G > 1.6) {
      for (const o of this.falling) {
        o.u += dt / 6800;
        if (o.u < 0) continue;
        if (o.u > 1 || !o.set) {
          const l = this.leaves[Math.floor(Math.random() * this.leaves.length)],
            p = at(N[l.n], l.u);
          o.x = p[0];
          o.y = p[1];
          o.c = l.c;
          o.p = l.ph;
          o.set = true;
          if (o.u > 1) o.u = 0;
        }
        const v = Math.min(1, o.u / 0.8),
          x = o.x + Math.sin(v * 8 + o.p) * 0.07 + v * 0.16,
          y = mix(o.y, 0.015, v),
          r = Math.sin(v * 6 + o.p) * 0.8,
          z = (S / 300) * 0.85;
        c.globalAlpha = Math.min(1, o.u * 9, (1 - o.u) * 6);
        c.setTransform(
          Math.cos(r) * z * D,
          Math.sin(r) * z * D,
          -Math.sin(r) * z * D,
          Math.cos(r) * z * D,
          X(x) * D,
          Y(y) * D,
        );
        const m = this.glyphs[o.c]!;
        c.drawImage(atlas, m.x * D, 3 * this.row * D, m.w * D, m.h * D, -m.w / 2, -m.h / 2, m.w, m.h);
      }
      c.globalAlpha = 1;
    }
  }
}
