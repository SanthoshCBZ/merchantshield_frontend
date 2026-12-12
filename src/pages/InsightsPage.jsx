import { Link, useSearchParams } from "react-router-dom";
import { useGetInsightsQuery } from "../api";
import { compactParams, withClient } from "../lib";

export default function InsightsPage() {
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get("clientId") || "";
  const { data, isFetching } = useGetInsightsQuery(compactParams({ clientId }));
  const insights = data?.insights || [];

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">Insight angle</p>
          <h1>Analysis insights</h1>
          <p>What the scores mean, and where to look next.</p>
        </div>
      </header>
      {insights.length ? (
        <div className="insight-summary">
          {[
            ["high", "risk"],
            ["medium", "watch"],
            ["low", "good"],
          ].map(([severity, tone]) => {
            const count = insights.filter((item) => item.severity === severity).length;
            return count ? (
              <span key={severity} className={`chip ${tone}`}>
                {count} {severity}
              </span>
            ) : null;
          })}
        </div>
      ) : null}
      <div className="insight-grid">
        {insights.map((insight) => (
          <article key={insight.id} className={`insight ${insight.severity}`}>
            <span>{insight.severity}</span>
            <h3>{insight.title}</h3>
            <p>{insight.body}</p>
            <small>{insight.action}</small>
            {insight.reportKey ? (
              <Link to={withClient(`/field/${insight.reportKey}`, clientId)}>Open field detail</Link>
            ) : insight.category ? (
              <Link to={withClient(`/fields?category=${insight.category}`, clientId)}>Open category fields</Link>
            ) : null}
          </article>
        ))}
        {!insights.length ? <p className="empty-state">{isFetching ? "Loading insights…" : "No insights yet."}</p> : null}
      </div>
    </div>
  );
}
