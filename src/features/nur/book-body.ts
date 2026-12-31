import { pixelRatio, seeded } from "@/lib/engine/math";

/** How far the edge of open paper dips at `u` across the book, at the top and at the bottom. */
export function edgeDip(u: number): [number, number] {
  const q = Math.abs(u - 0.5),
    e = Math.exp(-q / 0.055),
    o = Math.pow(q / 0.5, 6) * 3;
  return [13 * e + o, 9 - 9 * e + o * 0.3];
}

/** The dips, cut out of the drawing of the book itself. */
export function drawEdges(body: HTMLCanvasElement, top: HTMLCanvasElement, bottom: HTMLCanvasElement) {
  const W = body.clientWidth - 120,
    H = body.clientHeight - 140,
    h = 14,
    d = body.width / (W + 120);
  if (W < 1) return;
  for (const cv of [top, bottom]) {
    const low = cv === bottom,
      c = cv.getContext("2d")!;
    cv.width = W * d;
    cv.height = h * d;
    c.scale(d, d);
    c.beginPath();
    c.moveTo(0, low ? h : 0);
    for (let a = 0; a <= 80; a++) {
      const dip = edgeDip(a / 80);
      c.lineTo((W * a) / 80, low ? h - dip[1] : dip[0]);
    }
    c.lineTo(W, low ? h : 0);
    c.clip();
    c.drawImage(body, 60 * d, (40 + (low ? H - h : 0)) * d, W * d, h * d, 0, 0, W, h);
  }
}

/** The book itself in one drawing: its shadow, its cover, and the pages left on each side after `p` turns. */
export function drawBookBody(cv: HTMLCanvasElement, p: number, one: boolean) {
  const W = cv.clientWidth - 120,
    H = cv.clientHeight - 140,
    d = pixelRatio();
  if (W < 1) return;
  cv.width = (W + 120) * d;
  cv.height = (H + 140) * d;
  const c = cv.getContext("2d")!;
  c.scale(d, d);
  c.translate(60, 40);
  const box = (x: number, y: number, w: number, h: number, r: number) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  };
  c.save();
  c.shadowColor = "rgba(62,24,100,.55)";
  c.shadowBlur = 42 * d;
  c.shadowOffsetY = 34 * d;
  c.fillStyle = "#250948";
  box(-20, 0, W + 40, H + 31, 9);
  c.fill();
  c.restore();
  let g = c.createLinearGradient(-20, 0, W + 20, 0);
  if (one) {
    g.addColorStop(0, "#4C1889");
    g.addColorStop(1, "#5B2399");
  } else
    for (const [k, q] of [
      [0, "#4C1889"],
      [0.475, "#4C1889"],
      [0.485, "#2C0B55"],
      [0.5, "#6A2FB0"],
      [0.515, "#2C0B55"],
      [0.525, "#4C1889"],
      [1, "#4C1889"],
    ] as const)
      g.addColorStop(k, q);
  c.fillStyle = g;
  box(-20, -9, W + 40, H + 36, 9);
  c.fill();
  c.strokeStyle = "rgba(255,255,255,.3)";
  c.lineWidth = 1;
  box(-19, -8, W + 38, H + 34, 8);
  c.stroke();
  c.strokeStyle = "#D9B54A";
  c.lineWidth = 1.6;
  box(-15.5, -4.5, W + 31, H + 27, 6);
  c.stroke();
  const cur = (u: number): [number, number] => (one ? [0, 9] : edgeDip(u));
  for (let k = 13; k > 0; k--) {
    const L = -k * (1.2 - p * 0.16),
      R = W + k * (0.35 + p * 0.16),
      y = k * 1.25,
      w = R - L;
    c.beginPath();
    for (let a = 0; a <= 60; a++) c.lineTo(L + (w * a) / 60, cur(a / 60)[0] + y * 0.6);
    for (let a = 60; a >= 0; a--) c.lineTo(L + (w * a) / 60, H - (one ? 0 : cur(a / 60)[1]) + y);
    c.closePath();
    g = c.createLinearGradient(L, 0, R, 0);
    const A = k % 2 ? "#F6EDD3" : "#D3C08F",
      B = k % 2 ? "#C9B27C" : "#A98F5B";
    if (one) {
      g.addColorStop(0, A);
      g.addColorStop(1, B);
    } else {
      g.addColorStop(0, A);
      g.addColorStop(0.4, A);
      g.addColorStop(0.5, B);
      g.addColorStop(0.6, A);
      g.addColorStop(1, A);
    }
    c.fillStyle = g;
    c.fill();
  }
}

/** The fibres of the paper, as a CSS background. */
export function paperGrain() {
  const c = document.createElement("canvas"),
    W = (c.width = 1100),
    H = (c.height = 640),
    g = c.getContext("2d")!,
    rn = seeded(9);
  g.lineWidth = 1;
  for (let i = 0; i < 5200; i++) {
    const x = rn() * W,
      y = rn() * H,
      l = 4 + rn() * 22;
    g.strokeStyle =
      rn() < 0.6
        ? "rgba(110,75,30," + (0.03 + rn() * 0.08) + ")"
        : "rgba(255,255,255," + (0.06 + rn() * 0.16) + ")";
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + l / 2, y + (rn() - 0.5) * 5, x + l, y + (rn() - 0.5) * 4);
    g.stroke();
  }
  return "url(" + c.toDataURL() + ") 0 0/100% 100%";
}
