import type { CSSProperties } from 'react'
import { Gallery } from '../components/Gallery'
import { Link } from '../components/Link'
import { MediaFrame } from '../components/MediaFrame'
import { Nav } from '../components/Nav'
import { getNeighbours } from '../content/projects'
import type { Project } from '../content/types'
import './CaseStudy.css'

/** Figma "Projects — Case study template" (42:261 dark / 66:120 light). */
export function CaseStudy({ project }: { project: Project }) {
  const { previous, next } = getNeighbours(project.slug)
  const band = {
    '--project-color-light': project.color.light,
    '--project-color-dark': project.color.dark,
  } as CSSProperties

  return (
    <>
      <title>{`${project.title} · Gulnas Moshkovich`}</title>
      <div className="case__band" style={band}>
        <Nav />
      </div>

      <main id="main" tabIndex={-1} className="case">
        <header className="case__intro">
          <Link className="case__back" href="/projects">
            ← Projects
          </Link>
          <div className="case__heading">
            <h1 className="case__title">{project.title}</h1>
            <p className="case__summary">{project.summary}</p>
          </div>
          <p className="case__description">{project.description}</p>
          {project.link && (
            <a className="case__link" href={project.link.href} target="_blank" rel="noreferrer">
              {project.link.label} <span aria-hidden="true">↗</span>
            </a>
          )}
        </header>

        <div className="case__features">
          <MediaFrame
            kind="overview"
            media={project.overview}
            label="HERO"
            placeholder="[Product overview image]"
          />
          {project.features.map((feature) => (
            <section className="case__feature" key={feature.title}>
              <div className="case__feature-copy">
                <h2 className="case__feature-title">{feature.title}</h2>
                <p className="case__feature-body">{feature.body}</p>
              </div>
              <Gallery
                platform={feature.platform}
                slides={feature.slides}
                label={`${feature.platform} screens`}
              />
            </section>
          ))}
        </div>

        {previous && next && (
          <nav className="case__pager" aria-label="More projects">
            <Link className="case__pager-link" href={`/projects/${previous.slug}`}>
              <span className="case__pager-label">previous</span>
              <span className="case__pager-title">← {previous.title}</span>
            </Link>
            <Link className="case__pager-link case__pager-link--next" href={`/projects/${next.slug}`}>
              <span className="case__pager-label">next</span>
              <span className="case__pager-title">{next.title} →</span>
            </Link>
          </nav>
        )}
      </main>
    </>
  )
}
