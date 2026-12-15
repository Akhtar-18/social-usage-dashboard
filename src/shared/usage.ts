import type { DataIssue, Metrics, UsageResponse, UsageRow } from './types.js';

const isCount = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export function cleanRows(raw: unknown[]): { rows: UsageRow[]; issues: DataIssue[] } {
  const rows: UsageRow[] = [];
  const issues: DataIssue[] = [];
  const seen = new Set<string>();

  for (const item of raw) {
    const r = (item ?? {}) as Record<string, unknown>;
    const date = String(r.date);
    const service = String(r.service);
    const report = (kind: DataIssue['kind'], action: string) =>
      issues.push({ kind, date, service, action });

    const { requests, errors } = r;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isCount(requests) || !isCount(errors) || errors > requests) {
      report('invalid', 'Row excluded');
      continue;
    }
    // Do not guess which service an odd name belongs to: in the supplied data,
    // the "Payments-API" row has traffic that looks like web-gateway.
    if (!/^[a-z0-9-]+$/.test(service)) {
      report('unrecognised-name', 'Row excluded');
      continue;
    }
    const key = JSON.stringify(r);
    if (seen.has(key)) {
      report('duplicate', 'Exact copy removed');
      continue;
    }
    seen.add(key);

    const p95Ms = isNumber(r.p95_ms) && r.p95_ms >= 0 ? r.p95_ms : null;
    const costUsd = isNumber(r.cost_usd) && r.cost_usd >= 0 ? r.cost_usd : null;
    if (p95Ms === null) report('missing-p95', 'Left out of latency figures');
    if (costUsd === null) report('negative-cost', 'Cost ignored; traffic kept');

    rows.push({ date, service, region: String(r.region), requests, errors, p95Ms, costUsd });
  }

  const dates = [...new Set(rows.map((r) => r.date))];
  for (const service of new Set(rows.map((r) => r.service))) {
    const present = new Set(rows.filter((r) => r.service === service).map((r) => r.date));
    for (const date of dates.filter((d) => !present.has(d))) {
      issues.push({ kind: 'missing-day', date, service, action: 'Left as a gap' });
    }
  }
  return { rows, issues };
}

function median(values: number[]): number | null {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

const errorRate = (rows: UsageRow[]) => {
  const requests = rows.reduce((n, r) => n + r.requests, 0);
  return requests ? rows.reduce((n, r) => n + r.errors, 0) / requests : null;
};

// p95 is the median of daily p95 values for one service. Percentiles from
// different services are not combined.
function metrics(rows: UsageRow[]): Metrics {
  const names = [...new Set(rows.map((r) => r.service))];
  const costs = names.flatMap((name) => {
    const known = rows.filter((r) => r.service === name).flatMap((r) => r.costUsd ?? []);
    return known.length ? [known.reduce((a, b) => a + b, 0) / known.length] : [];
  });
  return {
    errorRate: errorRate(rows),
    p95Ms: names.length === 1 ? median(rows.flatMap((r) => r.p95Ms ?? [])) : null,
    costPerDayUsd: costs.length ? costs.reduce((a, b) => a + b, 0) : null,
  };
}

const rose = (now: number | null, before: number | null) =>
  now !== null && before !== null && before > 0 && now >= before * 1.5;

const daysBefore = (date: string, days: number) =>
  new Date(Date.parse(date) - days * 86_400_000).toISOString().slice(0, 10);

/** Compares the last 7 days in the data with the 7 days before them. */
export function summarize(rows: UsageRow[], issues: DataIssue[], service?: string): UsageResponse {
  const to = rows.reduce((max, r) => (r.date > max ? r.date : max), '');
  const from = to && daysBefore(to, 6);
  const previousFrom = to && daysBefore(to, 13);
  const selected = service ? rows.filter((r) => r.service === service) : rows;
  const current = (list: UsageRow[]) => list.filter((r) => r.date >= from);
  const previous = (list: UsageRow[]) => list.filter((r) => r.date >= previousFrom && r.date < from);

  const summaries = [...new Set(selected.map((r) => r.service))].map((name) => {
    const own = selected.filter((r) => r.service === name);
    const now = metrics(current(own));
    const before = metrics(previous(own));
    const worsening = rose(now.errorRate, before.errorRate) || rose(now.p95Ms, before.p95Ms);
    return { service: name, current: now, previous: before, worsening };
  });
  summaries.sort(
    (a, b) => Number(b.worsening) - Number(a.worsening) || (b.current.errorRate ?? 0) - (a.current.errorRate ?? 0),
  );

  return {
    services: [...new Set(rows.map((r) => r.service))].sort(),
    window: { from, to },
    totals: { current: metrics(current(selected)), previous: metrics(previous(selected)) },
    summaries,
    daily: selected
      .map((r) => ({ date: r.date, service: r.service, errorRate: errorRate([r]), p95Ms: r.p95Ms }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    issues: service ? issues.filter((i) => i.service === service) : issues,
  };
}
