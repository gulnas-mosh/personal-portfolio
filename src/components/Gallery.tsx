import type { Feature } from '../content/types'
import { MediaFrame } from './MediaFrame'
import './Gallery.css'

type GalleryProps = Pick<Feature, 'platform' | 'slides'> & {
  /** Accessible name for the scrolling region. */
  label: string
}

const placeholderTitle = { web: '[Web screenshot]', mobile: '[Mobile screenshot]' }

/** Horizontally scrolling walkthrough of screens (Figma "web/mobile horizontal gallery"). */
export function Gallery({ platform, slides, label }: GalleryProps) {
  return (
    // focusable so keyboard users can scroll it with the arrow keys
    <div className="gallery" role="region" aria-label={label} tabIndex={0}>
      <ol className="gallery__track">
        {slides.map((slide, i) => (
          <li className="gallery__slide" key={i}>
            <div className="gallery__meta">
              <span>{platform}</span>
              <span>
                {i + 1} / {slides.length}
              </span>
            </div>
            <MediaFrame
              kind="screen"
              media={slide.image}
              label={`${platform.toUpperCase()} ${String(i + 1).padStart(2, '0')}`}
              placeholder={placeholderTitle[platform]}
            />
            <p className="gallery__caption">
              <strong className="gallery__name">{slide.name}.</strong>
              <span className="gallery__note">{slide.note}</span>
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}
