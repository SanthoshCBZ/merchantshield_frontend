import { useState } from "react";
import {
  useDecideFeatureMutation,
  useDecideImprovementMutation,
  useDeployCrewMutation,
  useDevelopFeatureMutation,
  useGetCrewQuery,
  useProposeFeatureMutation,
} from "../api";
import { formatDate } from "../lib";

export default function ApprovalsPage() {
  const { data, isFetching } = useGetCrewQuery();
  const [decideImprovement] = useDecideImprovementMutation();
  const [decideFeature] = useDecideFeatureMutation();
  const [developFeature, { isLoading: developing }] = useDevelopFeatureMutation();
  const [deployCrew, { isLoading: deploying }] = useDeployCrewMutation();
  const [proposeFeature, { isLoading: proposing }] = useProposeFeatureMutation();
  const [title, setTitle] = useState("Capture wallet keywords");
  const [body, setBody] = useState("Add a scraper feature that reads wallet keywords from the homepage.");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const improvements = data?.improvements || [];
  const features = data?.features || [];
  const readyToDeploy =
    improvements.some((item) => item.status === "approved") || features.some((item) => item.status === "developed");

  async function handleImprovement(id, decision) {
    setNotice("");
    setError("");
    try {
      await decideImprovement({ id, decision }).unwrap();
      setNotice(decision === "approved" ? "Scraper change approved." : "Scraper change rejected.");
    } catch (err) {
      setError(err?.data?.detail || "Could not save the scraper decision.");
    }
  }

  async function handleFeatureDecision(id, decision) {
    setNotice("");
    setError("");
    try {
      await decideFeature({ id, decision }).unwrap();
      setNotice(
        decision === "approved"
          ? "Feature development approved. The crew can build it now."
          : "Feature development rejected.",
      );
    } catch (err) {
      setError(err?.data?.detail || "Could not save the feature decision.");
    }
  }

  async function handleDevelop(id) {
    setNotice("");
    setError("");
    try {
      await developFeature(id).unwrap();
      setNotice("Approved feature developed. Deploy is still a separate human action.");
    } catch (err) {
      setError(err?.data?.detail || "Feature development is blocked until a human approves it.");
    }
  }

  async function handleDeploy() {
    setNotice("");
    setError("");
    try {
      const result = await deployCrew().unwrap();
      setNotice(`Deployed scraper v${result.scraper.version} with human-approved changes.`);
    } catch (err) {
      setError(err?.data?.detail || "Nothing approved is waiting to deploy.");
    }
  }

  async function handlePropose(event) {
    event.preventDefault();
    setNotice("");
    setError("");
    try {
      await proposeFeature({ title, body }).unwrap();
      setNotice("Feature proposed. Development stays blocked until a human approves it.");
    } catch (err) {
      setError(err?.data?.detail || "Could not propose the feature.");
    }
  }

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">Human approval</p>
          <h1>Approve before improve</h1>
          <p>
            Midnight insights can propose scraper rules. New features also wait here. Development starts only after a
            person approves the feature. Deploy happens only after approved rules or developed features are ready.
          </p>
        </div>
        <div className="page-head-actions">
          <button type="button" className="primary" onClick={() => void handleDeploy()} disabled={deploying || !readyToDeploy}>
            {deploying ? "Deploying…" : "Deploy approved changes"}
          </button>
          <small>Scraper v{data?.scraper?.version || 1} stays live until this deploy.</small>
        </div>
      </header>
      {notice ? <p className="notice">{notice}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Scraper rule approvals</h2>
            <p>These come from the midnight comparison of first report vs OPS final.</p>
          </div>
        </div>
        <div className="insight-grid">
          {improvements.map((item) => (
            <article key={item.id} className={`insight ${item.status === "pending" ? "medium" : "low"}`}>
              <span>{item.status}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <small>{item.ruleLabel}</small>
              {item.status === "pending" ? (
                <div className="approval-actions">
                  <button type="button" className="primary" onClick={() => void handleImprovement(item.id, "approved")}>
                    Approve rule
                  </button>
                  <button type="button" className="ghost" onClick={() => void handleImprovement(item.id, "rejected")}>
                    Reject
                  </button>
                </div>
              ) : (
                <small>
                  {item.decidedBy || "Crew"} · {formatDate(item.decidedAt || item.createdAt)}
                </small>
              )}
            </article>
          ))}
          {!improvements.length ? <p className="empty-state">{isFetching ? "Loading rule proposals…" : "No scraper proposals yet."}</p> : null}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Feature development approvals</h2>
            <p>A feature cannot be developed until a person approves the request.</p>
          </div>
        </div>
        <div className="insight-grid">
          {features.map((item) => (
            <article key={item.id} className={`insight ${item.status === "pending" ? "high" : "low"}`}>
              <span>{item.status}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <small>
                Proposed by {item.proposedBy} · {formatDate(item.createdAt)}
              </small>
              {item.status === "pending" ? (
                <div className="approval-actions">
                  <button type="button" className="primary" onClick={() => void handleFeatureDecision(item.id, "approved")}>
                    Approve development
                  </button>
                  <button type="button" className="ghost" onClick={() => void handleFeatureDecision(item.id, "rejected")}>
                    Reject
                  </button>
                </div>
              ) : null}
              {item.status === "approved" ? (
                <button type="button" className="primary" disabled={developing} onClick={() => void handleDevelop(item.id)}>
                  {developing ? "Developing…" : "Develop approved feature"}
                </button>
              ) : null}
              {item.status === "developed" ? <small>Developed. Waiting for deploy.</small> : null}
              {item.status === "pending" ? <small>Development is blocked until approval.</small> : null}
            </article>
          ))}
          {!features.length ? <p className="empty-state">{isFetching ? "Loading feature requests…" : "No feature requests yet."}</p> : null}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Propose a feature</h2>
            <p>The request is stored as pending. The crew will not develop it until approval.</p>
          </div>
        </div>
        <form className="crew-form" onSubmit={handlePropose}>
          <label>
            Feature title
            <input value={title} onChange={(event) => setTitle(event.target.value)} required />
          </label>
          <label>
            Why this feature
            <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={3} required />
          </label>
          <button type="submit" className="primary" disabled={proposing}>
            {proposing ? "Saving proposal…" : "Propose feature for approval"}
          </button>
        </form>
      </section>
    </div>
  );
}
