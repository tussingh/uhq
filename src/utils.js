import { RESULTS } from "./constants";

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function toNum(v) {
  const n = Number(v);
  return isNaN(n) ? 0 : n;
}

export function resultMeta(v) {
  return RESULTS.find((r) => r.v === v) || RESULTS[3];
}

export function fmtDate(d) {
  if (!d) return "";
  const dt = new Date(d + "T00:00:00");
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function round1(n) {
  if (!isFinite(n)) return "0.0";
  return (Math.round(n * 10) / 10).toFixed(1);
}

export function normName(s) {
  return (s || "").toLowerCase().replace(/[^a-z\s]/g, "").trim();
}

export function tokens(s) {
  return normName(s).split(/\s+/).filter((t) => t.length >= 2);
}

export function bestRosterMatch(rawName, roster) {
  const rt = tokens(rawName);
  if (rt.length === 0) return null;
  let best = null, bestScore = 0;
  for (const p of roster) {
    const pt = tokens(p.name);
    if (normName(p.name) === normName(rawName)) return p.id;
    let score = 0;
    for (const t of rt) {
      if (pt.includes(t)) score += t.length >= 4 ? 2 : 1;
      else if (pt.some((x) => x.startsWith(t) || t.startsWith(x))) score += 1;
    }
    if (score > bestScore) { bestScore = score; best = p.id; }
  }
  return bestScore >= 2 ? best : null;
}
