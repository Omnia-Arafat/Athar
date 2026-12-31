import type { SiteKind } from "@/data/types";

import { arch, createScene, type Point3 } from "./scene";

type Draw = (cv: HTMLCanvasElement, c1: string, c2: string, yaw: number, big: boolean) => void;

const book: Draw = (cv, c1, c2, yaw, big) => {
  const g = createScene(cv, yaw, 0.2, big ? 0.84 : 0.9, big ? 0.42 : 0.5),
    W = 0.5,
    H = 1.42,
    D = 0.15,
    bx = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, col: string, b: number) => {
      g.face(
        [
          [x0, y0, z1],
          [x1, y0, z1],
          [x1, y1, z1],
          [x0, y1, z1],
        ],
        col,
        1,
        b,
      );
      g.face(
        [
          [x0, y0, z0],
          [x1, y0, z0],
          [x1, y1, z0],
          [x0, y1, z0],
        ],
        col,
        0.8,
        b,
      );
      g.face(
        [
          [x1, y0, z0],
          [x1, y0, z1],
          [x1, y1, z1],
          [x1, y1, z0],
        ],
        col,
        0.74,
        b,
      );
      g.face(
        [
          [x0, y0, z0],
          [x0, y0, z1],
          [x0, y1, z1],
          [x0, y1, z0],
        ],
        col,
        0.82,
        b,
      );
      g.face(
        [
          [x0, y1, z0],
          [x1, y1, z0],
          [x1, y1, z1],
          [x0, y1, z1],
        ],
        col,
        1.12,
        b,
      );
    };
  bx(-W + 0.05, W - 0.03, 0.04, H - 0.04, -D + 0.03, D - 0.03, "#FFF6DC", 0);
  bx(-W, W, 0, H, D - 0.03, D + 0.02, c1, 0.2 * Math.cos(yaw));
  bx(-W, W, 0, H, -D - 0.02, -D + 0.03, c1, -0.2 * Math.cos(yaw));
  bx(W - 0.04, W + 0.02, 0, H, -D, D, c1, 0.12 * Math.sin(-yaw));
  g.flush();
  if (Math.cos(yaw) > 0.1) {
    const z = D + 0.025,
      fr = (m: number): Point3[] => [
        [-W + m, m, z],
        [W - m, m, z],
        [W - m, H - m, z],
        [-W + m, H - m, z],
      ];
    g.path(fr(0.09).map(g.P));
    g.c.strokeStyle = c2;
    g.c.lineWidth = 0.022 * g.S;
    g.c.stroke();
    g.flat(
      Array.from({ length: 16 }, (_, i): Point3 => {
        const a = (i / 16) * 6.2832 + 0.1963,
          r = i % 2 ? 0.27 : 0.2;
        return [Math.cos(a) * r, H * 0.56 + Math.sin(a) * r, z];
      }),
      c2,
    );
    g.flat(
      Array.from({ length: 24 }, (_, i): Point3 => [
        Math.cos((i / 24) * 6.2832) * 0.1,
        H * 0.56 + Math.sin((i / 24) * 6.2832) * 0.1,
        z,
      ]),
      c1,
    );
  }
};

/** A round carpet with a mushaf on its stand. */
const circle: Draw = (cv, c1, c2, yaw, big) => {
  const g = createScene(cv, yaw, 0.42, big ? 0.66 : 0.74, big ? 0.42 : 0.5);
  g.flat(g.ring(0.95, -0.05), "#5A3A1C");
  g.flat(g.ring(0.95, 0), c1);
  g.flat(g.ring(0.8, 0, 120, 0.05), c2);
  g.flat(g.ring(0.6, 0), c1);
  g.rehal(0, 1.7);
  g.flush();
};

/** A domed school. */
const academy: Draw = (cv, c1, c2, yaw, big) => {
  const g = createScene(cv, yaw, 0.26, big ? 0.74 : 0.86, big ? 0.42 : 0.5),
    bx = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, col: string) => {
      g.face(
        [
          [x0, y0, z1],
          [x1, y0, z1],
          [x1, y1, z1],
          [x0, y1, z1],
        ],
        col,
        1,
      );
      g.face(
        [
          [x1, y0, z0],
          [x1, y0, z1],
          [x1, y1, z1],
          [x1, y1, z0],
        ],
        col,
        0.78,
      );
      g.face(
        [
          [x0, y0, z0],
          [x0, y0, z1],
          [x0, y1, z1],
          [x0, y1, z0],
        ],
        col,
        0.84,
      );
      g.face(
        [
          [x0, y1, z0],
          [x1, y1, z0],
          [x1, y1, z1],
          [x0, y1, z1],
        ],
        col,
        1.1,
      );
    };
  const w2 = big ? "#F3EBD3" : c1;
  bx(-0.82, 0.82, 0, 0.72, -0.4, 0.4, w2);
  for (const x of [-0.52, 0, 0.52])
    g.face(
      arch(x, 0.17, 0.06, 0.32).map((p): Point3 => [p[0], p[1], 0.405]),
      big ? c1 : "#F6E3B4",
      big ? 0.7 : 1,
      0.6,
    );
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 18; j++) {
      const r = 0.38,
        q = (a: number, b: number): Point3 => [
          Math.cos(b) * Math.cos(a) * r,
          0.72 + Math.sin(a) * r * 1.2,
          Math.sin(b) * Math.cos(a) * r,
        ],
        a = (i / 6) * 1.571,
        b = ((i + 1) / 6) * 1.571,
        u = (j / 18) * 6.2832,
        v = ((j + 1) / 18) * 6.2832;
      g.face([q(a, u), q(a, v), q(b, v), q(b, u)], c2, 0.82 + 0.22 * Math.cos(u - 2.2) + i * 0.03, 0.25);
    }
  g.flush();
};

/** What stands on the shelf for each kind of site. */
export const SITE_OBJECTS: Record<SiteKind, Draw> = { book, circle, academy };
