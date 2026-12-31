/** Line icons on a 24 grid. They decorate a text or a labelled button, so readers skip them. */
const PATHS = {
  down: <path d="M12 4v15M5 12l7 7 7-7" />,
  /** Points to the start of the line of reading in Arabic; `flip` turns it for English. */
  onward: <path d="M20 12H5M11 5l-7 7 7 7" />,
  chevron: <path d="M15 5l-7 7 7 7" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.500l5 5L19.500 7" />,
  warn: <path d="M12 7v6.500M12 17.500v.01M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19z" />,
  mail: (
    <>
      <rect x="2" y="4.500" width="20" height="15" rx="2.500" />
      <path d="M3 6.500l9 7 9-7" />
    </>
  ),
  comfort: (
    <>
      <circle cx="12" cy="4.500" r="1.800" />
      <path d="M4.500 8.500c5 1.500 10 1.500 15 0M12 9.700V14M12 14l-3.500 6.500M12 14l3.500 6.500" />
    </>
  ),
  save: <path d="M12 3.500v11M7 10l5 5 5-5M4.500 20h15" />,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20, flip = false }: { name: IconName; size?: number; flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={size > 24 ? 2 : 2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-icon={name}
    >
      <g transform={flip ? "matrix(-1 0 0 1 24 0)" : undefined}>{PATHS[name]}</g>
    </svg>
  );
}
