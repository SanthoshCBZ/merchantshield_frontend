import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useGetAnglesQuery, useGetCrewQuery, useGetInsightsQuery, useScoreCasesMutation } from "../api";
import DailySummary, { DailyTotals } from "../components/DailySummary";
import { AccuracyMark, AccuracyRing, IssueMix, RankBar, SparkChart, Stat } from "../components/Viz";
import { accuracyTone, compactParams, formatCount, formatDate, formatPct, kindLabel, withClient } from "../lib";

export default function OverviewPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get("clientId") || "";
  const [notice, setNotice] = useState("");
  const params = compactParams({ clientId });
  const { data, isFetching, isError } = useGetAnglesQuery(params);
  const { data: insightData } = useGetInsightsQuery(params);
  const { data: crew } = useGetCrewQuery();
  const [scoreCases, { isLoading }] = useScoreCasesMutation();
  const overview = data?.overview;
  const trends = data?.trends;
  const insights = insightData?.insights || [];
  const cases = data?.cases?.rows || [];
  const reviewCases = useMemo(
    () =>
      [...cases]
        .filter((row) => row.scored)
        .sort((a, b) => b.issues - a.issues || a.accuracyPct - b.accuracyPct)
        .slice(0, 8),
    [cases],
  );
  const weakest = (data?.fields || []).slice(0, 8);
  const categories = data?.categories || [];
  const waiting = overview?.pending ?? 0;

  async function handleScore() {
    setNotice("");
    try {
      const result = await scoreCases(clientId || undefined).unwrap();
      setNotice(
        result.pending
          ? `${result.pending} completed cases still waiting.`
          : `Scored ${result.lastRun?.casesCompared || 0} completed cases.`,
      );
    } catch {
      setNotice("Could not score completed cases.");
    }
  }

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">Designed-field signal</p>
          <h1>Portfolio overview</h1>
          <p>Where first API values drift from the final report, ranked by the issues that still need a human.</p>
        </div>
        <div className="page-head-actions">
          <button type="button" className="primary" onClick={() => void handleScore()} disabled={isLoading}>
            {isLoading ? "Scoring…" : waiting ? `Score ${waiting} completed cases` : "Score completed cases"}
          </button>
          <small>{waiting ? `${formatCount(waiting)} cases waiting to be scored` : "All completed cases are scored"}</small>
        </div>
      </header>
      {notice ? <p className="notice">{notice}</p> : null}
      {isError ? <p className="form-error">Could not load the last 15 days. Sign in again if the session expired.</p> : null}

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Agentic crew</h2>
            <p>
              Scraper v{crew?.scraper?.version || 1} shares reports with OPS. Midnight comparison, scraper changes and
              feature development all wait for a human.
            </p>
          </div>
          <Link to="/crew">Open crew</Link>
        </div>
        <div className="hero-side crew-overview-stats">
          <Stat label="OPS queue" value={formatCount(crew?.counts?.pendingOps ?? 0)} tone="risk" />
          <Stat label="Midnight queue" value={formatCount(crew?.counts?.waitingMidnight ?? 0)} tone="watch" />
          <Stat
            label="Approvals"
            value={formatCount((crew?.counts?.waitingApproval || 0) + (crew?.counts?.pendingFeatures || 0))}
          />
        </div>
      </section>

      <section className="hero">
        <AccuracyRing value={overview?.accuracyPct} caption="Category accuracy" loading={isFetching && !overview} />
        <div className="hero-copy">
          <h2>Issue mix across {formatCount(overview?.compared ?? 0)} compared rows</h2>
          <p>
            API accuracy sits at {isFetching && !overview ? "…" : formatPct(overview?.apiAccuracyPct ?? 0)}. The bar
            shows which correction type is driving the remaining work.
          </p>
          <IssueMix miss={overview?.miss} error={overview?.error} formulaFail={overview?.formulaFail} />
        </div>
        <div className="hero-side">
          <Stat
            label="Open issues"
            value={formatCount(overview?.issues ?? 0)}
            hint={`across ${formatCount(overview?.cases ?? 0)} cases`}
            tone="risk"
          />
          <Stat
            label="First API held"
            value={formatCount(data?.outcomes?.match ?? overview?.match ?? 0)}
            hint="rows matched exactly"
            tone="good"
          />
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Daily summary</h2>
            <p>Cases, fields edited and fields that needed no edit, day by day. Open a day to see its cases.</p>
          </div>
          <Link to={withClient("/trends", clientId)}>Open trends</Link>
        </div>
        <DailyTotals totals={trends} loading={isFetching && !trends} />
        <div className="daily-chart">
          <SparkChart series={trends?.series || []} />
        </div>
        <DailySummary series={trends?.series || []} totals={trends} clientId={clientId} loading={isFetching} />
      </section>

      <section className="split">
        <article className="panel">
          <div className="panel-head">
            <div>
              <h2>Category health</h2>
              <p>Weakest groups first.</p>
            </div>
            <Link to={withClient("/categories", clientId)}>Open categories</Link>
          </div>
          <div className="leader">
            {categories.map((item) => (
              <Link key={item.id} className="leader-row" to={withClient(`/fields?category=${item.id}`, clientId)}>
                <div>
                  <strong>{item.label}</strong>
                  <small>{formatCount(item.issues)} issues · {formatCount(item.fields)} fields</small>
                </div>
                <RankBar value={item.accuracyPct} compared={item.compared} issues={item.issues} />
                <span className="rank-pct">{formatPct(item.accuracyPct)}</span>
              </Link>
            ))}
            {!categories.length ? <p className="empty-state">{isFetching ? "Loading categories…" : "No category scores yet."}</p> : null}
          </div>
        </article>
        <article className="panel">
          <div className="panel-head">
            <div>
              <h2>Weakest designed fields</h2>
              <p>Lowest first-API accuracy.</p>
            </div>
            <Link to={withClient("/fields", clientId)}>Open fields</Link>
          </div>
          <div className="rank-list">
            {weakest.map((field) => (
              <Link key={field.reportKey} className="rank-row" to={withClient(`/field/${field.reportKey}`, clientId)}>
                <div>
                  <strong>{field.reportValue}</strong>
                  <small>{field.categoryLabel} · {formatCount(field.issues)} issues</small>
                </div>
                <RankBar value={field.accuracyPct} compared={field.compared} issues={field.issues} />
                <span className="rank-pct">{formatPct(field.accuracyPct)}</span>
              </Link>
            ))}
            {!weakest.length ? <p className="empty-state">{isFetching ? "Loading fields…" : "No field scores yet."}</p> : null}
          </div>
        </article>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Field-kind health</h2>
            <p>How each way of filling a field holds up.</p>
          </div>
        </div>
        <div className="kind-grid">
          {(data?.kinds || []).map((kind) => (
            <Link
              key={kind.kind}
              className={`kind-card ${accuracyTone(kind.accuracyPct, kind.compared)}`}
              to={withClient(`/fields?fieldKind=${kind.kind}`, clientId)}
            >
              <div className="category-top">
                <strong>{kind.label || kindLabel(kind.kind)}</strong>
                <AccuracyMark value={kind.accuracyPct} compared={kind.compared} />
              </div>
              <RankBar value={kind.accuracyPct} compared={kind.compared} issues={kind.issues} />
              <p>{formatCount(kind.compared)} comparisons · {formatCount(kind.issues)} issues</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Cases that need review</h2>
            <p>Highest issue count in this window.</p>
          </div>
          <Link to={withClient("/cases", clientId)}>Open all cases</Link>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Case</th>
                <th>Client</th>
                <th>Created</th>
                <th className="num">Issues</th>
                <th className="num">Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {reviewCases.map((row) => (
                <tr key={row.riskId} className="is-link" onClick={() => navigate(`/cases/${row.riskId}`)}>
                  <td>
                    <Link className="case-id" to={`/cases/${row.riskId}`} onClick={(event) => event.stopPropagation()}>
                      {row.caseId}
                    </Link>
                    <small>{row.webUrl}</small>
                  </td>
                  <td>
                    {row.clientName}
                    <small>{row.tag}</small>
                  </td>
                  <td>{formatDate(row.createdAt)}</td>
                  <td className="num">
                    <span className={`pill ${row.issues ? "risk" : "good"}`}>{formatCount(row.issues)}</span>
                  </td>
                  <td className="num">
                    <AccuracyMark value={row.accuracyPct} compared={row.compared} />
                  </td>
                </tr>
              ))}
              {!reviewCases.length ? (
                <tr>
                  <td colSpan={5} className="empty-state">{isFetching ? "Loading cases…" : "No scored cases in this window."}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Insights</h2>
            <p>What the scores mean and where to look next.</p>
          </div>
          <Link to={withClient("/insights", clientId)}>Open insights</Link>
        </div>
        <div className="insight-grid">
          {insights.slice(0, 4).map((insight) => (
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
        </div>
      </section>
    </div>
  );
}
