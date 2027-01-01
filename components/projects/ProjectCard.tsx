import Image from "next/image";
import Link from "next/link";
import type { ProjectCard as Card } from "@/content/projects";

/**
 * One card on the projects index: a cover on coarse pixel-dither grain with the project's
 * screens overlapping and bleeding off the edges, then the serif title, mono season and a
 * one-line summary. A project without screens gets the placeholder cover (its name on the
 * grain) and is not a link until it exists.
 */
export function ProjectCard({ card, mirror = false }: { card: Card; mirror?: boolean }) {
  const [a, b] = card.screens;

  const cover = (
    <div className="relative aspect-cover overflow-hidden bg-page">
      <Image
        src="/grain/cover.png"
        alt=""
        fill
        unoptimized // keep the square grains sharp: no resampling
        className={`pointer-events-none object-cover ${mirror ? "-scale-x-100" : ""}`}
      />
      {a ? (
        <Image
          src={a.src}
          alt={a.alt}
          width={a.width}
          height={a.height}
          sizes="(min-width: 640px) 50vw, 75vw"
          className="absolute top-(--shot-a-top) right-(--shot-a-right) block h-auto w-(--shot-a-width) shadow-shot transition-transform duration-500 ease-ui group-hover:-translate-y-shot-lift motion-reduce:transition-none"
        />
      ) : null}
      {b ? (
        <Image
          src={b.src}
          alt={b.alt}
          width={b.width}
          height={b.height}
          sizes="(min-width: 640px) 50vw, 75vw"
          className="absolute right-(--shot-b-right) bottom-(--shot-b-bottom) z-10 block h-auto w-(--shot-b-width) shadow-shot transition-transform duration-500 ease-ui group-hover:-translate-y-shot-lift motion-reduce:transition-none"
        />
      ) : null}
      {!a ? (
        <p
          aria-hidden="true"
          className="absolute bottom-cover-title-y left-cover-title-x font-serif text-cover-title italic text-paper"
        >
          {card.title}
        </p>
      ) : null}
    </div>
  );

  const caption = (
    <>
      <div className="mt-5 flex items-baseline justify-between gap-6">
        <h2 className="font-serif text-card-title font-normal text-ink">{card.title}</h2>
        <p className="shrink-0 font-mono text-label text-muted">{card.season}</p>
      </div>
      <p className="mt-2.5 max-w-[60ch] text-copy text-muted">{card.summary}</p>
    </>
  );

  return card.href ? (
    <Link href={card.href} className="group block">
      {cover}
      {caption}
    </Link>
  ) : (
    <div>
      {cover}
      {caption}
    </div>
  );
}
