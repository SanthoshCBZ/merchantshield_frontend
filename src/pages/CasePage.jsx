import { Link, useParams } from "react-router-dom";
import { useGetCaseQuery } from "../api";
import { AccuracyRing, Stat, ValuePair } from "../components/Viz";
import { formatCount, formatDate, kindLabel, outcomeLabel, withClient } from "../lib";

export default function CasePage() {
  const { riskId } = useParams();
  const { data, isFetching } = useGetCaseQuery(riskId);
  const item = data?.case;
  const comparisons = data?.comparisons || [];
  const issues = comparisons.filter((row) => !row.accurate);
  const healthy = comparisons.filter((row) => row.accurate);
  const firstApi = item?.firstApi || {};
  const finalReport = item?.finalReport || {};
  const keys = [...new Set([...Object.keys(firstApi), ...Object.keys(finalReport)])];

  return (
    <div className="analysis">
      <Link className="back" to="/cases">← All cases</Link>
      <header className="page-head">
        <div>
          <p className="eyebrow">{item?.clientName || "Case"} · full field detail</p>
          <h1>{item?.caseId || (isFetching ? "Loading case…" : "Case")}</h1>
          <p>
            {item?.webUrl} · {item?.tag} · created {formatDate(item?.createdAt)} · completed {formatDate(item?.completedAt)} · {item?.status || "—"}
          </p>
        </div>
        {item?.clientId ? <Link className="primary link-btn" to={withClient("/issues", item.clientId)}>Open issues</Link> : null}
      </header>
      <section className="hero">
        <AccuracyRing value={data?.accuracyPct} caption="Case accuracy" loading={isFetching && !data} />
        <div className="hero-copy">
          <h2>
            {data?.issues === 0
              ? "No designed fields need review"
              : `${formatCount(data?.issues ?? 0)} designed ${data?.issues === 1 ? "field needs" : "fields need"} review`}
          </h2>
          <p>Issue rows are listed first, with the first API value beside the final delivered value.</p>
        </div>
        <div className="hero-side">
          <Stat label="Compared fields" value={formatCount(data?.compared ?? 0)} />
          <Stat label="Status" value={item?.scored ? "Scored" : "Waiting"} tone={item?.scored ? "good" : "watch"} />
        </div>
      </section>
      {!item?.scored ? (
        <p className="notice">This completed case is waiting for on-demand scoring. Use Score completed cases on Overview.</p>
      ) : null}

      <section className="panel">
        <div className="panel-head">
          <h2>Issue fields</h2>
          <span className="chip risk">{issues.length} issues</span>
        </div>
        <div className="issue-stack">
          {issues.map((row) => (
            <article key={row.reportKey} className="issue-card">
              <header>
                <div>
                  <span className="pill risk">{outcomeLabel(row.outcome)}</span>
                  <h3>
                    <Link to={withClient(`/field/${row.reportKey}`, item?.clientId)}>{row.reportValue}</Link>
                  </h3>
                  <p>{row.categoryLabel} · {kindLabel(row.fieldKind)} · {row.hint}</p>
                </div>
              </header>
              <ValuePair before={row.rawValue} after={row.finalValue} changed={row.changed === "YES"} />
            </article>
          ))}
          {!issues.length ? <p className="empty-state">{isFetching ? "Loading designed fields…" : "No inaccurate designed fields on this case."}</p> : null}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Accurate fields</h2>
          <span className="chip">{healthy.length} held</span>
        </div>
        <div className="table-wrap">
          <table className="case-table">
            <thead>
              <tr>
                <th>Field</th>
                <th>Category</th>
                <th>Outcome</th>
                <th>Final value</th>
              </tr>
            </thead>
            <tbody>
              {healthy.map((row) => (
                <tr key={row.reportKey}>
                  <td>
                    <Link to={withClient(`/field/${row.reportKey}`, item?.clientId)}>{row.reportValue}</Link>
                    <small>{kindLabel(row.fieldKind)}</small>
                  </td>
                  <td>{row.categoryLabel}</td>
                  <td><span className="pill good">{outcomeLabel(row.outcome)}</span></td>
                  <td>{row.finalValue || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2>Stored first API versus final report</h2>
        <p>Every stored designed-field value on this case, including keys that were not scored yet.</p>
        <div className="table-wrap">
          <table className="case-table payload-table">
            <thead>
              <tr>
                <th>Key</th>
                <th>First API</th>
                <th>Final report</th>
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <tr key={key}>
                  <td className="mono">{key}</td>
                  <td className={String(firstApi[key] ?? "") !== String(finalReport[key] ?? "") ? "diff" : ""}>
                    {firstApi[key] == null || firstApi[key] === "" ? "—" : String(firstApi[key])}
                  </td>
                  <td>{finalReport[key] == null || finalReport[key] === "" ? "—" : String(finalReport[key])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="payload-grid">
        <article className="panel">
          <h2>First API payload</h2>
          <pre>{JSON.stringify(firstApi, null, 2)}</pre>
        </article>
        <article className="panel">
          <h2>Final report payload</h2>
          <pre>{JSON.stringify(finalReport, null, 2)}</pre>
        </article>
      </section>
    </div>
  );
}
