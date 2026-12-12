import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useGetCasesQuery } from "../api";
import { AccuracyMark } from "../components/Viz";
import { compactParams, formatCount, formatDate, formatDay } from "../lib";

export default function CasesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const clientId = searchParams.get("clientId") || "";
  const q = searchParams.get("q") || "";
  const dateFrom = searchParams.get("dateFrom") || "";
  const dateTo = searchParams.get("dateTo") || "";
  const page = Number(searchParams.get("page") || 1);
  const pageSize = 20;
  const { data, isFetching, isError } = useGetCasesQuery(compactParams({ clientId, q, dateFrom, dateTo, page, limit: pageSize }));
  const rows = data?.rows || [];
  const total = data?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const oneDay = dateFrom && dateFrom === dateTo;

  function patch(next, resetPage = true) {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (!value) params.delete(key);
      else params.set(key, String(value));
    });
    if (resetPage) params.set("page", "1");
    setSearchParams(params, { replace: true });
  }

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">Case angle</p>
          <h1>All cases</h1>
          <p>
            {isFetching
              ? "Loading cases…"
              : oneDay
                ? `${formatCount(total)} cases on ${formatDay(dateFrom)}. Open one to inspect every designed field.`
                : `${formatCount(total)} processed cases. Open one to inspect every designed field.`}
          </p>
        </div>
      </header>
      {isError ? <p className="form-error">Could not load cases. Sign in again if the session expired.</p> : null}
      <div className="filters">
        <label>
          Case / URL / tag
          <input value={q} onChange={(event) => patch({ q: event.target.value })} placeholder="Search cases" />
        </label>
        {oneDay ? (
          <button type="button" className="link-btn ghost" onClick={() => patch({ dateFrom: "", dateTo: "" })}>
            Show last 15 days
          </button>
        ) : null}
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Case</th>
                <th>Client</th>
                <th>Created</th>
                <th className="num">Fields compared</th>
                <th className="num">Issues</th>
                <th className="num">Accuracy</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.riskId} className="is-link" onClick={() => navigate(`/cases/${row.riskId}`)}>
                  <td>
                    <Link className="case-id" to={`/cases/${row.riskId}`} onClick={(event) => event.stopPropagation()}>
                      {row.caseId}
                    </Link>
                    <small>{row.webUrl}</small>
                  </td>
                  <td>
                    {row.clientName}
                    <small>{row.tag}</small>
                  </td>
                  <td>{formatDate(row.createdAt)}</td>
                  <td className="num">{row.scored ? formatCount(row.compared) : "—"}</td>
                  <td className="num">
                    {row.scored ? <span className={`pill ${row.issues ? "risk" : "good"}`}>{formatCount(row.issues)}</span> : "—"}
                  </td>
                  <td className="num">
                    <AccuracyMark value={row.accuracyPct} compared={row.compared} />
                  </td>
                  <td>
                    <span className={`chip ${row.scored ? (row.issues ? "risk" : "good") : "watch"}`}>
                      {row.scored ? (row.issues ? "Needs review" : "Clean") : "Waiting"}
                    </span>
                  </td>
                </tr>
              ))}
              {!rows.length ? (
                <tr>
                  <td colSpan={7} className="empty-state">{isFetching ? "Loading cases…" : "No cases match this search."}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
      <div className="pager">
        <span>
          Showing {rows.length} of {formatCount(total)} cases
          {totalPages > 1 ? ` · page ${page} of ${totalPages}` : ""}
        </span>
        <div>
          <button type="button" disabled={page <= 1} onClick={() => patch({ page: page - 1 }, false)}>Prev</button>
          <button type="button" disabled={page >= totalPages} onClick={() => patch({ page: page + 1 }, false)}>Next</button>
        </div>
      </div>
    </div>
  );
}
