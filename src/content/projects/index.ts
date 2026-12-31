import type { Project } from '../types'
import { placeholders } from './placeholders'

/** Display order on the projects index and for previous / next links. */
export const projects: Project[] = [...placeholders]

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug)
}

/** Neighbours for the previous / next links; wraps around at the ends. */
export function getNeighbours(slug: string) {
  const i = projects.findIndex((project) => project.slug === slug)
  const n = projects.length
  if (i === -1 || n < 2) return {}
  return { previous: projects[(i - 1 + n) % n], next: projects[(i + 1) % n] }
}
