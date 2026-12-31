import type { Dictionary } from "@/content";

export interface GameProps {
  t: Dictionary["nur"];
  /** The points so far, already written in the visitor's numerals. */
  score: string;
  onScore(points: number): void;
}
