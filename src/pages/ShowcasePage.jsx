import { Link } from "react-router-dom";
import { useGetShowcaseQuery, useSeedShowcaseMutation } from "../api";
import { Stat } from "../components/Viz";
import { formatCount, formatDate } from "../lib";

export default function ShowcasePage() {
  const { data, isFetching, isError } = useGetShowcaseQuery();
  const [seedShowcase, { isLoading }] = useSeedShowcaseMutation();
  const counts = data?.counts || {};
  const stories = data?.stories || [];
  const cases = data?.cases || [];

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">Mongo showcase</p>
          <h1>Demo cases</h1>
          <p>
            These showcase stories and merchant cases are stored in MongoDB database{" "}
            <strong>{data?.database || "acuris_ai"}</strong> for the live demo.
          </p>
        </div>
        <div className="page-head-actions">
          <button type="button" className="primary" onClick={() => void seedShowcase()} disabled={isLoading}>
            {isLoading ? "Seeding Mongo…" : "Refresh Mongo showcase"}
          </button>
          <small>{data?.seededAt ? `Seeded ${formatDate(data.seededAt)}` : "Seed writes only the Acuris demo database."}</small>
        </div>
      </header>
      {isError ? <p className="form-error">Could not load the Mongo showcase. Check the Atlas connection.</p> : null}

      <section className="hero crew-hero">
        <div className="hero-copy">
          <h2>{data?.connected ? "Atlas demo data is live" : "Mongo is not connected"}</h2>
          <p>
            {data?.connected
              ? "Use the stories below to walk identity misses, OPS review, midnight comparison and feature approval."
              : "Set MONGO_URI on the API, then refresh the showcase."}
          </p>
        </div>
        <div className="hero-side">
          <Stat label="Cases" value={formatCount(counts.cases ?? 0)} />
          <Stat label="Comparisons" value={formatCount(counts.comparisons ?? 0)} />
          <Stat label="Crew runs" value={formatCount(counts.crew_runs ?? 0)} />
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Walkthrough stories</h2>
            <p>Each card is a demo beat: what to open, and what the room should see.</p>
          </div>
        </div>
        <div className="insight-grid">
          {stories.map((story) => (
            <article key={story.id} className={`insight ${story.severity === "high" ? "high" : story.severity === "medium" ? "medium" : "low"}`}>
              <span>{story.stage}</span>
              <h3>{story.title}</h3>
              <p>{story.summary}</p>
              <small>{story.talkingPoint}</small>
              <Link to="/cases">{story.clientName} · {story.webUrl}</Link>
            </article>
          ))}
          {!stories.length ? <p className="empty-state">{isFetching ? "Loading showcase stories…" : "No showcase stories yet."}</p> : null}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Mongo cases</h2>
            <p>Latest merchant cases copied into the demo database.</p>
          </div>
          <Link to="/cases">Open analysis cases</Link>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Case</th>
                <th>Client</th>
                <th>Created</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((row) => (
                <tr key={row.id}>
                  <td>
                    <Link className="case-id" to={`/cases/${row.id}`}>{row.case_id}</Link>
                    <small>{row.web_url}</small>
                  </td>
                  <td>
                    {row.clientName}
                    <small>{row.tag}</small>
                  </td>
                  <td>{formatDate(row.created_at)}</td>
                  <td>{row.scored_at ? "Scored" : "Waiting"}</td>
                </tr>
              ))}
              {!cases.length ? (
                <tr>
                  <td colSpan={4} className="empty-state">{isFetching ? "Loading Mongo cases…" : "No Mongo cases yet."}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
