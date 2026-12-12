export const HDFC_CLIENT_ID = "63ce2d0c89dd542bd06d6ac1";
export const ANALYSIS_TODAY = "2026-12-12";
export const DEFAULT_DAYS = 15;

function isoDate(value) {
  return value.toISOString().slice(0, 10);
}

export function lastNDays(days = DEFAULT_DAYS, today = ANALYSIS_TODAY) {
  const [year, month, day] = today.split("-").map(Number);
  const end = new Date(Date.UTC(year, month - 1, day));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (Math.max(1, days) - 1));
  return {
    days: Math.max(1, days),
    dateFrom: isoDate(start),
    dateTo: isoDate(end),
  };
}

export function formatDay(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return formatDate(value);
  return date.toLocaleDateString("en-IN", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function windowLabel(days = DEFAULT_DAYS) {
  const window = lastNDays(days);
  return `Last ${window.days} days · ${formatDay(window.dateFrom)} to ${formatDay(window.dateTo)}`;
}

export function kindLabel(kind) {
  if (kind === "api-auto-approved") return "API-Auto Approved";
  if (kind === "api") return "API";
  if (kind === "derived") return "Auto-calc";
  if (kind === "input") return "Input";
  return kind || "—";
}

export function outcomeLabel(outcome) {
  if (outcome === "error") return "API mismatch";
  if (outcome === "miss") return "API miss";
  if (outcome === "formula_fail") return "Formula fail";
  if (outcome === "formula_ok") return "Formula OK";
  if (outcome === "match") return "Match";
  return outcome || "—";
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function accuracyTone(pct, compared) {
  if (compared === 0) return "empty";
  const value = Number(pct) || 0;
  if (value >= 98) return "good";
  if (value >= 90) return "watch";
  return "risk";
}

export function formatCount(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  return number.toLocaleString("en-IN");
}

export function formatPct(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  return `${number.toLocaleString("en-IN", { maximumFractionDigits: 2, minimumFractionDigits: 0 })}%`;
}

export function withClient(path, clientId) {
  if (!clientId) return path;
  const join = path.includes("?") ? "&" : "?";
  return `${path}${join}clientId=${encodeURIComponent(clientId)}`;
}

export function issueTotal(parts) {
  return (Number(parts?.miss) || 0) + (Number(parts?.error) || 0) + (Number(parts?.formulaFail) || 0);
}

export function compactParams(params) {
  const window = lastNDays(Number(params?.days) || DEFAULT_DAYS);
  const next = {
    days: window.days,
    dateFrom: params?.dateFrom || window.dateFrom,
    dateTo: params?.dateTo || window.dateTo,
  };
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value != null && String(value).trim() !== "") next[key] = value;
  });
  return next;
}
