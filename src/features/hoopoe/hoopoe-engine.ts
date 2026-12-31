import type { SandEngine } from "@/features/hero/sand-engine";
import { HoopoeSprite, POSE } from "@/lib/engine/hoopoe-sprite";
import { clamp, mix, smooth } from "@/lib/engine/math";
import { pointer } from "@/lib/engine/pointer";
import type { Engine } from "@/lib/engine/run";
import { isStill } from "@/lib/preferences";

interface Flight {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  x: number;
  y: number;
  t: number;
  s: number;
  d: number;
  air: number;
  after?: number;
}

/** Smaller on phones. */
const size = () => (innerWidth < 640 ? 0.58 : 1);
const WRITING_MS = 3400;

/**
 * The hoopoe on the home page: it writes the heading into the sand as the page opens, then perches in the corner, flies
 * to whatever it is explaining and back. It only moves; what it says is the component's business.
 */
export class HoopoeEngine implements Engine {
  /** Its bubble is showing. */
  open = false;
  private readonly sprite: HoopoeSprite;
  private readonly b = {
    x: 24,
    y: 0,
    vx: 0,
    vy: 0,
    dir: 1,
    want: 1,
    turning: 0,
    fly: 0,
    ph: 0,
    walk: 0,
    tilt: 0,
    land: 0,
    crest: 0.12,
    crestT: 0.12,
    head: 0,
    fl: null as Flight | null,
  };
  private perch: number | undefined;
  private startAt = 0;
  private writingAt = 0;
  private lastPrint = 0;
  private greeted = false;

  constructor(
    private readonly els: {
      bird: HTMLElement;
      canvas: HTMLCanvasElement;
      bubble: HTMLElement;
      hero: HTMLElement;
    },
    private readonly env: { sand: () => SandEngine | null; rtl: boolean; onReady: () => void },
  ) {
    this.sprite = new HoopoeSprite(els.canvas);
    els.bird.style.transformOrigin = "0 0";
    this.home(true);
  }

  /** The sand is ready: write the heading, after a breath. */
  begin() {
    this.startAt = performance.now() + 350;
  }

  resize() {
    if (!this.open) this.home(true);
  }

  home(now = false) {
    const b = this.b,
      s = size(),
      x = s < 1 ? -6 : 10,
      hb = this.els.hero.getBoundingClientRect();
    // Where the whole page is shown at once, it perches by what it was explaining and not at the very bottom.
    const tall = innerHeight > 1500 && innerHeight > hb.height * 1.3;
    let y = innerHeight - 122 * s;
    if (tall) y = now || this.perch === undefined ? hb.bottom - 122 * s : clamp(b.y + 40, 60, y);
    this.perch = y;
    if (now || isStill()) {
      b.x = x;
      b.y = y;
      b.fl = null;
      b.tilt = 0;
      this.face(1);
    } else this.flyTo(x, y, 1);
  }

  private face(d: number) {
    this.b.want = d > 0 ? 1 : -1;
  }

  /** A whole flight: a hop up, a wide arc, then down from above the place. */
  private flyTo(x: number, y: number, after?: number) {
    const b = this.b,
      dx = x - b.x,
      dy = y - b.y,
      d = Math.hypot(dx, dy);
    if (d < 30 || isStill()) {
      b.x = x;
      b.y = y;
      b.fl = null;
      b.tilt = 0;
      if (after) this.face(after);
      return;
    }
    const air = b.fl ? 1 : 0,
      near = Math.abs(dx) < 260 ? (b.x + x < innerWidth - 150 ? 1 : -1) * Math.min(260, d * 0.4) : 0,
      up = Math.min(150, 50 + d * 0.2),
      sx = Math.sign(dx) || 1,
      top = (v: number) => Math.max(v, Math.min(-20, b.y, y));
    b.fl = {
      x0: b.x,
      y0: b.y,
      x1: air ? b.x + b.vx * 0.35 : b.x + dx * 0.16 + near,
      y1: air ? b.y + b.vy * 0.3 - up * 0.4 : top(b.y - up),
      x2: x - dx * 0.2 + near,
      y2: top(y - up * (dy > 0 ? 1.15 : 0.7)),
      x,
      y,
      t: 0,
      s: 0,
      d: clamp(0.75 + d / 430, 1.1, this.open ? 2 : 3.6),
      air,
      after,
    };
    if (!air) this.face(Math.abs(dx) > 60 ? dx : near || sx);
  }

