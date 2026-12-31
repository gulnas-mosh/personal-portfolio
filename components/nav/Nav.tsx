"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SunButton } from "./SunButton";

const links = [
  { label: "home", href: "/" },
  { label: "about", href: "/about" },
  { label: "projects", href: "/projects" },
  { label: "contact", href: "#" }, // not designed yet
];

type Tone = "dark" | "bright";

function isActive(href: string, pathname: string) {
  if (href === "#") return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Case-study pages open on a cover, where the active item is pure white. */
function toneFor(pathname: string): Tone {
  return /^\/projects\/[^/]+$/.test(pathname) ? "bright" : "dark";
}

/**
 * Floating, centered nav: home / about / projects / contact, then the sun button.
 * It sits over the page (never a blocked-off header); pages clear it with `pt-nav-clear`.
 */
export function Nav({ tone }: { tone?: Tone }) {
  const pathname = usePathname();
  const activeColor = (tone ?? toneFor(pathname)) === "bright" ? "text-bright" : "text-paper";

  return (
    <header className="absolute inset-x-0 top-0 z-50 flex justify-center px-pad pt-nav-top">
      <nav aria-label="Primary">
        <ul className="flex items-center gap-nav-gap font-body text-nav">
          {links.map((link) => {
            const active = isActive(link.href, pathname);
            return (
              <li key={link.label} className="flex">
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`-m-2 p-2 transition-colors duration-200 ease-ui hover:text-bright motion-reduce:transition-none ${
                    active ? activeColor : "text-faint"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
          <li className="flex">
            <SunButton />
          </li>
        </ul>
      </nav>
    </header>
  );
}
