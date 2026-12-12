import { windowLabel } from "../lib";

export default function WindowNote({ days = 15 }) {
  return (
    <p className="window-note">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </svg>
      {windowLabel(days)}
    </p>
  );
}
