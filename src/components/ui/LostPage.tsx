import type { ReactNode } from "react";

import { FOOTPRINT } from "./Loader";
import styles from "./LostPage.module.css";

/** Where a page would have been: prints that the wind is taking, a plain word, and a way out. */
export const LostPage = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <main className={styles.page}>
    <div className={styles.trail} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="-45 -55 90 110" style={{ "--i": i }}>
          <path fill="currentColor" d={FOOTPRINT} />
        </svg>
      ))}
    </div>
    <h1 className="display">{title}</h1>
    <p>{text}</p>
    <div className={styles.actions}>{children}</div>
  </main>
);
