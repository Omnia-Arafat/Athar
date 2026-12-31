import type { Site } from "@/data/types";
import { mix } from "@/lib/engine/math";
import { pointer } from "@/lib/engine/pointer";
import type { Engine } from "@/lib/engine/run";
import { isStill } from "@/lib/preferences";

import { SITE_OBJECTS } from "./site-objects";

export type ObjectPlace = "shelf" | "door" | "stage";

/** Turns a site's object: on the shelf it looks at whoever rests on it, in a door it sways, on the stage it follows. */
export class ObjectEngine implements Engine {
  private yaw: number;
  private drawn = Infinity;
  private drawnAt = 0;
  private pickedAt = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly site: Pick<Site, "kind" | "colors">,
    private readonly place: ObjectPlace,
  ) {
    this.yaw = place === "stage" ? -1.2 : this.rest;
  }

  private get rest() {
    const round = this.site.kind === "circle";
    return this.place === "shelf"
      ? round
        ? -0.12
        : -0.5
      : this.place === "door"
        ? round
          ? 0
          : -0.35
        : round
          ? 0
          : -0.45;
  }

  resize() {
    this.drawn = Infinity;
    this.drawnAt = 0;
  }

  frame(now: number) {
    if (now - this.drawnAt < (isStill() ? 300 : 28) || !this.canvas.clientWidth) return;
    this.drawnAt = now;
    const to = isStill() ? this.rest : this.rest + this.lean(now / 1000);
    this.yaw =
      isStill() || this.place === "door" ? to : mix(this.yaw, to, this.place === "stage" ? 0.1 : 0.2);
    if (Math.abs(this.yaw - this.drawn) < 0.002) return;
    this.drawn = this.yaw;
    const { cover, accent } = this.site.colors;
    SITE_OBJECTS[this.site.kind](this.canvas, cover, accent, this.yaw, this.place === "stage");
  }

  private lean(t: number) {
    const round = this.site.kind === "circle";
    if (this.place === "door") return Math.sin(t * 0.8) * 0.3;
    if (this.place === "stage") return (pointer.x / innerWidth - 0.5) * 1.1 + Math.sin(t * 0.6) * 0.18;
    const item = this.canvas.closest("button");
    if (item?.matches(":hover, :focus-visible")) return round ? 0.3 : 0.75;
    if (item?.getAttribute("aria-pressed") !== "true") {
      this.pickedAt = 0;
      return 0;
    }
    // The picked one turns to show itself, then comes to rest.
    this.pickedAt ||= t;
    const sway = Math.max(0, 1 - (t - this.pickedAt) / 6);
    return Math.sin((t - this.pickedAt) * 1.6) * sway * (round ? 0.22 : 0.4) + (round ? 0 : 0.3);
  }
}
