import type { Feature, Project } from '../types'

/*
 * PLACEHOLDER projects mirroring the Figma templates. Replace each with a real
 * project file (e.g. tomoji.ts) and list it in ./index.ts.
 */

const slides = [1, 2, 3].map(() => ({
  name: '[Screen name]',
  note: '[What to notice in this screen.]',
}))

const features: Feature[] = [
  {
    platform: 'web',
    title: '[Web feature title]',
    body: '[Briefly explain what people can do here and why it matters.]',
    slides,
  },
  {
    platform: 'mobile',
    title: '[Mobile feature title]',
    body: '[Briefly explain what people can do here and why it matters.]',
    slides,
  },
]

function placeholder(n: number): Project {
  return {
    slug: `project-0${n}`,
    title: '[Project title]',
    season: '[Season]',
    summary: '[One-line project summary]',
    color: { light: '#e0e1e3', dark: '#333437' },
    description:
      '[Describe what you made, who it was for, and what you owned in 2–3 sentences.]',
    link: { label: '[Code or live link]', href: '#' },
    features,
  }
}

export const placeholders = [placeholder(1), placeholder(2), placeholder(3)]
