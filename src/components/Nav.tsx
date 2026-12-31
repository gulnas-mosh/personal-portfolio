import { usePathname } from '../lib/router'
import { Link } from './Link'
import './Nav.css'

const links = [
  { label: 'home', href: '/' },
  { label: 'about', href: '/about' },
  { label: 'projects', href: '/projects' },
  { label: 'contact', href: '/contact' },
]

function isCurrent(href: string, pathname: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

export function Nav() {
  const pathname = usePathname()

  return (
    <header className="nav">
      <nav aria-label="Primary">
        <ul className="nav__links">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                className="nav__link"
                href={link.href}
                aria-current={isCurrent(link.href, pathname) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
