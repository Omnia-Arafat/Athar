import type { Locale } from "@/i18n/config";

import { LOGO } from "./logo-paths";

/** The drawn name of the site. Its three dots are the hoopoe's prints. Sized by height, from CSS. */
export function Logo({
  locale,
  night = false,
  className,
}: {
  locale: Locale;
  night?: boolean;
  className?: string;
}) {
  const { viewBox, letters, prints } = LOGO[locale];
  return (
    <svg aria-hidden="true" className={className} viewBox={viewBox}>
      <path fill={night ? "#FFF8EA" : "#1B1612"} d={letters} />
      <path fill={night ? "#F2B365" : "#A8431A"} d={prints} />
    </svg>
  );
}
