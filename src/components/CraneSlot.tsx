import poseDark from '../assets/crane/landing-pose-dark.webp'
import poseLight from '../assets/crane/landing-pose-light.webp'
import './CraneSlot.css'

/**
 * Fixed-size slot for the hero crane. The finished crane animation drops in
 * here later in place of the static pose; the slot's size never changes, so
 * nothing around it moves.
 */
export function CraneSlot() {
  return (
    <div className="crane-slot">
      <img
        className="crane-slot__pose crane-slot__pose--light"
        src={poseLight}
        alt="Origami crane"
        width={525}
        height={498}
      />
      <img
        className="crane-slot__pose crane-slot__pose--dark"
        src={poseDark}
        alt="Origami crane"
        width={525}
        height={498}
      />
    </div>
  )
}
