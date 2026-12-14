import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useGetCrewQuery, useRunMidnightMutation, useStartCrewRunMutation } from "../api";
import { Stat } from "../components/Viz";
import { formatCount, formatDate } from "../lib";

function statusTone(status) {
  if (status === "closed") return "good";
  if (status === "shared" || status === "awaiting_approval") return "risk";
  return "watch";
}

export default function CrewPage() {
  const navigate = useNavigate();
  const { data, isFetching, isError } = useGetCrewQuery();
  const [startRun, { isLoading: starting }] = useStartCrewRunMutation();
  const [runMidnight, { isLoading: comparing }] = useRunMidnightMutation();
  const [url, setUrl] = useState("https://silkroute.shop");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const counts = data?.counts || {};
  const runs = data?.runs || [];

  async function handleStart(event) {
    event.preventDefault();
    setNotice("");
    setError("");
    try {
      const run = await startRun({ url }).unwrap();
      setNotice(`${run.caseId} scraped, reported, reviewed and ready to share with the client.`);
      navigate(`/crew/${run.id}`);
    } catch (err) {
      setError(err?.data?.detail || "Could not start the crew run.");
    }
  }

  async function handleMidnight() {
    setNotice("");
    setError("");
    try {
      const result = await runMidnight().unwrap();
      setNotice(
        `Midnight comparison finished for ${result.midnight?.casesCompared || 0} OPS-reviewed reports and created ${result.midnight?.insightsCreated || 0} insights.`,
      );
    } catch {
      setError("Could not run the midnight comparison.");
    }
  }

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">Agentic crew</p>
          <h1>Scrape, review, share, compare, approve</h1>
          <p>
            Agentic AI scrapes the merchant website. A person reviews the report and shares it with the client.
            End of day compares scraped fields with the final. AI analysis and suggestions wait for approval.
            Approved work is coded, pushed to GitHub, and deployed to production only after approval.
          </p>
        </div>
        <div className="page-head-actions">
          <button type="button" className="primary" onClick={() => void handleMidnight()} disabled={comparing}>
            {comparing ? "Comparing…" : "Run midnight comparison"}
          </button>
          <small>Runs on demand. No cron is scheduled for this comparison.</small>
        </div>
      </header>
      {notice ? <p className="notice">{notice}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}
      {isError ? <p className="form-error">Could not load the crew board. Sign in again if the session expired.</p> : null}

      <section className="hero crew-hero">
        <div className="hero-copy">
          <h2>Scraper v{data?.scraper?.version || 1} is live</h2>
          <p>{data?.scraper?.notes || "Baseline extraction rules are waiting for the next human-approved deploy."}</p>
        </div>
        <div className="hero-side">
          <Stat label="Waiting for OPS" value={formatCount(counts.pendingOps ?? 0)} tone="risk" />
          <Stat label="Waiting for midnight" value={formatCount(counts.waitingMidnight ?? 0)} tone="watch" />
          <Stat label="Approvals open" value={formatCount((counts.waitingApproval || 0) + (counts.pendingFeatures || 0))} />
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Closed loop</h2>
            <p>Every step that changes the scraper or starts feature work needs a person.</p>
          </div>
          <Link to="/approvals">Open approvals</Link>
        </div>
        <ol className="crew-loop">
          {(data?.loop || []).map((step, index) => (
            <li key={step.id}>
              <span>{index + 1}</span>
              <strong>{step.label}</strong>
              <p>{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="split">
        <article className="panel">
          <div className="panel-head">
            <div>
              <h2>Start a crew run</h2>
              <p>The crew scrapes the website, writes the report, and shares the reviewed case with the client.</p>
            </div>
          </div>
          <form className="crew-form" onSubmit={handleStart}>
            <label>
              Merchant URL
              <input value={url} onChange={(event) => setUrl(event.target.value)} required />
            </label>
            <button type="submit" className="primary" disabled={starting}>
              {starting ? "Running crew…" : "Scrape, report and share"}
            </button>
          </form>
        </article>
        <article className="panel">
          <div className="panel-head">
            <div>
              <h2>Last midnight job</h2>
              <p>Comparison stays idle until OPS has saved a final report.</p>
            </div>
          </div>
          {data?.lastMidnight ? (
            <dl className="crew-meta">
              <div>
                <dt>Compared</dt>
                <dd>{formatCount(data.lastMidnight.casesCompared)}</dd>
              </div>
              <div>
                <dt>Insights</dt>
                <dd>{formatCount(data.lastMidnight.insightsCreated)}</dd>
              </div>
              <div>
                <dt>Finished</dt>
                <dd>{formatDate(data.lastMidnight.finishedAt)}</dd>
              </div>
            </dl>
          ) : (
            <p className="empty-state">{isFetching ? "Loading midnight status…" : "No midnight comparison has run yet."}</p>
          )}
        </article>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Crew runs</h2>
            <p>Open a run to see scrape evidence, the shared report, OPS edits and the midnight comparison.</p>
          </div>
          <Link to="/ops">Open OPS queue</Link>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Case</th>
                <th>Status</th>
                <th>Scraper</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr key={run.id} className="is-link" onClick={() => navigate(`/crew/${run.id}`)}>
                  <td>
                    <Link className="case-id" to={`/crew/${run.id}`} onClick={(event) => event.stopPropagation()}>
                      {run.caseId}
                    </Link>
                    <small>{run.webUrl}</small>
                  </td>
                  <td>
                    <span className={`pill ${statusTone(run.status)}`}>{run.statusLabel}</span>
                  </td>
                  <td>v{run.scraperVersion}</td>
                  <td>{formatDate(run.createdAt)}</td>
                </tr>
              ))}
              {!runs.length ? (
                <tr>
                  <td colSpan={4} className="empty-state">{isFetching ? "Loading crew runs…" : "No crew runs yet."}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
