"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

import { PanelSkeleton } from "@/components/ui/Skeleton";
import type { Dictionary } from "@/content";
import type { Site } from "@/data/types";
import type { Locale } from "@/i18n/config";

import { ComingPanel } from "./ComingPanel";
import styles from "./Sites.module.css";

export interface PanelProps {
  site: Site;
  t: Dictionary;
  locale: Locale;
}

/** Fetches them before they are asked for, so a site opens already drawn. If it fails, opening it tries again. */
export const warmPanels = () =>
  void Promise.allSettled([import("@/features/nur/NurPanel"), import("@/features/sohbah/SohbahPanel")]);

/**
 * Sites that show a demo of themselves on the stage, by slug. Each is loaded when it is needed, and while it is on
 * its way the stage holds a skeleton in its shape and colour. A site that is not here gets the general panel.
 * The import() is written inside dynamic(): only then does Next put the panel's style sheet in the first page.
 */
const NurPanel = dynamic<PanelProps>(() => import("@/features/nur/NurPanel").then((m) => m.NurPanel), {
  loading: () => (
    <div className={styles.waiting} style={{ background: "#FFF6CF" }}>
      <PanelSkeleton kind="book" label="…" />
    </div>
  ),
});
const SohbahPanel = dynamic<PanelProps>(
  () => import("@/features/sohbah/SohbahPanel").then((m) => m.SohbahPanel),
  {
    loading: () => (
      <div className={styles.waiting} style={{ background: "#1B4A25" }}>
        <PanelSkeleton kind="circle" label="…" dark />
      </div>
    ),
  },
);

const PANELS: Record<string, ComponentType<PanelProps>> = {
  "nur-al-bayan": NurPanel,
  sohbah: SohbahPanel,
};

export function SitePanel(props: PanelProps) {
  const Panel = PANELS[props.site.slug];
  return Panel ? <Panel {...props} /> : <ComingPanel site={props.site} t={props.t.sites} />;
}
