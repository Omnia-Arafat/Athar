import { Star } from "../shapes";
import styles from "./Games.module.css";
import type { GameProps } from "./types";

export const Score = ({ t, score }: Pick<GameProps, "t" | "score">) => (
  <span className={styles.score} dir="auto">
    <Star />
    {t.score} <b>{score}</b>
  </span>
);
