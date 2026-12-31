import localFont from "next/font/local";

// Self-hosted, Latin subset. Licenses: app/fonts/OFL-*.txt (SIL Open Font License 1.1).
// Optima is a system font and is not loaded here (see ART_DIRECTION.md, Type).

/** Headings, titles, the name. */
export const instrumentSerif = localFont({
  src: [
    { path: "./fonts/InstrumentSerif-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/InstrumentSerif-Italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

/** Labels, counts, season, meta. Not used above the fold on the landing page. */
export const jetBrainsMono = localFont({
  src: "./fonts/JetBrainsMono-Regular.woff2",
  weight: "400",
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});
