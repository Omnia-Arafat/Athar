import { LOGO } from "@/components/ui/logo-paths";
import { FOOTPRINT } from "@/components/ui/Loader";
import type { Locale } from "@/i18n/config";
import { fontFamily, fontReady } from "@/lib/engine/fonts";
import { seeded } from "@/lib/engine/math";

const SIZE = 1080;

/** The "Athar card": the planted word on a night sky above the sand, made on the device and sent nowhere. */
export async function drawWordCard(word: string, line: string, locale: Locale): Promise<Blob | null> {
  await Promise.all([fontReady("display", word + line), fontReady("body", line)]);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const c = canvas.getContext("2d")!;
  const sky = c.createLinearGradient(0, 0, 0, SIZE);
  sky.addColorStop(0, "#0B2530");
  sky.addColorStop(1, "#2C5A60");
  c.fillStyle = sky;
  c.fillRect(0, 0, SIZE, SIZE);
  const random = seeded(7);
  for (let i = 0; i < 130; i++) {
    c.fillStyle = `rgba(255,241,205,${0.2 + random() * 0.6})`;
    c.beginPath();
    c.arc(random() * SIZE, random() * 620, 0.8 + random() * 2, 0, 7);
    c.fill();
  }
  c.fillStyle = "#EBD5AC";
  c.beginPath();
  c.moveTo(0, SIZE);
  for (let x = 0; x <= SIZE; x += 10) c.lineTo(x, 800 + Math.sin(x / 210) * 34 + Math.sin(x / 90) * 7);
  c.lineTo(SIZE, SIZE);
  c.fill();
  // The hoopoe's prints cross the sand.
  const print = new Path2D(FOOTPRINT);
  c.fillStyle = "#A8431A";
  for (let i = 0; i < 9; i++) {
    c.save();
    c.translate(120 + i * 105, 900 + Math.sin(i * 0.9) * 22 + (i % 2 ? 16 : -16));
    c.rotate(locale === "ar" ? -Math.PI / 2 : Math.PI / 2);
    c.scale(0.42, 0.42);
    c.globalAlpha = 0.35 + i * 0.06;
    c.fill(print);
    c.restore();
  }
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.direction = /[\u0600-\u06FF]/.test(word) ? "rtl" : "ltr";
  let size = 260;
  do c.font = `700 ${(size -= 10)}px ${fontFamily("display")}`;
  while (c.measureText(word).width > 880 && size > 60);
  c.fillStyle = "#FFF1C2";
  c.shadowColor = "rgba(255,184,61,.8)";
  c.shadowBlur = 50;
  c.fillText(word, SIZE / 2, 440);
  c.shadowBlur = 0;
  c.direction = locale === "ar" ? "rtl" : "ltr";
  c.font = `500 42px ${fontFamily("body")}`;
  c.fillStyle = "#F6EFE0";
  c.fillText(line, SIZE / 2, 690);
  const { viewBox, letters, prints } = LOGO[locale];
  const [x = 0, y = 0, w = 1, h = 1] = viewBox.split(" ").map(Number);
  const scale = Math.min(300 / w, 110 / h);
  c.translate(SIZE / 2 - (w * scale) / 2, 90);
  c.scale(scale, scale);
  c.translate(-x, -y);
  c.fillStyle = "#FFF8EA";
  c.fill(new Path2D(letters));
  c.fillStyle = "#F2B365";
  c.fill(new Path2D(prints));
  return new Promise((done) => canvas.toBlob(done, "image/png"));
}

/** Shares the card where the device can share pictures, and saves it otherwise. */
export async function shareWordCard(blob: Blob, text: string): Promise<"shared" | "saved" | "closed"> {
  const file = new File([blob], "athar.png", { type: "image/png" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "closed";
    }
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  return "saved";
}
