import { accuracyTone, formatCount, formatPct } from "../lib";

export function AccuracyRing({ value, caption, loading }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  const tone = accuracyTone(pct, loading ? 0 : 1);
  return (
    <div className={`ring tone-${tone}`} style={{ "--pct": pct }} role="img" aria-label={`${caption}: ${formatPct(pct)}`}>
      <div className="ring-core">
        <strong>{loading ? "…" : formatPct(pct)}</strong>
        <span>{caption}</span>
      </div>
    </div>
  );
}

export function IssueMix({ miss = 0, error = 0, formulaFail = 0, compact = false }) {
  const parts = [
    { key: "miss", label: "API miss", value: Number(miss) || 0 },
    { key: "error", label: "API mismatch", value: Number(error) || 0 },
    { key: "formula", label: "Formula fail", value: Number(formulaFail) || 0 },
  ];
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  return (
    <div className={`mix ${compact ? "compact" : ""}`}>
      <div className="mix-track" aria-hidden="true">
        {total ? (
          parts.map((part) =>
            part.value ? (
              <i key={part.key} className={part.key} style={{ width: `${(part.value / total) * 100}%` }} />
            ) : null,
          )
        ) : (
          <i className="clear" style={{ width: "100%" }} />
        )}
      </div>
      <ul className="mix-legend">
        {parts.map((part) => (
          <li key={part.key}>
            <i className={part.key} />
            <span>{part.label}</span>
            <strong>{formatCount(part.value)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RankBar({ value, compared, issues }) {
  const tone = accuracyTone(value, compared);
  const issueShare = compared ? Math.max(2, Math.min(100, ((Number(issues) || 0) / compared) * 100 * 8)) : 0;
  const healthy = compared ? Math.max(4, 100 - issueShare) : 8;
  return (
    <div className={`rank-bar tone-${tone}`} title={`${formatPct(value)} accurate`}>
      <b style={{ width: `${healthy}%` }} />
      {compared ? <em style={{ width: `${issueShare}%` }} /> : null}
    </div>
  );
}

/**
 * Daily accuracy bars. The scale starts just under the lowest day so small
 * movements are visible (a plain 0-100 scale makes every 98-99% day look
 * identical). The scale floor is printed under the chart.
 */
export function SparkChart({ series = [], metric = "accuracyPct" }) {
  const active = series.filter((day) => day.compared);
  const values = active.map((day) => Number(day[metric]) || 0);
  const min = values.length ? Math.min(...values) : 0;
  const span = 100 - min;
  const step = span <= 5 ? 1 : span <= 20 ? 5 : 10;
  const lo = Math.min(99, Math.max(0, Math.floor(min / step) * step - (span <= 5 ? 1 : 0)));
  const scale = (value) => Math.max(4, Math.min(100, ((value - lo) / (100 - lo)) * 100));

  const comparedTotal = active.reduce((sum, day) => sum + (Number(day.compared) || 0), 0);
  const accurateTotal = active.reduce((sum, day) => sum + (Number(day.accurate) || 0), 0);
  const average = comparedTotal
    ? (accurateTotal / comparedTotal) * 100
    : values.length
      ? values.reduce((sum, value) => sum + value, 0) / values.length
      : 0;
  const lowest = active.length > 1 ? active.reduce((a, b) => (Number(b[metric]) < Number(a[metric]) ? b : a)) : null;
  const decimals = lo >= 90 ? 1 : 0;

  return (
    <div className="spark-chart">
      <div className="spark-plot">
        {active.length ? (
          <div className="spark-avg" style={{ bottom: `${scale(average)}%` }}>
            <span>avg {formatPct(average)}</span>
          </div>
        ) : null}
        <div className="spark" style={{ "--n": series.length }}>
          {series.map((day) => {
            const has = Boolean(day.compared);
            const value = has ? Number(day[metric]) || 0 : 0;
            const height = has ? scale(value) : 4;
            const tone = has ? accuracyTone(day.accuracyPct, day.compared) : "empty";
            return (
              <div
                key={day.date}
                className={`spark-col tone-${tone} ${lowest && lowest.date === day.date ? "is-low" : ""}`}
                title={`${day.label}: ${has ? formatPct(day.accuracyPct) : "no cases"}`}
              >
                {has ? <span style={{ bottom: `calc(${height}% + 4px)` }}>{value.toFixed(decimals)}</span> : null}
                <i style={{ height: `${height}%` }} />
              </div>
            );
          })}
        </div>
      </div>
      <div className="spark-axis" style={{ "--n": series.length }}>
        {series.map((day) => (
          <small key={day.date}>
            {day.date?.slice(8) || day.label}
            <em>{day.weekday?.slice(0, 3)}</em>
          </small>
        ))}
      </div>
      {lo > 0 ? <p className="chart-note">Scale runs {lo}–100% so day-to-day movement stays visible.</p> : null}
    </div>
  );
}

export function Stat({ label, value, hint, tone }) {
  return (
    <article className={`stat ${tone || ""}`}>
      <p>{label}</p>
      <strong>{value}</strong>
      {hint ? <small>{hint}</small> : null}
    </article>
  );
}

export function AccuracyMark({ value, compared }) {
  const tone = accuracyTone(value, compared);
  return <span className={`pill ${tone}`}>{compared ? formatPct(value) : "—"}</span>;
}

export function ValuePair({ before, after, changed }) {
  const empty = (value) => value == null || value === "";
  return (
    <div className={`value-pair ${changed ? "changed" : ""}`}>
      <div>
        <span>First API</span>
        <b className={empty(before) ? "blank" : ""}>{empty(before) ? "Empty" : String(before)}</b>
      </div>
      <i aria-hidden="true">→</i>
      <div>
        <span>Final</span>
        <b>{empty(after) ? "Empty" : String(after)}</b>
      </div>
    </div>
  );
}
