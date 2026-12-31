import {
  Amiri,
  Amiri_Quran,
  Aref_Ruqaa,
  Cairo,
  IBM_Plex_Sans_Arabic,
  Scheherazade_New,
  Tajawal,
} from "next/font/google";

/* Only the two faces of the first screen are preloaded. The others are fetched when their text is about to show. */
const display = Aref_Ruqaa({ subsets: ["arabic", "latin"], weight: "700", variable: "--font-display" });
const body = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-body",
});
const quran = Amiri_Quran({ subsets: ["arabic"], weight: "400", variable: "--font-quran", preload: false });
const prose = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-prose",
  preload: false,
});
const poetry = Scheherazade_New({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-poetry",
  preload: false,
});
const nur = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "700", "800"],
  variable: "--font-nur",
  preload: false,
});
const sohbah = Cairo({ subsets: ["arabic", "latin"], variable: "--font-sohbah", preload: false });

export const fontVariables = [display, body, quran, prose, poetry, nur, sohbah]
  .map((f) => f.variable)
  .join(" ");
