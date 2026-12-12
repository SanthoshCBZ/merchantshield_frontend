import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useGetFieldsQuery } from "../api";
import { AccuracyMark, RankBar } from "../components/Viz";
import { compactParams, formatCount, formatPct, kindLabel, withClient } from "../lib";

const KINDS = [
  ["", "All kinds"],
  ["api", "API"],
  ["derived", "Auto-calc"],
  ["input", "Input"],
];

export default function FieldsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const clientId = searchParams.get("clientId") || "";
  const category = searchParams.get("category") || "";
  const fieldKind = searchParams.get("fieldKind") || "";
  const find = searchParams.get("find") || "";
  const issuesOnly = searchParams.get("issuesOnly") || "";
  const { data, isFetching } = useGetFieldsQuery(compactParams({ clientId, category, fieldKind, find, issuesOnly }));
  const fields = data?.fields || [];
  const categoryLabel = category ? fields[0]?.categoryLabel : "";

  function patch(next) {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (!value) params.delete(key);
      else params.set(key, value);
    });
    setSearchParams(params, { replace: true });
  }

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">Field angle</p>
          <h1>{categoryLabel ? `${categoryLabel} fields` : "Designed fields"}</h1>
          <p>
            {isFetching
              ? "Updating field scores…"
              : `${formatCount(fields.length)} fields ranked by remaining accuracy risk, with how often each one was edited.`}
          </p>
        </div>
        {category ? (
          <button type="button" className="link-btn ghost" onClick={() => patch({ category: "" })}>
            Clear category
          </button>
        ) : null}
      </header>
      <div className="filters stacked">
        <div className="filter-row">
          <label>
            Find field
            <input value={find} onChange={(event) => patch({ find: event.target.value })} placeholder="Legal name, MCC…" />
          </label>
        </div>
        <div className="chips">
          {KINDS.map(([value, label]) => (
            <button
              key={label}
              type="button"
              className={fieldKind === value || (!value && fieldKind === "scored") ? "active" : ""}
              onClick={() => patch({ fieldKind: value })}
            >
              {label}
            </button>
          ))}
          <button type="button" className={issuesOnly === "1" ? "active" : ""} onClick={() => patch({ issuesOnly: issuesOnly === "1" ? "" : "1" })}>
            Issues only
          </button>
        </div>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Field</th>
                <th>Type</th>
                <th className="num">Compared</th>
                <th className="num">Edited</th>
                <th className="num">No edit</th>
                <th className="num">Issues</th>
                <th>Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {fields.map((field) => {
                const edited = field.changedYes ?? 0;
                return (
                  <tr key={field.reportKey} className="is-link" onClick={() => navigate(withClient(`/field/${field.reportKey}`, clientId))}>
                    <td>
                      <Link to={withClient(`/field/${field.reportKey}`, clientId)} onClick={(event) => event.stopPropagation()}>
                        {field.reportValue}
                      </Link>
                      <small>{field.categoryLabel}</small>
                    </td>
                    <td>
                      <span className="pill">{kindLabel(field.fieldKind)}</span>
                    </td>
                    <td className="num">{formatCount(field.compared)}</td>
                    <td className="num">
                      <strong>{formatCount(edited)}</strong>
                      <small>{formatPct(field.changePct ?? 0)}</small>
                    </td>
                    <td className="num">{formatCount(Math.max(0, (field.compared ?? 0) - edited))}</td>
                    <td className="num">
                      <span className={`pill ${field.issues ? "risk" : "good"}`}>{formatCount(field.issues)}</span>
                    </td>
                    <td>
                      <div className="cell-bar">
                        <RankBar value={field.accuracyPct} compared={field.compared} issues={field.issues} />
                        <AccuracyMark value={field.accuracyPct} compared={field.compared} />
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!fields.length ? (
                <tr>
                  <td colSpan={7} className="empty-state">{isFetching ? "Loading fields…" : "No fields match these filters."}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
