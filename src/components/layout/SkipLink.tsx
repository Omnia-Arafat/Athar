import styles from "./SkipLink.module.css";

export const MAIN_ID = "content";

export const SkipLink = ({ text }: { text: string }) => (
  <a className={styles.skip} href={`#${MAIN_ID}`}>
    {text}
  </a>
);