  /** Puts the bubble beside an element (or by the perch) and flies the hoopoe to it, inside the screen. */
  place(e: Element | null) {
    if (!this.open) return;
    const B = this.els.bubble,
      w = B.offsetWidth,
      h = B.offsetHeight,
      s = size(),
      bs = 150 * s,
      W = innerWidth,
      V = innerHeight;
    let x,
      y,
      bx,
      by,
      f = 1;
    if (!e) {
      bx = 10;
      by = this.perch ?? V - 122 * s;
      if (W - bs - 24 > w) {
        x = bs + 4;
        y = by + 122 * s - h - 34;
      } else {
        x = 16;
        y = by - h - 4;
      }
    } else {
      const r = e.getBoundingClientRect(),
        cy = clamp(r.top + r.height / 2, 90, V - 90);
      const pb = r.top - 112 * s,
        px = clamp(r.left + Math.min(r.width / 2, r.width - 60) - bs / 2, 0, W - bs),
        side = px > w + 20 ? -1 : W - px - bs > w + 20 ? 1 : 0;
      if (side && r.top < V - 40 && pb > 8 && r.top - h > 14) {
        bx = px;
        by = pb;
        f = side;
        x = side < 0 ? px - w + 6 : px + bs - 6;
        y = r.top - h - 10;
      } else if (r.left > w + 60) {
        bx = r.left - bs - 6;
        f = 1;
        x = r.left - w - 24;
        by = clamp(cy - bs * 0.3, h + 30, V - bs - 8);
        y = by - h + 14;
      } else if (W - r.right > w + 60) {
        bx = r.right + 6;
        f = -1;
        x = r.right + 24;
        by = clamp(cy - bs * 0.3, h + 30, V - bs - 8);
        y = by - h + 14;
      } else {
        x = clamp(r.left + r.width / 2 - w / 2, 16, W - w - 16);
        const up = r.top - h - 14 > 8;
        y = up ? r.top - h - 14 : Math.min(r.bottom + 14, V - h - 14);
        bx = x > bs * 0.8 ? x - bs * 0.82 : clamp(x + w - bs * 0.5, 0, W - bs);
        by = x > bs * 0.8 ? clamp(y + h - bs, 8, V - bs) : up ? y - bs * 0.82 : Math.min(y + h - 20, V - bs);
      }
    }
    this.flyTo(clamp(bx, 0, W - bs), clamp(by, 0, V - 122 * s), f);
    B.style.transform = "translate(" + Math.round(x) + "px," + Math.round(clamp(y, 8, V - h - 8)) + "px)";
    B.style.transitionDelay = isStill() ? "0s" : ".35s";
    B.style.visibility = "visible";
    B.style.opacity = "1";
  }

  dismiss() {
    if (!this.open) return;
    this.open = false;
    const { style } = this.els.bubble;
    style.transitionDelay = "0s";
    style.opacity = "0";
    style.visibility = "hidden";
    this.home();
  }

  private ready() {
    if (this.greeted) return;
    this.greeted = true;
    this.env.onReady();
  }

  /** Walks under the heading while it is being written, the way its language runs. */
  private write(n: number) {
    const b = this.b,
      s = size(),
      sand = this.env.sand(),
      way = this.env.rtl ? -1 : 1;
    if (!sand) return;
    if (this.startAt && n > this.startAt && !this.writingAt) {
      if (isStill()) {
        this.startAt = 0;
        sand.showAll();
        this.ready();
      } else this.writingAt = n;
    }
    if (!this.writingAt) return;
    const finish = () => {
      this.writingAt = 0;
      this.startAt = 0;
      sand.writing = false;
      sand.showAll();
      b.walk = 0;
      b.crestT = 0.12;
    };
    if (this.open || scrollY > 260) {
      finish();
      if (!this.open) this.home(true);
      return;
    }
    sand.writing = true;
    const t = clamp((n - this.writingAt) / WRITING_MS, 0, 1),
      e = smooth(t);
    sand.reveal = mix(sand.edge, -sand.edge - 0.15, e);
    const h = this.els.hero.getBoundingClientRect(),
      w = h.width,
      reach = Math.min(w * 0.5 - 20, w * 0.4);
    b.x = h.left + w / 2 + mix(-reach, reach, e) * way - 75 * s;
    b.y = h.top + sand.wordY + 20 * (w / 1440 + 0.2) - Math.abs(Math.sin(t * 34)) * 9;
    b.walk = t * 34;
    this.face(way);
    b.crestT = 0.4;
    const foot = b.x + 75 * s;
    if (!this.lastPrint || Math.abs(foot - this.lastPrint) > 40 * s) {
      this.lastPrint = foot;
      sand.print(foot, b.y + 112 * s, way);
    }
    if (t >= 1) {
      finish();
      this.home();
      setTimeout(() => this.ready(), 1700);
    }
  }

