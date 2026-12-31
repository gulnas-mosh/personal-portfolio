/** An optimized image (WebP, ~1600–2000px wide) served from /public. */
export type Media = {
  src: string
  alt: string
}

export type Slide = {
  /** Screen name, shown bold. A full stop is added after it. */
  name: string
  /** What to notice in this screen. */
  note: string
  image?: Media
}

export type Feature = {
  platform: 'web' | 'mobile'
  title: string
  body: string
  slides: Slide[]
}

export type Project = {
  /** URL segment: /projects/<slug> */
  slug: string
  title: string
  season: string
  /** One-line summary for the index card and case-study header. */
  summary: string
  /** The project's own color, used for the case-study band. */
  color: { light: string; dark: string }
  cover?: Media
  /** What you made, who it was for, and what you owned, in 2–3 sentences. */
  description: string
  link?: { label: string; href: string }
  overview?: Media
  features: Feature[]
}
