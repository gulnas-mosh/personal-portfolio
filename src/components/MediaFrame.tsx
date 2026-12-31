import type { Media } from '../content/types'
import './MediaFrame.css'

type MediaFrameProps = {
  media?: Media
  /** Box proportions and placeholder type size, per the Figma frames. */
  kind: 'cover' | 'overview' | 'screen'
  /** Placeholder only: small mono label, e.g. "COVER 01". */
  label: string
  /** Placeholder only: e.g. "[Project cover image]". */
  placeholder: string
}

/** A media box: the image when there is one, otherwise the Figma placeholder. */
export function MediaFrame({ media, kind, label, placeholder }: MediaFrameProps) {
  return (
    <div className={`media-frame media-frame--${kind}`}>
      {media ? (
        <img className="media-frame__img" src={media.src} alt={media.alt} loading="lazy" />
      ) : (
        <div className="media-frame__placeholder" aria-hidden="true">
          <span className="media-frame__label">{label}</span>
          <span className="media-frame__title">{placeholder}</span>
        </div>
      )}
    </div>
  )
}
