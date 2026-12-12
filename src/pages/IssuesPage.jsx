import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { downloadExport, useGetIssuesQuery } from "../api";
import { ValuePair } from "../components/Viz";
import { compactParams, formatCount, formatDate, outcomeLabel, withClient } from "../lib";

export default function IssuesPage() {
  const token = useSelector((state) => state.auth.token);
  const [searchParams, setSearchParams] = useSearchParams();
  const clientId = searchParams.get("clientId") || "";
  const outcome = searchParams.get("outcome") || "";
  const q = searchParams.get("q") || "";
  const page = Number(searchParams.get("page") || 1);
  const { data, isFetching } = useGetIssuesQuery(compactParams({ clientId, outcome, q, page, limit: 12, issuesOnly: "1" }));
  const rows = data?.rows || [];
  const total = data?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / 12));

  function patch(next, resetPage = true) {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (value == null || value === "") params.delete(key);
      else params.set(key, String(value));
    });
    if (resetPage) params.set("page", "1");
    setSearchParams(params, { replace: true });
  }

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">Issue angle</p>
          <h1>Accuracy issues</h1>
          <p>{isFetching ? "Loading issue rows…" : `${formatCount(total)} inaccurate designed-field rows, shown as first API versus final.`}</p>
        </div>
        <button type="button" className="primary" onClick={() => void downloadExport(token, compactParams({ clientId, outcome, q, issuesOnly: "1" }))}>
          Download issues
        </button>
      </header>
      <div className="filters">
        <label>
          Outcome
          <select value={outcome} onChange={(event) => patch({ outcome: event.target.value })}>
            <option value="">All issues</option>
            <option value="error">API mismatch</option>
            <option value="miss">API miss</option>
            <option value="formula_fail">Formula fail</option>
          </select>
        </label>
        <label>
          Case / URL / value
          <input value={q} onChange={(event) => patch({ q: event.target.value })} placeholder="Search issue rows" />
        </label>
      </div>
      <div className="issue-stack">
        {rows.map((row) => (
          <article key={`${row.riskId}-${row.reportKey}`} className="issue-card">
            <header>
              <div>
                <span className="pill risk">{outcomeLabel(row.outcome)}</span>
                <h3>
                  <Link to={withClient(`/field/${row.reportKey}`, clientId)}>{row.reportValue}</Link>
                </h3>
                <p>{row.categoryLabel || row.category} · {row.hint}</p>
              </div>
              <div>
                <Link className="case-id" to={`/cases/${row.riskId}`}>{row.caseId}</Link>
                <small>{row.webUrl}</small>
                <small>{formatDate(row.caseCreatedAt)}</small>
              </div>
            </header>
            <ValuePair before={row.rawValue} after={row.finalValue} changed />
          </article>
        ))}
        {!rows.length ? <p className="empty-state">{isFetching ? "Loading issues…" : "No issue rows for this filter."}</p> : null}
      </div>
      <div className="pager">
        <span>Page {page} of {totalPages}</span>
        <div>
          <button type="button" disabled={page <= 1} onClick={() => patch({ page: page - 1 }, false)}>Prev</button>
          <button type="button" disabled={page >= totalPages} onClick={() => patch({ page: page + 1 }, false)}>Next</button>
        </div>
      </div>
    </div>
  );
}
