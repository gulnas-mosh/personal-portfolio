import { Nav } from '../components/Nav'
import { ProjectCard } from '../components/ProjectCard'
import { projects } from '../content/projects'
import './ProjectsIndex.css'

/** Figma "Projects — Index template" (42:256 dark / 66:2 light). */
export function ProjectsIndex() {
  return (
    <>
      <title>Projects · Gulnas Moshkovich</title>
      <Nav />
      <main id="main" tabIndex={-1} className="projects-index">
        <h1 className="sr-only">Projects</h1>
        <ul className="projects-index__list">
          {projects.map((project, i) => (
            <li className="projects-index__item" key={project.slug}>
              <ProjectCard project={project} position={i + 1} />
            </li>
          ))}
        </ul>
      </main>
    </>
  )
}
