/**
 * Light-mode switch. Placeholder: light mode is deferred, so it does nothing yet.
 * Icon from the design canvas (15px, 1.6 stroke).
 */
export function SunButton() {
  return (
    <button
      type="button"
      aria-label="Switch to light mode"
      className="-m-2 flex cursor-pointer items-center p-2 text-faint transition-colors duration-200 ease-ui hover:text-bright motion-reduce:transition-none"
    >
      <svg
        aria-hidden="true"
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
