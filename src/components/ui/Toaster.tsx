"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { Icon } from "./Icon";
import { dismissToast, getToasts, subscribeToasts, type ToastMessage } from "./toast-store";
import styles from "./Toaster.module.css";

const NONE: readonly ToastMessage[] = [];

/** One for the whole site. The region is always in the page, so screen readers announce what arrives in it. */
export function Toaster({ label, dismiss }: { label: string; dismiss: string }) {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts, () => NONE);
  return (
    <section
      className={styles.region}
      aria-label={label}
      aria-live="polite"
      aria-relevant="additions"
      data-screen-only
    >
      {toasts.map((t) => (
        <Toast key={t.id} message={t} dismiss={dismiss} />
      ))}
    </section>
  );
}

function Toast({ message, dismiss }: { message: ToastMessage; dismiss: string }) {
  const { id, life, tone, title, text, action } = message;
  const [held, setHeld] = useState(false);
  // Its time stops while someone is reading it or has the keyboard on it.
  useEffect(() => {
    if (held || !life) return;
    const timer = setTimeout(() => dismissToast(id), life);
    return () => clearTimeout(timer);
  }, [held, id, life]);
  return (
    <div
      className={`${styles.toast} ${styles[tone] ?? ""}`}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <span className={styles.badge}>
        <Icon name={tone === "bad" ? "warn" : "check"} />
      </span>
      <div className={styles.words}>
        {title && <strong>{title}</strong>}
        <span>{text}</span>
        {action && (
          <div>
            <a className={styles.action} href={action.href} target="_blank" rel="noopener">
              {action.label}
            </a>
          </div>
        )}
      </div>
      <button className={styles.close} type="button" aria-label={dismiss} onClick={() => dismissToast(id)}>
        <Icon name="close" />
      </button>
    </div>
  );
}
