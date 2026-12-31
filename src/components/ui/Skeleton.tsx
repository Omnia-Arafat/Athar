import type { CSSProperties } from "react";

import type { SiteKind } from "@/data/types";

import styles from "./Skeleton.module.css";

export function Bone({
  width = "100%",
  height = "1.2rem",
  style,
}: {
  width?: string;
  height?: string;
  style?: CSSProperties;
}) {
  return <span className={styles.bone} style={{ width, height, maxWidth: "100%", ...style }} />;
}

/** The last line is shorter, as in any paragraph. */
export function TextSkeleton({ lines = 3 }: { lines?: number }) {
  return Array.from({ length: lines }, (_, i) => <Bone key={i} width={i === lines - 1 ? "62%" : "100%"} />);
}

/**
 * Takes the shape of what is coming: a book opens in two pages, a circle is round, an academy has a dome.
 * `label` is what screen readers hear in its place.
 */
export function PanelSkeleton({
  kind,
  label,
  dark = false,
}: {
  kind: SiteKind;
  label: string;
  dark?: boolean;
}) {
  return (
    <div role="status" className={`${styles.skeleton} ${styles.panel} ${dark ? styles.dark : ""}`}>
      <span className="sr-only">{label}</span>
      <div className={styles.words} aria-hidden="true">
        <Bone width="70%" height="3.2rem" />
        <TextSkeleton />
        <div className={styles.chips}>
          {[7, 5.5, 8, 6].map((w) => (
            <Bone key={w} width={`${w}rem`} height="2.8rem" style={{ borderRadius: 99 }} />
          ))}
        </div>
        <Bone width="11rem" height="3.2rem" />
      </div>
      <div className={styles.object} aria-hidden="true">
        {kind === "book" ? (
          <div className={styles.spread}>
            <span className={styles.bone} />
            <span className={styles.bone} />
          </div>
        ) : (
          <span className={`${styles.bone} ${kind === "circle" ? styles.ring : styles.school}`} />
        )}
      </div>
    </div>
  );
}