  frame(n: number, dt: number) {
    const b = this.b,
      s = size(),
      busy = b.fl || b.walk || b.fly > 0.05;
    this.write(n);
    if (b.fl) {
      const f = b.fl;
      f.s += dt;
      f.t = Math.min(1, f.s / f.d);
      const t = f.t,
        e = t * t * (3 - 2 * t) * 0.6 + t * 0.4,
        v = 1 - e,
        B = (a: number, p: number, q: number, z: number) =>
          v * v * v * a + 3 * v * v * e * p + 3 * v * e * e * q + e * e * e * z,
        ox = b.x,
        oy = b.y;
      const lift = Math.sin(Math.PI * t);
      b.ph += dt * (17 + 9 * Math.pow(1 - lift, 2));
      b.x = B(f.x0, f.x1, f.x2, f.x);
      b.y = B(f.y0, f.y1, f.y2, f.y) + Math.sin(b.ph) * 5 * lift;
      const q = 1 - Math.exp(-dt * 9),
        iv = 1 / Math.max(dt, 0.001);
      b.vx = mix(b.vx, (b.x - ox) * iv, q);
      b.vy = mix(b.vy, (b.y - oy) * iv, q);
      if (Math.abs(b.vx) > 110) this.face(b.vx);
      const left = f.d - f.s;
      b.tilt = mix(b.tilt, left < 0.35 ? -15 : clamp(b.vy * 0.03, -16, 9), q);
      // الجناحان بالوقت لا بعدد اللقطات: مفتوحان طوال الرحلة، ولا ينطويان إلا عند الحطّ
      b.fly = Math.min(1, f.air ? 1 : f.s / 0.1, Math.max(0, left / 0.09));
      if (t >= 1) {
        b.fl = null;
        b.vx = b.vy = 0;
        b.land = 1;
        b.crestT = this.open ? 1 : 0.15;
        if (f.after) this.face(f.after);
      }
    } else {
      b.fly = 0;
      b.tilt = b.tilt * Math.exp(-dt * 12);
    }
    b.land = b.land * Math.exp(-dt * 7);
    b.crest = mix(b.crest, this.open ? 1 : b.crestT, 0.12);
    if (b.want !== b.dir) {
      b.turning += dt / 0.2;
      if (b.turning >= 1) {
        b.dir = b.want;
        b.turning = 1;
      }
    } else b.turning = Math.max(0, b.turning - dt / 0.2);
    const a = ((pointer.x - b.x - 75 * s) / innerWidth) * b.dir;
    b.head = mix(b.head, isStill() || busy ? 0 : clamp(0.5 - a * 1.5, -0.35, 0.6), 0.07);

    const breath = isStill() ? 0 : Math.sin(n / 620) * 1.2,
      dip = b.land > 0.02 ? Math.sin(b.land * 3.14) * 4 : 0;
    const lean =
      Math.abs(b.tilt) > 0.1
        ? ` translate(75px,70px) rotate(${(b.tilt * b.dir).toFixed(1)}deg) translate(-75px,-70px)`
        : "";
    this.els.bird.style.transform = `translate3d(${b.x.toFixed(1)}px,${(b.y + breath + dip).toFixed(1)}px,0) scale(${s})${lean}`;
    this.sprite.draw(this.pose(n), b.dir);
  }

  private pose(n: number) {
    const b = this.b;
    if (b.fly > 0.85) return POSE.fly((b.ph / 6.283) * 10);
    if (b.fly > 0.08) return POSE.wings(b.fly * 3.5);
    if (b.turning > 0) return POSE.turn(b.turning);
    if (b.walk) return POSE.walk((b.walk / 6.283) * 8);
    const crest = clamp(Math.round((b.crest - 0.12) / 0.293), 0, 3),
      head = clamp(Math.round((b.head + 0.6) / 0.15), 0, 8);
    return POSE.stand(crest, head, !isStill() && n % 4300 < 130);
  }
}
