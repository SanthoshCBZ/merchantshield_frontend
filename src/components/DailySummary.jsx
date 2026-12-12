import { Link } from "react-router-dom";
import { AccuracyMark } from "./Viz";
import { formatCount, formatPct } from "../lib";

function dayHref(date, clientId) {
  const params = new URLSearchParams();
  if (clientId) params.set("clientId", clientId);
  params.set("dateFrom", date);
  params.set("dateTo", date);
  return `/cases?${params}`;
}

export default function DailySummary({ series = [], totals = {}, clientId = "", loading = false, fieldView = false }) {
  const maxEdit = Math.max(1, ...series.map((day) => Number(day.editPct) || 0));
  const peakIssues = Math.max(0, ...series.map((day) => Number(day.issues) || 0));

  return (
    <div className="table-wrap daily-wrap">
      <table className="daily-table">
        <thead>
          <tr className="group">
            <th className="sticky" aria-hidden="true" />
            <th colSpan={3} className="gs">Volume</th>
            <th colSpan={3} className="gs g-edit">Field edits</th>
            <th colSpan={5} className="gs g-quality">Quality</th>
          </tr>
          <tr>
            <th className="sticky">Day</th>
            <th className="num gs">Cases</th>
            <th className="num">Fields</th>
            <th className="num">Compared</th>
            <th className="num gs">Edited</th>
            <th className="num">No edit</th>
            <th className="num">Edit %</th>
            <th className="num gs">Issues</th>
            <th className="num">Miss</th>
            <th className="num">Mismatch</th>
            <th className="num">Formula</th>
            <th className="num">Accuracy</th>
          </tr>
        </thead>
        <tbody>
          {series.map((day) => {
            const quiet = !day.compared;
            const peak = peakIssues > 0 && day.issues === peakIssues;
            return (
              <tr key={day.date}>
                <td className="sticky">
                  {fieldView ? (
                    <strong>{day.label}</strong>
                  ) : (
                    <Link to={dayHref(day.date, clientId)} title={`Open ${formatCount(day.cases ?? 0)} cases from ${day.date}`}>
                      {day.label}
                    </Link>
                  )}
                  <span className="wk">{day.weekday}</span>
                </td>
                <td className="num gs">{formatCount(day.cases ?? 0)}</td>
                <td className="num" title={`${formatCount(day.designedFields ?? 0)} designed fields`}>
                  {formatCount(day.fields ?? day.designedFields ?? 0)}
                </td>
                <td className="num">{formatCount(day.compared ?? 0)}</td>
                <td className="num edit gs" title={`${formatCount(day.fieldsEditedKeys ?? 0)} distinct fields edited`}>
                  {formatCount(day.fieldsEdited ?? day.changedYes ?? 0)}
                </td>
                <td className="num keep">{formatCount(day.fieldsNotNeeded ?? 0)}</td>
                <td className="num">
                  {quiet ? "—" : formatPct(day.editPct ?? 0)}
                  <span className="meter">
                    <b style={{ width: `${quiet ? 0 : Math.min(100, ((Number(day.editPct) || 0) / maxEdit) * 100)}%` }} />
                  </span>
                </td>
                <td className={`num gs ${day.issues ? "risk" : ""} ${peak ? "peak" : ""}`}>{formatCount(day.issues ?? 0)}</td>
                <td className="num">{formatCount(day.miss ?? 0)}</td>
                <td className="num">{formatCount(day.error ?? 0)}</td>
                <td className="num">{formatCount(day.formulaFail ?? 0)}</td>
                <td className="num">
                  <AccuracyMark value={day.accuracyPct} compared={day.compared} />
                </td>
              </tr>
            );
          })}
          {!series.length ? (
            <tr>
              <td colSpan={12} className="empty-cell">
                {loading ? "Loading daily summary…" : "No daily rows in this window."}
              </td>
            </tr>
          ) : null}
        </tbody>
        {series.length ? (
          <tfoot>
            <tr>
              <td className="sticky">{series.length}-day total</td>
              <td className="num gs">{formatCount(totals.cases ?? 0)}</td>
              <td className="num">{formatCount(totals.designedFields ?? 0)}</td>
              <td className="num">{formatCount(totals.compared ?? 0)}</td>
              <td className="num edit gs">{formatCount(totals.fieldsEdited ?? 0)}</td>
              <td className="num keep">{formatCount(totals.fieldsNotNeeded ?? 0)}</td>
              <td className="num">{totals.compared ? formatPct(totals.editPct ?? 0) : "—"}</td>
              <td className={`num gs ${totals.issues ? "risk" : ""}`}>{formatCount(totals.issues ?? 0)}</td>
              <td className="num">{formatCount(totals.miss ?? 0)}</td>
              <td className="num">{formatCount(totals.error ?? 0)}</td>
              <td className="num">{formatCount(totals.formulaFail ?? 0)}</td>
              <td className="num">
                <AccuracyMark value={totals.accuracyPct} compared={totals.compared} />
              </td>
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}

export function DailyTotals({ totals = {}, loading = false }) {
  const waiting = loading && !totals.compared;
  const cards = [
    ["Cases", totals.cases, "Cases in this window", ""],
    ["Designed fields", totals.designedFields, "Report keys in scope", ""],
    ["Compared fields", totals.compared, "First API vs final rows", ""],
    ["Fields edited", totals.fieldsEdited, `${formatPct(totals.editPct ?? 0)} of compared rows`, "info"],
    ["No edit needed", totals.fieldsNotNeeded, "First API held as delivered", "good"],
    ["Issues", totals.issues, "Rows that still need review", "risk"],
  ];
  return (
    <section className="stat-grid daily-kpis">
      {cards.map(([label, value, hint, tone]) => (
        <article key={label} className={`stat ${tone}`}>
          <p>{label}</p>
          <strong>{waiting ? "…" : formatCount(value ?? 0)}</strong>
          <small>{hint}</small>
        </article>
      ))}
    </section>
  );
}
