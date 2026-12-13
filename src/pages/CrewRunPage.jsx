import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useGetCrewRunQuery, useReviewCrewRunMutation } from "../api";
import { Stat, ValuePair } from "../components/Viz";
import { formatCount, formatDate } from "../lib";

const REVIEW_FIELDS = [
  "legalNameScrapped",
  "cityScrapped",
  "currenciesFoundOnWebsite",
  "privacyPolicyPageUrl",
  "contactDetailsPhone",
];

export default function CrewRunPage() {
  const { runId } = useParams();
  const { data, isFetching } = useGetCrewRunQuery(runId);
  const [review, { isLoading }] = useReviewCrewRunMutation();
  const [note, setNote] = useState("OPS restored website values from the evidence pack.");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const first = data?.firstReport || {};
  const ops = data?.opsReport || {};
  const comparison = data?.comparison;

  async function handleReview(event) {
    event.preventDefault();
    setNotice("");
    setError("");
    try {
      await review({ runId, note }).unwrap();
      setNotice("OPS review saved. This report is waiting for the midnight comparison.");
    } catch (err) {
      setError(err?.data?.detail || "Could not save the OPS review.");
    }
  }

  return (
    <div className="analysis">
      <Link className="back" to="/crew">← Crew board</Link>
      <header className="page-head">
        <div>
          <p className="eyebrow">{data?.statusLabel || "Crew run"}</p>
          <h1>{data?.caseId || (isFetching ? "Loading run…" : "Crew run")}</h1>
          <p>
            {data?.webUrl} · scraper v{data?.scraperVersion || "—"} · shared {formatDate(data?.sharedAt)}
          </p>
        </div>
        {data?.status === "shared" ? <Link className="primary link-btn" to="/ops">Open OPS queue</Link> : null}
      </header>
      {notice ? <p className="notice">{notice}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}

      <section className="hero">
        <div className="hero-copy">
          <h2>{data?.sharePacket?.subject || "Report packet"}</h2>
          <p>{data?.sharePacket?.summary || "The crew shares the first report with OPS after scrape and AI reporting."}</p>
        </div>
        <div className="hero-side">
          <Stat label="Status" value={data?.statusLabel || "—"} />
          <Stat
            label="Midnight issues"
            value={comparison ? formatCount(comparison.issues) : "—"}
            tone={comparison?.issues ? "risk" : "good"}
          />
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Crew timeline</h2>
        </div>
        <ol className="crew-timeline">
          {(data?.events || []).map((event) => (
            <li key={`${event.createdAt}-${event.stage}`}>
              <strong>{event.stage}</strong>
              <span>{event.actor}</span>
              <p>{event.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      {data?.status === "shared" ? (
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>OPS review</h2>
              <p>Save the final designed fields. Midnight will compare this final with the first AI report.</p>
            </div>
          </div>
          <form className="crew-form" onSubmit={handleReview}>
            <div className="issue-stack">
              {REVIEW_FIELDS.map((key) => (
                <article key={key} className="issue-card">
                  <header>
                    <h3>{key}</h3>
                  </header>
                  <ValuePair before={first[key] || "No Data"} after="OPS will restore from website evidence" changed />
                </article>
              ))}
            </div>
            <label>
              OPS note
              <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={3} />
            </label>
            <button type="submit" className="primary" disabled={isLoading}>
              {isLoading ? "Saving review…" : "Save OPS final report"}
            </button>
          </form>
        </section>
      ) : null}

      <section className="panel">
        <div className="panel-head">
          <h2>First report vs OPS final</h2>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Field</th>
                <th>First AI report</th>
                <th>OPS final</th>
              </tr>
            </thead>
            <tbody>
              {REVIEW_FIELDS.map((key) => (
                <tr key={key}>
                  <td>{key}</td>
                  <td>{first[key] || "No Data"}</td>
                  <td>{ops[key] || "Waiting for OPS"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {comparison ? (
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Midnight comparison</h2>
              <p>
                {formatCount(comparison.accurate)} fields held. {formatCount(comparison.issues)} fields changed after OPS review.
              </p>
            </div>
          </div>
          <div className="issue-stack">
            {(comparison.rows || []).slice(0, 8).map((row) => (
              <article key={row.reportKey} className="issue-card">
                <header>
                  <h3>{row.reportValue}</h3>
                  <p>{row.hint}</p>
                </header>
                <ValuePair before={row.rawValue} after={row.finalValue} changed={row.changed === "YES"} />
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
