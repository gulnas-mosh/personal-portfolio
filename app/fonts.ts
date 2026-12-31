import localFont from "next/font/local";

// Self-hosted, Latin subset. Licenses: app/fonts/OFL-*.txt (SIL Open Font License 1.1).
// Body text is Optima, a system font on Apple devices (not loaded here). Devices without
// Optima (Windows, Android) fall back to Marcellus, which is only downloaded there.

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

/**
 * Stand-in for Optima where it is not installed. Used only through the body font
 * stack (Optima first), so Apple devices never download it. Regular weight only.
 */
export const marcellus = localFont({
  src: "./fonts/Marcellus-Regular.woff2",
  weight: "400",
  variable: "--font-marcellus",
  display: "swap",
  preload: false,
  // no metric-matched fallback: it would stand in for Optima, not for Marcellus
  adjustFontFallback: false,
});
