/** The hoopoe is drawn from one sheet of ten columns. These are the frames in it. */
const COLUMNS = 10;
export const HOOPOE_SHEET = "/hoopoe/sheet.webp";
export const HOOPOE_BOX = 150;

export const POSE = {
  /** Standing: four heights of the crest, each with nine turns of the head, open-eyed then blinking. */
  stand: (crest: number, head: number, blink: boolean) => crest * 18 + (blink ? 9 : 0) + head,
  walk: (step: number) => 72 + (Math.floor(step) % 8),
  fly: (beat: number) => 80 + (Math.floor(beat) % 10),
  turn: (t: number) => 90 + Math.min(4, Math.floor(t * 5)),
  /** Wings opening or folding, 0 to 1. */
  wings: (t: number) => 95 + Math.min(2, Math.max(0, Math.floor(t))),
};

export class HoopoeSprite {
  private readonly sheet = new Image();
  private shown = "";

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.sheet.decoding = "async";
    this.sheet.src = HOOPOE_SHEET;
  }

  draw(frame: number, dir: number) {
    const { sheet, canvas } = this;
    const key = `${frame}/${dir}`;
    if (key === this.shown || !sheet.complete || !sheet.naturalWidth) return;
    const c = canvas.getContext("2d");
    if (!c) return;
    this.shown = key;
    const n = sheet.naturalWidth / COLUMNS;
    if (canvas.width !== n) canvas.width = canvas.height = n;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, n, n);
    if (dir < 0) c.setTransform(-1, 0, 0, 1, n, 0);
    c.drawImage(sheet, (frame % COLUMNS) * n, Math.floor(frame / COLUMNS) * n, n, n, 0, 0, n, n);
  }
}
