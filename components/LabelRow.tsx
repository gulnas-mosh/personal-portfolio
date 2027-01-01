/** Mono label row at the top of a section: left label, right tag, hairline under. */
export function LabelRow({ left, right, as: Tag = "div" }: { left: string; right?: string; as?: "div" | "h2" }) {
  return (
    <Tag className="mb-label-row-after flex items-baseline justify-between border-b border-line pb-label-row-gap font-mono text-label font-normal lowercase text-muted">
      <span>{left}</span>
      {right ? <span>{right}</span> : null}
    </Tag>
  );
}
