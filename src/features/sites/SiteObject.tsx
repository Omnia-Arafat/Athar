"use client";

import { useRef } from "react";

import type { Site } from "@/data/types";
import { useEngine } from "@/lib/engine/use-engine";
import type { ObjectPlace } from "@/lib/scene/object-engine";

/** The object that stands for a site: a book, a mushaf on its stand, or a domed school, in the site's own colours. */
export function SiteObject({
  site,
  place,
  className,
}: {
  site: Site;
  place: ObjectPlace;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEngine(canvas, async () => {
    const { ObjectEngine } = await import("@/lib/scene/object-engine");
    return canvas.current && new ObjectEngine(canvas.current, site, place);
  });
  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
