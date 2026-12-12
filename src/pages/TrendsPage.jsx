import { Link, useSearchParams } from "react-router-dom";
import { useGetTrendsQuery } from "../api";
import DailySummary, { DailyTotals } from "../components/DailySummary";
import { SparkChart, Stat } from "../components/Viz";
import { compactParams, formatCount, formatPct, withClient } from "../lib";

export default function TrendsPage() {
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get("clientId") || "";
  const { data, isFetching } = useGetTrendsQuery(compactParams({ clientId, days: 15 }));
  const series = data?.series || [];
  const weakest = [...series].filter((day) => day.compared).sort((a, b) => a.accuracyPct - b.accuracyPct)[0];

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">Trend angle</p>
          <h1>Daily summary</h1>
          <p>
            {isFetching
              ? "Loading daily movement…"
              : weakest
                ? `${weakest.label} is the softest day at ${formatPct(weakest.accuracyPct)}. Each day lists cases, field numbers, edits, and rows that needed no edit.`
                : "Daily cases, field numbers, edits, and rows that needed no edit."}
          </p>
        </div>
        <Link className="link-btn" to={withClient("/cases", clientId)}>Open all cases</Link>
      </header>
      <DailyTotals totals={data} loading={isFetching && !data} />
      <section className="stat-grid">
        <Stat label="Window accuracy" value={formatPct(data?.accuracyPct ?? 0)} tone="good" />
        <Stat label="Issue share" value={formatPct(data?.issues && data?.compared ? (data.issues / data.compared) * 100 : 0)} tone="watch" />
        <Stat label="Edit share" value={formatPct(data?.editPct ?? data?.changePct ?? 0)} hint={`${formatCount(data?.fieldsEdited ?? 0)} of ${formatCount(data?.compared ?? 0)} rows`} tone="info" />
        <Stat label="Softest day" value={weakest ? formatPct(weakest.accuracyPct) : "—"} hint={weakest?.label} tone="risk" />
      </section>
      <section className="panel">
        <SparkChart series={series} />
      </section>
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Day-by-day field numbers</h2>
            <p>Open a day to inspect that day’s cases.</p>
          </div>
        </div>
        <DailySummary series={series} totals={data} clientId={clientId} loading={isFetching} />
      </section>
    </div>
  );
}
