import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  useGetCategoriesQuery,
  useGetClientsQuery,
  useGetFieldsQuery,
  useGetInsightsQuery,
  useGetOverviewQuery,
  useScoreCasesMutation,
} from "../api";
import { HDFC_CLIENT_ID, accuracyTone, compactParams, kindLabel } from "../lib";

export default function AnalysisPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const clientId = searchParams.get("clientId") || HDFC_CLIENT_ID;
  const category = searchParams.get("category") || "";
  const fieldKind = searchParams.get("fieldKind") || "";
  const issuesOnly = searchParams.get("issuesOnly") || "1";
  const find = searchParams.get("find") || "";
  const [notice, setNotice] = useState("");

  const params = useMemo(
    () => compactParams({ clientId, category, fieldKind, issuesOnly, find }),
    [clientId, category, fieldKind, issuesOnly, find],
  );

  const { data: clientsData } = useGetClientsQuery();
  const { data: overview, isFetching: overviewLoading } = useGetOverviewQuery({ clientId });
  const { data: categoriesData } = useGetCategoriesQuery({ clientId, fieldKind });
  const { data: fieldsData, isFetching: fieldsLoading } = useGetFieldsQuery(params);
  const { data: insightData } = useGetInsightsQuery({ clientId, category, fieldKind });
  const [scoreCases, { isLoading: scoring }] = useScoreCasesMutation();

  const clients = clientsData?.clients || [];
  const categories = categoriesData?.categories || [];
  const fields = fieldsData?.fields || [];
  const insights = insightData?.insights || [];

  function patch(next) {
    const merged = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (value == null || value === "") merged.delete(key);
      else merged.set(key, String(value));
    });
    if (Object.prototype.hasOwnProperty.call(next, "clientId")) setNotice("");
    setSearchParams(merged, { replace: true });
  }

  async function handleScore() {
    setNotice("");
    try {
      const result = await scoreCases(clientId).unwrap();
      setNotice(
        result.pending
          ? `${result.pending} completed cases are still waiting.`
          : `Scored ${result.lastRun?.casesCompared || 0} completed cases. Insights refreshed.`,
      );
    } catch {
      setNotice("Could not score completed cases. Confirm the Python API is running.");
    }
  }

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">Designed category fields only</p>
          <h1>Accuracy analysis</h1>
          <p>
            Ops, PDF, screenshot and risk-grid columns are excluded. Every score
            is first API versus the final delivered report.
          </p>
        </div>
        <button type="button" className="primary" onClick={() => void handleScore()} disabled={scoring}>
          {scoring
            ? "Scoring…"
            : overview?.pending
              ? `Score ${overview.pending} completed cases`
              : "Score completed cases"}
        </button>
      </header>
      {notice ? <p className="notice">{notice}</p> : null}

      <section className="kpi-grid">
        {[
          ["API accuracy", overviewLoading ? "…" : `${overview?.apiAccuracyPct ?? 0}%`, "API fields that survived into the final report"],
          ["Category accuracy", overviewLoading ? "…" : `${overview?.accuracyPct ?? 0}%`, "All designed fields, including auto-calc"],
          ["Accuracy issues", overviewLoading ? "…" : overview?.issues ?? 0, "Mismatches, misses and formula failures"],
          ["API miss", overviewLoading ? "…" : overview?.miss ?? 0, "First snapshot empty, final filled"],
          ["API mismatch", overviewLoading ? "…" : overview?.error ?? 0, "Analyst rewrote the first API value"],
          ["Formula fail", overviewLoading ? "…" : overview?.formulaFail ?? 0, "Auto-calc did not match the formula"],
        ].map(([label, value, hint]) => (
          <article key={label} className="kpi">
            <p>{label}</p>
            <strong>{value}</strong>
            <small>{hint}</small>
          </article>
        ))}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Insights</h2>
          <p>What the category scores mean for the next extractor or analyst review.</p>
        </div>
        <div className="insight-grid">
          {insights.map((insight) => (
            <article key={insight.id} className={`insight ${insight.severity}`}>
              <span>{insight.severity}</span>
              <h3>{insight.title}</h3>
              <p>{insight.body}</p>
              <small>{insight.action}</small>
              {insight.reportKey ? (
                <Link to={`/field/${insight.reportKey}?clientId=${clientId}`}>Open field</Link>
              ) : insight.category ? (
                <button type="button" onClick={() => patch({ category: insight.category })}>
                  Filter this category
                </button>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Designed categories</h2>
          <p>Weakest categories first. Click one to analyse its fields.</p>
        </div>
        <div className="category-grid">
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`category-card ${accuracyTone(item.accuracyPct, item.compared)} ${category === item.id ? "active" : ""}`}
              onClick={() => patch({ category: category === item.id ? "" : item.id })}
            >
              <div className="category-top">
                <strong>{item.label}</strong>
                <span>{item.accuracyPct}%</span>
              </div>
              <div className="meter">
                <i style={{ width: `${Math.max(4, item.accuracyPct)}%` }} />
              </div>
              <p>{item.summary}</p>
              <small>
                {item.fields} fields · {item.issues} issues · {item.miss} miss · {item.error} mismatch
              </small>
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="filters">
          <label>
            Client
            <select value={clientId} onChange={(event) => patch({ clientId: event.target.value, category: "" })}>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Find field
            <input
              value={find}
              onChange={(event) => patch({ find: event.target.value })}
              placeholder="Legal name, MCC, city…"
            />
          </label>
          <div className="chips">
            {[
              ["", "All kinds"],
              ["api", "API"],
              ["derived", "Auto-calc"],
              ["input", "Input"],
            ].map(([value, label]) => (
              <button
                key={label}
                type="button"
                className={fieldKind === value ? "active" : ""}
                onClick={() => patch({ fieldKind: value })}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              className={issuesOnly === "1" ? "active" : ""}
              onClick={() => patch({ issuesOnly: issuesOnly === "1" ? "" : "1" })}
            >
              Issues only
            </button>
          </div>
        </div>

        <div className="panel-head">
          <h2>{fields.length} designed fields</h2>
          <p>{fieldsLoading ? "Updating…" : "Sorted by lowest accuracy. Open a field for case-level first API vs final."}</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Field</th>
                <th>Category</th>
                <th>Kind</th>
                <th>Accuracy</th>
                <th>Issues</th>
                <th>Miss</th>
                <th>Mismatch</th>
                <th>Formula fail</th>
              </tr>
            </thead>
            <tbody>
              {fields.map((field) => (
                <tr key={field.reportKey}>
                  <td>
                    <Link to={`/field/${field.reportKey}?clientId=${clientId}`}>{field.reportValue}</Link>
                    <small>{field.reportKey}</small>
                  </td>
                  <td>{field.categoryLabel}</td>
                  <td>{kindLabel(field.fieldKind)}</td>
                  <td>
                    <span className={`pill ${accuracyTone(field.accuracyPct, field.compared)}`}>{field.accuracyPct}%</span>
                  </td>
                  <td>{field.issues}</td>
                  <td>{field.miss}</td>
                  <td>{field.error}</td>
                  <td>{field.formulaFail}</td>
                </tr>
              ))}
              {!fields.length ? (
                <tr>
                  <td colSpan={8}>{fieldsLoading ? "Loading designed fields…" : "No designed fields match this filter."}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
