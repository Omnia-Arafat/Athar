import { fontFamily } from "@/lib/engine/fonts";
import { clamp, mix } from "@/lib/engine/math";
import { pointer } from "@/lib/engine/pointer";
import type { Engine } from "@/lib/engine/run";
import { isStill } from "@/lib/preferences";
import { arch, createScene, type Point3 } from "@/lib/scene/scene";

/** The Quran circle: arches, lamps, a mushaf on its stand, the teacher's place and six seats that light up. */
export class CircleEngine implements Engine {
  seat = 0;
  private yaw = 0;
  private lift = [0, 0, 0, 0, 0, 0];
  private spots: [number, number][] = [];
  private drawnAt = 0;
  private readonly font = fontFamily("prose");
  private readonly drop = new AbortController();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly labels: { teacher: string; seats: string[] },
    onSeat: (seat: number) => void,
  ) {
    const pick = (e: MouseEvent) => {
      const i = this.seatAt(e);
      if (i >= 0 && i !== this.seat) onSeat(i);
    };
    const { signal } = this.drop;
    canvas.addEventListener("pointermove", pick, { passive: true, signal });
    canvas.addEventListener("click", pick, { signal });
  }

  resize() {
    this.drawnAt = 0;
  }

  destroy() {
    this.drop.abort();
  }

  choose(seat: number) {
    this.seat = seat;
  }
  private seatAt(e: MouseEvent) {
    let best = -1,
      near = 62;
    this.spots.forEach((p, i) => {
      const d = Math.hypot(e.offsetX - p[0], e.offsetY - p[1]);
      if (d < near) {
        near = d;
        best = i;
      }
    });
    return best;
  }

  frame(n: number) {
    const still = isStill(),
      t = still ? 1.2 : n / 1000;
    if (n - this.drawnAt < (still ? 200 : 30)) return;
    this.drawnAt = n;
    const px = still ? 0 : pointer.x / innerWidth - 0.5;
    this.yaw = mix(this.yaw, px * 0.5 + Math.sin(t * 0.22) * 0.09 * (still ? 0 : 1), 0.06);
    const g = createScene(this.canvas, this.yaw, 0.52, 0.7, 0.245),
      { c, d, P } = g,
      R = 1.72;
    // الأقواس
    for (let i = 0; i < 7; i++) {
      const a0 = Math.PI * (1.04 + i * 0.1314),
        a1 = a0 + Math.PI * 0.1314,
        am = (a0 + a1) / 2,
        A = [Math.cos(a0) * R, Math.sin(a0) * R],
        B = [Math.cos(a1) * R, Math.sin(a1) * R],
        at = (u: number, y: number, k: number): Point3 => [
          (A[0] + (B[0] - A[0]) * u) * k,
          y,
          (A[1] + (B[1] - A[1]) * u) * k,
        ],
        f = 0.74 + 0.22 * Math.abs(Math.sin(am));
      g.face([at(0, 0, 1), at(1, 0, 1), at(1, 1.32, 1), at(0, 1.32, 1)], "#F3EBD3", f, -0.4);
      g.face([at(0, 1.32, 1), at(1, 1.32, 1), at(1, 1.42, 1), at(0, 1.42, 1)], "#7A1F3D", f + 0.15, -0.4);
      g.face(
        arch(0.5, 0.37, 0.0, 0.78).map((p) => at(p[0], p[1], 0.995)),
        "#85B766",
        f,
        -0.3,
      );
      g.face(
        arch(0.5, 0.31, 0.0, 0.76).map((p) => at(p[0], p[1], 0.99)),
        i === 3 ? "#2E7D32" : "#133A1C",
        1,
        -0.25,
      );
    }
    g.flush();
    // السجادة
    for (const [r, k, o] of [
      [1.6, "#7A1F3D"],
      [1.53, "#E9D9A8"],
      [1.47, "#2E7D32"],
      [0.8, "#CDE8A9", 0.05],
      [0.72, "#1F6B2A"],
      [0.56, "#E9D9A8", 0.07],
      [0.44, "#7A1F3D"],
    ] as [number, string, number?][])
      g.flat(g.ring(r, 0, o ? 144 : 96, o), k);
    // المصابيح
    for (const i of [1, 3, 5]) {
      const a = Math.PI * (1.04 + (i + 0.5) * 0.1314),
        sw = Math.sin(t * 1.1 + i) * 0.025,
        q = P([Math.cos(a) * 1.52 + sw, 0.98, Math.sin(a) * 1.52]),
        tp = P([Math.cos(a) * 1.6, 1.36, Math.sin(a) * 1.6]),
        r = 0.3 * g.S;
      const l = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
      l.addColorStop(0, "rgba(255,226,140,.75)");
      l.addColorStop(0.25, "rgba(255,205,110,.28)");
      l.addColorStop(1, "rgba(255,205,110,0)");
      c.strokeStyle = "#C9A25A";
      c.lineWidth = 1.5 * d;
      c.beginPath();
      c.moveTo(tp[0], tp[1]);
      c.lineTo(q[0], q[1]);
      c.stroke();
      c.fillStyle = l;
      c.fillRect(q[0] - r, q[1] - r, r * 2, r * 2);
      c.fillStyle = "#FFE9A8";
      c.beginPath();
      c.ellipse(q[0], q[1], 0.035 * g.S, 0.055 * g.S, 0, 0, 6.3);
      c.fill();
    }
    // التلاوة تدور في الحلقة
    const wv: number[] = [];
    if (!still)
      for (let i = 0; i < 3; i++) {
        const r = 0.42 + ((t * 0.16 + i / 3) % 1) * 1.05;
        wv.push(r);
        g.path(g.ring(r, 0.004).map(P));
        c.strokeStyle = "rgba(255,240,180," + (0.55 * (1 - (r - 0.42) / 1.05)).toFixed(3) + ")";
        c.lineWidth = 2.5 * d;
        c.stroke();
      }
    const seat = (k: number, x: number, z: number, r: number, h: number, col: string) =>
      g.drum(x, z, r, k, h, col);
    seat(0.0, 0, -1.12, 0.27, 0.2, "#7A1F3D");
    this.spots = [];
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + ((i + 1) * 6.2832) / 7,
        x = -Math.cos(a) * 1.12,
        z = Math.sin(a) * 1.12,
        on = this.seat === i;
      this.lift[i] = still ? +on : mix(this.lift[i], +on, 0.14);
      const w = wv.some((r) => Math.abs(r - 1.12) < 0.09);
      seat(this.lift[i] * 0.13, x, z, 0.215, 0.12, on ? "#F2C14E" : w ? "#B8DB90" : "#8FBE6E");
      const q = P([x, 0.2, z]);
      this.spots[i] = [q[0] / d, q[1] / d];
    }
    const gl = P([0, 0.5, 0]),
      gr = c.createRadialGradient(gl[0], gl[1], 0, gl[0], gl[1], 0.62 * g.S);
    gr.addColorStop(0, "rgba(255,238,170,.6)");
    gr.addColorStop(1, "rgba(255,238,170,0)");
    c.fillStyle = gr;
    c.fillRect(gl[0] - g.S, gl[1] - g.S, 2 * g.S, 2 * g.S);
    g.rehal(0, 1.12);
    g.flush();
    // الدور ينتقل: طالبةٌ تقرأ، والمعلمة تسمع
    const who = Math.floor(t / 3.4) % 6;
    if (who !== this.seat) {
      const q = P([
          -Math.cos(-Math.PI / 2 + ((who + 1) * 6.2832) / 7) * 1.12,
          0.34,
          Math.sin(-Math.PI / 2 + ((who + 1) * 6.2832) / 7) * 1.12,
        ]),
        k = Math.sin(clamp((t / 3.4) % 1, 0, 1) * 3.1416);
      c.fillStyle = "#FFE9A8";
      c.globalAlpha = clamp(k * 2.5, 0, 1);
      for (let i = -2; i <= 2; i++) {
        const h = (6 + (3 - Math.abs(i)) * 5 * Math.abs(Math.sin(t * 5 + i * 1.7)) + 4) * d;
        c.beginPath();
        c.roundRect(q[0] + i * 8 * d - 2.5 * d, q[1] - h / 2, 5 * d, h, 2.5 * d);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    const lead = P([0, 0.64, -1.12]);
    c.font = "700 " + 19 * d + "px " + this.font;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.direction = "rtl";
    const lw = c.measureText(this.labels.teacher).width + 24 * d;
    c.globalAlpha = g.w / d > 440 ? 1 : 0;
    c.fillStyle = "#7A1F3D";
    c.fillRect(lead[0] - lw / 2, lead[1] - 16 * d, lw, 32 * d);
    c.fillStyle = "#FBF7EC";
    c.fillText(this.labels.teacher, lead[0], lead[1] + d);
    c.globalAlpha = 1;
    const s = this.spots[this.seat],
      u = this.lift[this.seat],
      tx = this.labels.seats[this.seat];
    c.font = "700 " + 21 * d + "px " + this.font;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const tw = c.measureText(tx).width + 28 * d,
      lx = clamp(s[0] * d, tw / 2 + 4, g.w - tw / 2 - 4),
      ly = s[1] * d - (30 + 26 * u) * d;
    c.globalAlpha = clamp(u * 1.4, 0, 1);
    c.fillStyle = "#FBF7EC";
    c.beginPath();
    c.rect(lx - tw / 2, ly - 18 * d, tw, 36 * d);
    c.fill();
    c.fillStyle = "#1B4A25";
    c.direction = "rtl";
    c.fillText(tx, lx, ly + 1 * d);
    c.globalAlpha = 1;
  }
}
