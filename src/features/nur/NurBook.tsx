"use client";

import { useEffect, useImperativeHandle, useRef, type ReactNode, type Ref } from "react";
import { flushSync } from "react-dom";

import { onStillChange } from "@/lib/preferences";

import { drawBookBody, drawEdges, paperGrain } from "./book-body";
import styles from "./NurBook.module.css";
import { PageFlip } from "./page-flip";

/** Below this the book shows one page at a time. The style sheet has the same number. */
const ONE_PAGE = "(max-width: 640px)";

export interface BookHandle {
  /** Turns from what is open to another page; `commit` changes the page and must do it at once. */
  turn(from: number, to: number, commit: () => void): void;
}

/** A real book: a cover, a block of pages that thins on one side as it thickens on the other, and leaves that bend. */
export function NurBook({
  ref,
  page,
  label,
  turnLabel,
  onTurn,
  children,
}: {
  ref: Ref<BookHandle>;
  page: number;
  label: string;
  turnLabel: string;
  onTurn(): void;
  children: ReactNode;
}) {
  const book = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLCanvasElement>(null);
  const top = useRef<HTMLCanvasElement>(null);
  const bottom = useRef<HTMLCanvasElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const leaves = useRef<HTMLDivElement>(null);
  const flip = useRef<PageFlip | null>(null);

  useImperativeHandle(ref, () => ({
    turn(from, to, commit) {
      flip.current ??= new PageFlip(sheet.current!, leaves.current!, `${styles.sheet} ${styles.paper}`);
      flip.current.turn(from, to, matchMedia(ONE_PAGE).matches, () => flushSync(commit));
    },
  }));

  useEffect(() => {
    book.current!.style.setProperty("--g", paperGrain());
    const unsubscribe = onStillChange(() => flip.current?.stop());
    return () => {
      unsubscribe();
      flip.current?.stop();
    };
  }, []);

  useEffect(() => {
    const draw = () => {
      if (!body.current) return;
      const one = matchMedia(ONE_PAGE).matches;
      drawBookBody(body.current, page, one);
      if (!one) drawEdges(body.current, top.current!, bottom.current!);
    };
    const sized = new ResizeObserver(draw);
    sized.observe(body.current!);
    return () => sized.disconnect();
  }, [page]);

  return (
    <div className={styles.place}>
      <div ref={book} className={styles.book} role="group" aria-label={label} dir="rtl">
        <canvas ref={body} className={styles.body} aria-hidden="true" />
        <i className={styles.ribbon} aria-hidden="true" />
        <div ref={sheet} className={styles.sheet}>
          {children}
        </div>
        <canvas ref={top} className={`${styles.edge} ${styles.edgeTop}`} aria-hidden="true" />
        <canvas ref={bottom} className={`${styles.edge} ${styles.edgeBottom}`} aria-hidden="true" />
        <button className={styles.corner} type="button" aria-label={turnLabel} onClick={onTurn} />
        <div ref={leaves} className={styles.leaves} aria-hidden="true" inert />
      </div>
    </div>
  );
}
