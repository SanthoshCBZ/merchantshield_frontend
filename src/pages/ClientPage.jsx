import { Link, useParams } from "react-router-dom";
import { useGetClientQuery } from "../api";
import { accuracyTone, formatDate, kindLabel } from "../lib";

export default function ClientPage() {
  const { clientId } = useParams();
  const { data, isFetching } = useGetClientQuery(clientId);
  const client = data?.client;
  const overview = data?.overview;

  return (
    <div className="analysis">
      <Link className="back" to="/clients">← All clients</Link>
      <header className="page-head">
        <div>
          <p className="eyebrow">{client?.segment || "Client"} · full detail</p>
          <h1>{client?.name || (isFetching ? "Loading client…" : "Client")}</h1>
          <p>{client?.id}</p>
        </div>
        <Link className="primary link-btn" to={`/issues?clientId=${clientId}`}>Open issues</Link>
      </header>
      <section className="kpi-grid">
        {[
          ["Accuracy", `${overview?.accuracyPct ?? 0}%`],
          ["API accuracy", `${overview?.apiAccuracyPct ?? 0}%`],
          ["Cases", overview?.cases ?? 0],
          ["Issues", overview?.issues ?? 0],
          ["Miss", overview?.miss ?? 0],
          ["Mismatch", overview?.error ?? 0],
        ].map(([label, value]) => (
          <article key={label} className="kpi">
            <p>{label}</p>
            <strong>{value}</strong>
          </article>
        ))}
      </section>
      <section className="panel">
        <div className="panel-head">
          <h2>Fifteen-day trend</h2>
          <Link to={`/trends?clientId=${clientId}`}>Open trend angle</Link>
        </div>
        <p>
          Accuracy {data?.trends?.accuracyPct ?? 0}% · issues {data?.trends?.changePct ?? 0}% · compared {data?.trends?.compared ?? 0}
        </p>
        <div className="chart">
          {(data?.trends?.series || []).map((day) => (
            <div key={day.date} className="chart-col" title={`${day.label}: ${day.accuracyPct}%`}>
              <span className="chart-inacc">{day.compared ? `${Math.round(day.changePct)}%` : "—"}</span>
              <div className="chart-bar">
                {day.compared ? (
                  <>
                    <i className="bad" style={{ height: `${day.changePct}%` }} />
                    <i className="good" style={{ height: `${day.accuracyPct}%` }} />
                  </>
                ) : (
                  <i className="empty" />
                )}
              </div>
              <small>{day.label}</small>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Insights</h2>
        <div className="insight-grid">
          {(data?.insights || []).map((insight) => (
            <article key={insight.id} className={`insight ${insight.severity}`}>
              <span>{insight.severity}</span>
              <h3>{insight.title}</h3>
              <p>{insight.body}</p>
              <small>{insight.action}</small>
            </article>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Categories</h2>
        <div className="category-grid">
          {(data?.categories || []).map((item) => (
            <Link key={item.id} className={`category-card ${accuracyTone(item.accuracyPct, item.compared)}`} to={`/fields?clientId=${clientId}&category=${item.id}`}>
              <div className="category-top">
                <strong>{item.label}</strong>
                <span>{item.accuracyPct}%</span>
              </div>
              <p>{item.summary}</p>
              <small>{item.issues} issues · {item.miss} miss · {item.error} mismatch</small>
            </Link>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Issue fields</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Field</th>
                <th>Kind</th>
                <th>Accuracy</th>
                <th>Issues</th>
                <th>Miss</th>
                <th>Mismatch</th>
              </tr>
            </thead>
            <tbody>
              {(data?.fields || []).map((field) => (
                <tr key={field.reportKey}>
                  <td>
                    <Link to={`/field/${field.reportKey}?clientId=${clientId}`}>{field.reportValue}</Link>
                  </td>
                  <td>{kindLabel(field.fieldKind)}</td>
                  <td>{field.accuracyPct}%</td>
                  <td>{field.issues}</td>
                  <td>{field.miss}</td>
                  <td>{field.error}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <h2>Cases</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Case</th>
                <th>Created</th>
                <th>Accuracy</th>
                <th>Issues</th>
                <th>Scored</th>
              </tr>
            </thead>
            <tbody>
              {(data?.cases?.rows || []).map((row) => (
                <tr key={row.riskId}>
                  <td>
                    <Link to={`/cases/${row.riskId}`}>{row.caseId}</Link>
                    <small>{row.webUrl}</small>
                  </td>
                  <td>{formatDate(row.createdAt)}</td>
                  <td>{row.accuracyPct}%</td>
                  <td>{row.issues}</td>
                  <td>{row.scored ? "Yes" : "Waiting"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
