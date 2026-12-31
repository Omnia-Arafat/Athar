import { clamp, pixelRatio } from "@/lib/engine/math";

export type Point3 = readonly [x: number, y: number, z: number];
/** On the canvas: x, y, depth, and how much nearer things look bigger. */
export type Projected = readonly [x: number, y: number, depth: number, near: number];
interface Face {
  q: Projected[];
  col: string;
  z: number;
}

/**
 * A small painter of 3D objects on a 2D canvas: flat lit faces, sorted by depth. It draws the shelf, the doors and the
 * Quran circle without a 3D library.
 * `cy` is where the ground sits in the canvas (0 top, 1 bottom); `zoom` is the size of one unit.
 */
export function createScene(cv: HTMLCanvasElement, yaw: number, pitch: number, cy: number, zoom: number) {
  const d = pixelRatio(),
    w = Math.round(cv.clientWidth * d),
    h = Math.round(cv.clientHeight * d);
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  const c = cv.getContext("2d")!;
  c.clearRect(0, 0, w, h);
  const F: Face[] = [];
  const S = Math.min(w, h * 1.22) * zoom,
    ca = Math.cos(yaw),
    sa = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  const P = (p: Point3): Projected => {
    const x = p[0] * ca - p[2] * sa,
      z = p[0] * sa + p[2] * ca,
      y = p[1] * cp - z * sp,
      q = p[1] * sp + z * cp,
      k = 7 / (7 - q);
    return [w / 2 + x * k * S, h * cy - y * k * S, q, k];
  };
  const lit = (hex: string, f: number) =>
    "rgb(" +
    [1, 3, 5].map((i) => Math.round(clamp(parseInt(hex.slice(i, i + 2), 16) * f, 0, 255))).join(",") +
    ")";
  const face = (pts: Point3[], col: string, f = 1, bias = 0) => {
    const q = pts.map(P);
    F.push({ q, col: lit(col, f), z: q.reduce((a, b) => a + b[2], 0) / q.length + bias });
  };
  const path = (q: Projected[]) => {
    c.beginPath();
    q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
  };
  const flush = () => {
    F.sort((a, b) => a.z - b.z);
    for (const f of F) {
      path(f.q);
      c.fillStyle = f.col;
      c.fill();
      c.strokeStyle = f.col;
      c.lineWidth = 0.7 * d;
      c.stroke();
    }
    F.length = 0;
  };
  const ring = (r: number, y: number, n = 96, o = 0): Point3[] =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 6.2832,
        k = o ? r * (1 + o * Math.cos(a * 12)) : r;
      return [Math.cos(a) * k, y, Math.sin(a) * k];
    });
  const flat = (pts: Point3[], col: string) => {
    path(pts.map(P));
    c.fillStyle = col;
    c.fill();
  };
  const drum = (x: number, z: number, r: number, y: number, t: number, col: string) => {
    const n = 20,
      a = Array.from({ length: n }, (_, i): [number, number] => [
        x + Math.cos((i / n) * 6.2832) * r,
        z + Math.sin((i / n) * 6.2832) * r,
      ]);
    for (let i = 0; i < n; i++) {
      const u = a[i],
        v = a[(i + 1) % n],
        m = ((i + 0.5) / n) * 6.2832;
      face(
        [
          [u[0], y, u[1]],
          [v[0], y, v[1]],
          [v[0], y + t, v[1]],
          [u[0], y + t, u[1]],
        ],
        col,
        0.68 + 0.2 * Math.cos(m - 2.2),
      );
    }
    face(
      a.map((p): Point3 => [p[0], y + t, p[1]]),
      col,
      1.04,
      r * 0.9,
    );
    face(
      a.map((p): Point3 => [x + (p[0] - x) * 0.72, y + t + 0.004, z + (p[1] - z) * 0.72]),
      col,
      1.18,
      r * 0.9 + 0.01,
    );
  };
  const rehal = (y: number, k: number) => {
    const w2 = 0.2 * k;
    for (const s of [-1, 1]) {
      face(
        [
          [-s * 0.24 * k, y, -w2],
          [-s * 0.24 * k, y, w2],
          [s * 0.3 * k, y + 0.46 * k, w2],
          [s * 0.3 * k, y + 0.46 * k, -w2],
        ],
        "#8A5A2E",
        s > 0 ? 1 : 0.8,
      );
      face(
        [
          [0, y + 0.3 * k, -w2 * 1.15],
          [0, y + 0.3 * k, w2 * 1.15],
          [s * 0.37 * k, y + 0.56 * k, w2 * 1.15],
          [s * 0.37 * k, y + 0.56 * k, -w2 * 1.15],
        ],
        "#FFFBEA",
        s > 0 ? 0.96 : 1.02,
        0.3,
      );
      for (let i = 0; i < 5; i++) {
        const g = -w2 * 0.8 + i * w2 * 0.4,
          a = 0.06 * k,
          b = 0.31 * k,
          e = (x: number) => y + 0.3 * k + (x / (0.37 * k)) * 0.26 * k + 0.006;
        face(
          [
            [s * a, e(a), g],
            [s * a, e(a), g + w2 * 0.12],
            [s * b, e(b), g + w2 * 0.12],
            [s * b, e(b), g],
          ],
          "#B9A87A",
          1,
          0.32,
        );
      }
    }
  };

  return { c, d, w, h, S, P, face, flat, ring, drum, rehal, flush, path };
}

export type Scene = ReturnType<typeof createScene>;

/** The outline of a pointed arch, on a wall facing the viewer. */
export const arch = (x: number, w: number, y: number, h: number) => {
  const o: [number, number][] = [
    [x - w, y],
    [x + w, y],
  ];
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * Math.PI,
      s = Math.sin(a);
    o.push([x + Math.cos(a) * w, y + h + Math.pow(s, 1.35) * w * 1.05]);
  }
  return o;
};
