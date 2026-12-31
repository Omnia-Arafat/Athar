import type { ComponentProps } from "react";

import styles from "./Button.module.css";

type Tone = "rust" | "paper" | "amber";
const look = (tone: Tone, className?: string) =>
  [styles.press, tone !== "rust" && styles[tone], className].filter(Boolean).join(" ");

/** `data-press` lets the light on the button follow the pointer (see lib/engine/pointer.ts). */
export function Button({
  tone = "rust",
  className,
  type = "button",
  ...rest
}: ComponentProps<"button"> & { tone?: Tone }) {
  return <button type={type} data-press="" className={look(tone, className)} {...rest} />;
}

export function ButtonLink({ tone = "rust", className, ...rest }: ComponentProps<"a"> & { tone?: Tone }) {
  return <a data-press="" className={look(tone, className)} {...rest} />;
}
