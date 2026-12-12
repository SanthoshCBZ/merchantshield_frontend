import { Link, useSearchParams } from "react-router-dom";
import { useGetCategoriesQuery } from "../api";
import { IssueMix, RankBar } from "../components/Viz";
import { accuracyTone, compactParams, formatCount, formatPct, withClient } from "../lib";

const KINDS = [
  ["api", "API"],
  ["derived", "Auto-calc"],
];

export default function CategoriesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const clientId = searchParams.get("clientId") || "";
  const selectedKind = searchParams.get("fieldKind") || "";
  const queryKind = selectedKind === "api" || selectedKind === "derived" ? selectedKind : "scored";
  const { data, isFetching } = useGetCategoriesQuery(compactParams({ clientId, fieldKind: queryKind }));
  const categories = [...(data?.categories || [])].sort((a, b) => {
    if ((a.compared === 0) !== (b.compared === 0)) return a.compared === 0 ? 1 : -1;
    return a.accuracyPct - b.accuracyPct;
  });
  const weakest = categories.find((item) => item.compared > 0) || categories[0];
  const fieldTotal = categories.reduce((sum, item) => sum + (item.fields || 0), 0);
  const kindLabel = queryKind === "api" ? "API" : queryKind === "derived" ? "Auto-calc" : "API and Auto-calc";

  function patch(next) {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (!value) params.delete(key);
      else params.set(key, value);
    });
    setSearchParams(params, { replace: true });
  }

  function categoryPath(categoryId) {
    const params = new URLSearchParams({ category: categoryId, fieldKind: queryKind });
    return withClient(`/fields?${params.toString()}`, clientId);
  }

  return (
    <div className="analysis">
      <header className="page-head">
        <div>
          <p className="eyebrow">Category angle</p>
          <h1>Designed categories</h1>
          <p>
            {isFetching
              ? "Ranking categories by remaining issues."
              : weakest
                ? `${formatCount(fieldTotal)} ${kindLabel} fields across ${formatCount(categories.length)} categories. ${weakest.label} is currently the weakest group at ${formatPct(weakest.accuracyPct)}. Open a category to see its fields.`
                : "Each category groups the API and Auto-calc report fields that belong together."}
          </p>
        </div>
      </header>
      <div className="filters stacked">
        <div className="chips">
          {KINDS.map(([value, label]) => (
            <button
              key={label}
              type="button"
              className={selectedKind === value ? "active" : ""}
              onClick={() => patch({ fieldKind: selectedKind === value ? "" : value })}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="category-grid">
        {categories.map((item) => (
          <Link
            key={item.id}
            className={`category-card ${accuracyTone(item.accuracyPct, item.compared)}`}
            to={categoryPath(item.id)}
          >
            <div>
              <strong>{item.label}</strong>
              <p>{item.summary}</p>
              <div className="category-meta">
                <span className="chip">{formatCount(item.fields)} fields</span>
                <span className="chip">{formatCount(item.compared)} rows</span>
                <span className={`chip ${item.issues ? "risk" : "good"}`}>{formatCount(item.issues)} issues</span>
              </div>
            </div>
            <div className="category-bars">
              <RankBar value={item.accuracyPct} compared={item.compared} issues={item.issues} />
              <IssueMix miss={item.miss} error={item.error} formulaFail={item.formulaFail} compact />
              <small>
                {formatCount(item.miss)} miss · {formatCount(item.error)} mismatch · {formatCount(item.formulaFail)} formula fail
              </small>
            </div>
            <div className="category-score">
              <span className="rank-pct">{item.compared ? formatPct(item.accuracyPct) : "—"}</span>
              <small>accuracy</small>
            </div>
          </Link>
        ))}
        {!categories.length ? <p className="empty-state">{isFetching ? "Loading categories…" : "No category scores yet."}</p> : null}
      </div>
    </div>
  );
}
