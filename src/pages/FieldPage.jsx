import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { downloadExport, useGetFieldQuery, useGetFieldRowsQuery } from "../api";
import DailySummary, { DailyTotals } from "../components/DailySummary";
import { AccuracyRing, IssueMix, SparkChart, Stat, ValuePair } from "../components/Viz";
import { compactParams, formatCount, formatDate, formatPct, kindLabel, outcomeLabel, withClient } from "../lib";

export default function FieldPage() {
  const { reportKey } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const token = useSelector((state) => state.auth.token);
  const clientId = searchParams.get("clientId") || "";
  const outcome = searchParams.get("outcome") || "";
  const changed = searchParams.get("changed") || "";
  const q = searchParams.get("q") || "";
  const page = Number(searchParams.get("page") || 1);
  const [exportError, setExportError] = useState("");

  const params = useMemo(
    () => compactParams({ clientId, outcome, changed, q, page, limit: 12 }),
    [clientId, outcome, changed, q, page],
  );

  const windowParams = useMemo(() => compactParams({ clientId }), [clientId]);
  const { data, isFetching } = useGetFieldQuery({ reportKey, ...windowParams });
  const { data: rowsData, isFetching: rowsLoading } = useGetFieldRowsQuery({ reportKey, ...params });

  const field = data?.field;
  const summary = data?.summary;
  const daily = data?.daily;
  const rows = rowsData?.rows || [];
  const total = rowsData?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / 12));

  function patch(next, resetPage = true) {
    const merged = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (value == null || value === "") merged.delete(key);
      else merged.set(key, String(value));
    });
    if (resetPage) merged.set("page", "1");
    setSearchParams(merged, { replace: true });
  }

  async function handleExport() {
    setExportError("");
    try {
      await downloadExport(token, compactParams({ clientId, reportKey, outcome, changed, q }));
    } catch {
      setExportError("Could not download the field report.");
    }
  }

  return (
    <div className="analysis">
      <Link className="back" to={withClient("/fields", clientId)}>
        ← Back to field analysis
      </Link>
      <header className="page-head">
        <div>
          <p className="eyebrow">{field?.categoryLabel || "Designed field"}</p>
          <h1>{field?.label || reportKey}</h1>
          <p>
            {reportKey} · {kindLabel(field?.kind)} · first API versus final delivered value
          </p>
        </div>
        <button type="button" className="primary" onClick={() => void handleExport()}>
          Download issues
        </button>
      </header>
      {exportError ? <p className="form-error">{exportError}</p> : null}

      <section className="hero">
        <AccuracyRing value={summary?.accuracyPct} caption="Field accuracy" loading={isFetching && !summary} />
        <div className="hero-copy">
          <h2>{formatCount(summary?.issues ?? 0)} rows need review</h2>
          <p>{data?.insight || "Scoring this designed field against the final report."}</p>
          <IssueMix miss={summary?.miss} error={summary?.error} formulaFail={summary?.formulaFail} />
        </div>
        <div className="hero-side">
          <Stat label="Issues" value={formatCount(summary?.issues ?? 0)} tone="risk" />
          <Stat label="API miss" value={formatCount(summary?.miss ?? 0)} hint="Empty first snapshot" />
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Daily summary</h2>
            <p>
              Accuracy {formatPct(daily?.accuracyPct ?? 0)} · cases {formatCount(daily?.cases ?? 0)} · edited {formatCount(daily?.fieldsEdited ?? 0)} · no edit needed {formatCount(daily?.fieldsNotNeeded ?? 0)}
            </p>
          </div>
        </div>
        <DailyTotals totals={daily} loading={isFetching && !daily} />
        <SparkChart series={daily?.series || []} />
        <DailySummary series={daily?.series || []} totals={daily} clientId={clientId} loading={isFetching} fieldView />
      </section>

      <section className="panel">
        <div className="filters">
          <label>
            Outcome
            <select value={outcome} onChange={(event) => patch({ outcome: event.target.value })}>
              <option value="">All</option>
              <option value="match">Match</option>
              <option value="error">API mismatch</option>
              <option value="miss">API miss</option>
              <option value="formula_ok">Formula OK</option>
              <option value="formula_fail">Formula fail</option>
            </select>
          </label>
          <label>
            Changed
            <select value={changed} onChange={(event) => patch({ changed: event.target.value })}>
              <option value="">All</option>
              <option value="YES">Yes</option>
              <option value="NO">No</option>
            </select>
          </label>
          <label>
            Case / URL
            <input value={q} onChange={(event) => patch({ q: event.target.value })} placeholder="Case id or website" />
          </label>
        </div>
        <div className="issue-stack">
          {rows.map((row) => (
            <article key={`${row.riskId}-${row.reportKey}`} className="issue-card">
              <header>
                <div>
                  <span className={`pill ${row.accurate ? "good" : "risk"}`}>{outcomeLabel(row.outcome)}</span>
                  <p>{row.hint}</p>
                </div>
                <div>
                  <Link className="case-id" to={`/cases/${row.riskId}`}>{row.caseId}</Link>
                  <small>{row.webUrl}</small>
                  <small>{formatDate(row.caseCreatedAt)}</small>
                </div>
              </header>
              <ValuePair before={row.rawValue} after={row.finalValue} changed={row.changed === "YES"} />
            </article>
          ))}
          {!rows.length ? (
            <p className="empty-state">{rowsLoading ? "Loading comparisons…" : "No rows for this designed field."}</p>
          ) : null}
        </div>
        <div className="pager">
          <span>
            {formatCount(total)} rows · page {page} of {totalPages}
          </span>
          <div>
            <button type="button" disabled={page <= 1} onClick={() => patch({ page: page - 1 }, false)}>
              Prev
            </button>
            <button type="button" disabled={page >= totalPages} onClick={() => patch({ page: page + 1 }, false)}>
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
