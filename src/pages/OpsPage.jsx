import { Link, useNavigate } from "react-router-dom";
import { useGetCrewQuery } from "../api";
import { formatDate } from "../lib";

export default function OpsPage() {
  const navigate = useNavigate();
  const { data, isFetching } = useGetCrewQuery();
  const waiting = (data?.runs || []).filter((run) => run.status === "shared");
  const reviewed = (data?.runs || []).filter((run) => run.status === "ops_reviewed");

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">OPS review</p>
          <h1>Shared reports</h1>
          <p>The crew shares each first report here. OPS saves the final. Midnight comparison uses that final.</p>
        </div>
      </header>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Waiting for OPS</h2>
            <p>Open a case, check website evidence, and save the final report.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Case</th>
                <th>Shared</th>
                <th>Packet</th>
              </tr>
            </thead>
            <tbody>
              {waiting.map((run) => (
                <tr key={run.id} className="is-link" onClick={() => navigate(`/crew/${run.id}`)}>
                  <td>
                    <Link className="case-id" to={`/crew/${run.id}`} onClick={(event) => event.stopPropagation()}>
                      {run.caseId}
                    </Link>
                    <small>{run.webUrl}</small>
                  </td>
                  <td>{formatDate(run.sharedAt)}</td>
                  <td>{run.sharePacket?.subject}</td>
                </tr>
              ))}
              {!waiting.length ? (
                <tr>
                  <td colSpan={3} className="empty-state">{isFetching ? "Loading OPS queue…" : "No reports are waiting for OPS."}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Reviewed, waiting for midnight</h2>
            <p>These finals wait for an on-demand comparison. No cron runs this job.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Case</th>
                <th>OPS saved</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {reviewed.map((run) => (
                <tr key={run.id} className="is-link" onClick={() => navigate(`/crew/${run.id}`)}>
                  <td>
                    <Link className="case-id" to={`/crew/${run.id}`} onClick={(event) => event.stopPropagation()}>
                      {run.caseId}
                    </Link>
                    <small>{run.webUrl}</small>
                  </td>
                  <td>{formatDate(run.opsReviewedAt)}</td>
                  <td>{run.opsNote || "OPS saved the final report."}</td>
                </tr>
              ))}
              {!reviewed.length ? (
                <tr>
                  <td colSpan={3} className="empty-state">{isFetching ? "Loading reviewed cases…" : "No OPS finals are waiting for midnight."}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
