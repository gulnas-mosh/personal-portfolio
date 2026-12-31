import { CraneSlot } from '../components/CraneSlot'
import { Nav } from '../components/Nav'
import './Home.css'

export function Home() {
  return (
    <div className="home">
      <Nav />
      <main id="main" tabIndex={-1} className="home__main">
        <div className="home__lockup">
          <CraneSlot />
          <h1 className="home__name">
            <span className="home__first">Gulnas</span>
            <span className="home__last">Moshkovich</span>
          </h1>
        </div>
      </main>
    </div>
  )
}
