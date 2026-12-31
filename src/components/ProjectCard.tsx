import type { Project } from '../content/types'
import { Link } from './Link'
import { MediaFrame } from './MediaFrame'
import './ProjectCard.css'

type ProjectCardProps = {
  project: Project
  /** 1-based position, for the placeholder label */
  position: number
}

/** Figma "Featured project 0n": cover with title, season and summary. */
export function ProjectCard({ project, position }: ProjectCardProps) {
  return (
    <Link className="project-card" href={`/projects/${project.slug}`}>
      <MediaFrame
        kind="cover"
        media={project.cover}
        label={`COVER ${String(position).padStart(2, '0')}`}
        placeholder="[Project cover image]"
      />
      <div className="project-card__caption">
        <div className="project-card__heading">
          <h2 className="project-card__title">{project.title}</h2>
          <span className="project-card__season">{project.season}</span>
        </div>
        <p className="project-card__summary">{project.summary}</p>
      </div>
    </Link>
  )
}
