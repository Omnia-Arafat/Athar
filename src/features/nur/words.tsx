/** Words from the "fatha" page of the book. They are Arabic in both languages: they are what is being learned. */
export const WORDS = ["رَكَعَ", "كَتَبَ", "جَلَسَ", "زَرَعَ", "فَتَحَ", "سَجَدَ", "ذَهَبَ", "حَمَلَ"] as const;

export const lettersOf = (word: string) => word.match(/.[\u064B-\u0652]*/gu) ?? [];

const COLORS = ["#D8344E", "#3D68CA", "#1B8876"];

/** A word as the book prints it: every letter in its own colour. */
export const ColoredWord = ({ word }: { word: string }) =>
  lettersOf(word).map((letter, i) => (
    <span key={i} style={{ color: COLORS[i % 3] }}>
      {letter}
    </span>
  ));
