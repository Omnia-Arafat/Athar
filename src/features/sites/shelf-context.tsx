"use client";

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";

import type { Site, SiteKind } from "@/data/types";
import { isStill } from "@/lib/preferences";

export const SITES_ID = "sites";
export type Opening = "bloom" | "fade";

interface Shelf {
  sites: Site[];
  /** The site on the stage, and the one it is covering while it opens. */
  current: Site;
  leaving: Site | null;
  opening: Opening;
  filter: SiteKind | null;
  show(slug: string, opening?: Opening): void;
  settled(): void;
  filterBy(kind: SiteKind | null): void;
  /** Shows a kind of site and scrolls to it. */
  seek(kind: SiteKind): void;
}

const ShelfContext = createContext<Shelf | null>(null);

/** What is on the stage and on the shelf. The section, the doors, the tour and the hoopoe all move the same one. */
export function ShelfProvider({ sites, children }: { sites: Site[]; children: ReactNode }) {
  const [state, setState] = useState(() => ({
    current: sites[0]!,
    leaving: null as Site | null,
    opening: "fade" as Opening,
    filter: null as SiteKind | null,
  }));
  const show = useCallback(
    (slug: string, opening: Opening = "bloom") => {
      const next = sites.find((s) => s.slug === slug);
      if (!next) return;
      setState((s) =>
        s.current === next ? s : { ...s, current: next, leaving: isStill() ? null : s.current, opening },
      );
    },
    [sites],
  );
  const settled = useCallback(() => setState((s) => (s.leaving ? { ...s, leaving: null } : s)), []);
  const filterBy = useCallback(
    (kind: SiteKind | null) =>
      setState((s) => {
        const first = kind && s.current.kind !== kind ? sites.find((x) => x.kind === kind) : null;
        if (!first) return { ...s, filter: kind };
        return {
          ...s,
          filter: kind,
          current: first,
          leaving: isStill() ? null : s.current,
          opening: "bloom",
        };
      }),
    [sites],
  );
  const seek = useCallback(
    (kind: SiteKind) => {
      filterBy(kind);
      document.getElementById(SITES_ID)?.scrollIntoView({ behavior: isStill() ? "auto" : "smooth" });
    },
    [filterBy],
  );
  const shelf = useMemo(
    () => ({ sites, ...state, show, settled, filterBy, seek }),
    [sites, state, show, settled, filterBy, seek],
  );
  return <ShelfContext value={shelf}>{children}</ShelfContext>;
}

export function useShelf() {
  const shelf = use(ShelfContext);
  if (!shelf) throw new Error("useShelf needs a <ShelfProvider>");
  return shelf;
}
