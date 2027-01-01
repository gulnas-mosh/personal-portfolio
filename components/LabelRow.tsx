/** Mono label row at the top of a section: left label, right tag, hairline under. */
export function LabelRow({
  left,
  right,
  tight = false,
}: {
  left: string;
  right?: string;
  tight?: boolean; // smaller gap under the hairline (projects index)
}) {
  return (
    <div
      className={`flex items-baseline justify-between border-b border-line pb-label-row-gap font-mono text-label lowercase text-muted ${
        tight ? "mb-index-label-after" : "mb-label-row-after"
      }`}
    >
      <span>{left}</span>
      {right ? <span>{right}</span> : null}
    </div>
  );
}
