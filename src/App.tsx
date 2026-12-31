import { useEffect, useRef } from 'react'
import { getProject } from './content/projects'
import { usePathname } from './lib/router'
import { CaseStudy } from './pages/CaseStudy'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { ProjectsIndex } from './pages/ProjectsIndex'

function route(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return <Home />
  if (path === '/projects') return <ProjectsIndex />

  const match = path.match(/^\/projects\/([^/]+)$/)
  const project = match && getProject(match[1])
  if (project) return <CaseStudy key={project.slug} project={project} />

  return <NotFound />
}

function App() {
  const pathname = usePathname()
  const firstRender = useRef(true)

  // move focus to the new page's <main> after in-app navigation
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])

  return route(pathname)
}

export default App
