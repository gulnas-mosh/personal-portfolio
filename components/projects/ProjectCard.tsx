import Image from "next/image";
import Link from "next/link";
import type { ProjectCard as Card } from "@/content/projects";

/**
 * One card on the projects index (it fills the strip's height; the cover takes what the caption
 * leaves): a cover on coarse pixel-dither grain with the project's
 * screens overlapping and bleeding off the edges, then the serif title (or the project's wordmark), season and a
 * one-line summary. A project without screens gets the placeholder cover (its name on the
 * grain) and is not a link until it exists.
 */
export function ProjectCard({ card, mirror = false }: { card: Card; mirror?: boolean }) {
  const [a, b] = card.screens;

  const cover = (
    <div className="relative max-h-cover-max-h min-h-0 flex-1 overflow-hidden bg-page">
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
      {/* fixed height, one title line: the wordmark, a title, or no visible title (a card without
          screens shows its name on the cover) all leave every cover in the row the same height */}
      <div className="mt-5 flex h-(--text-card-title) shrink-0 items-baseline justify-between gap-6">
        <h2 className={a ? "font-serif text-card-title font-normal text-ink" : "sr-only"}>
          {card.logo ? (
            <>
              <span className="sr-only">{card.title}</span>
              {/* the exported wordmark, unedited, painted pure white through a mask */}
              <span
                aria-hidden="true"
                className="block h-card-logo bg-bright mask-contain mask-left mask-no-repeat"
                style={{
                  aspectRatio: `${card.logo.width} / ${card.logo.height}`,
                  maskImage: `url(${card.logo.src})`,
                }}
              />
            </>
          ) : (
            card.title
          )}
        </h2>
        {card.season ? <p className="shrink-0 font-body text-label text-muted">{card.season}</p> : null}
      </div>
      <p className="mt-2.5 line-clamp-2 min-h-[2lh] max-w-[60ch] shrink-0 text-copy text-muted">{card.summary}</p>
    </>
  );

  return card.href ? (
    <Link href={card.href} className="group flex h-full flex-col">
      {cover}
      {caption}
    </Link>
  ) : (
    <div className="flex h-full flex-col">
      {cover}
      {caption}
    </div>
  );
}
