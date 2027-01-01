/** Page footer: a label row under a hairline. */
export function Footer({ left, right }: { left: string; right?: string }) {
  return (
    <footer className="flex items-center justify-between border-t border-line px-pad pt-7 pb-9 font-body text-label lowercase text-muted">
      <span>{left}</span>
      {right ? <span>{right}</span> : null}
    </footer>
  );
}
