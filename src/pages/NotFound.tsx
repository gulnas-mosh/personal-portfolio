import { Link } from '../components/Link'
import { Nav } from '../components/Nav'

export function NotFound() {
  return (
    <>
      <title>Not found · Gulnas Moshkovich</title>
      <Nav />
      <main id="main" tabIndex={-1} className="mx-auto max-w-(--content-width) px-5 py-16">
        <h1 className="font-(family-name:--font-heading) text-(length:--font-size-title)">
          This page isn’t here yet.
        </h1>
        <p className="mt-4 text-muted">
          <Link href="/" className="underline">Back home</Link>
        </p>
      </main>
    </>
  )
}
