export default function Brand({ subtitle = "WRM accuracy", light = false }) {
  return (
    <div className={`brand-block ${light ? "is-light" : ""}`}>
      <span className="mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="22" height="22" fill="none">
          <path
            d="M20 5.5 31.5 10v9.2c0 7.1-4.6 12.4-11.5 15.3C13.1 31.6 8.5 26.3 8.5 19.2V10L20 5.5Z"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M20 13.2v8.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M15.8 17.4h8.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M27.4 8.2 28.6 11l2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2 1.2-2.8Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <div>
        <strong>Acuris AI</strong>
        <small>{subtitle}</small>
      </div>
    </div>
  );
}
