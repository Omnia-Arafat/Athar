import styles from "./Loader.module.css";

export const FOOTPRINT =
  "M-6.4 15C-6.4 -10.6 -2.2 -23.4 -2.2 -46.8C-2.2 -49.8 2.2 -49.8 2.2 -46.8C2.2 -23.4 6.4 -10.6 6.4 15C6.4 23.5 -6.4 23.5 -6.4 15ZM-4.9 19.1C-19.8 1.3 -26 -8.6 -41.4 -23.1C-43.3 -25.4 -39.9 -28.2 -38 -25.9C-22.6 -11.5 -10 -6.9 4.9 10.9C10.4 17.4 0.6 25.6 -4.9 19.1ZM-4.9 10.9C10 -6.9 22.6 -11.5 38 -25.9C39.9 -28.2 43.3 -25.4 41.4 -23.1C26 -8.6 19.8 1.3 4.9 19.1C-0.6 25.6 -10.4 17.4 -4.9 10.9ZM6.1 15C6.1 28.2 2.2 34.8 2.2 45.8C2.2 48.8 -2.2 48.8 -2.2 45.8C-2.2 34.8 -6.1 28.2 -6.1 15C-6.1 6.9 6.1 6.9 6.1 15Z";

/** Athar's loader: the hoopoe's prints appear on the sand one by one, and the wind takes them. */
export function Loader({ text, page = false }: { text: string; page?: boolean }) {
  const loader = (
    <div className={styles.loader} role="status">
      <span className={styles.trail} aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <svg key={i} viewBox="-45 -55 90 110" style={{ "--i": i }}>
            <path fill="currentColor" d={FOOTPRINT} />
          </svg>
        ))}
      </span>
      <span className={styles.text}>{text}</span>
    </div>
  );
  return page ? <div className={styles.page}>{loader}</div> : loader;
}
