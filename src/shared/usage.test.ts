import { expect, it } from 'vitest';
import { cleanRows, summarize } from './usage.js';

const row = (over: object = {}) => ({
  date: '2026-10-30', service: 'search', region: 'x', requests: 100, errors: 1, p95_ms: 100, cost_usd: 10, ...over,
});

it('removes duplicates and odd names, and does not trust a negative cost', () => {
  const { rows, issues } = cleanRows([row(), row(), row({ service: 'Search' }), row({ date: '2026-10-29', cost_usd: -5 })]);
  expect(rows.length).toBe(2);
  expect(rows[1]!.costUsd).toBe(null);
  expect(issues.map((i) => i.kind)).toEqual(['duplicate', 'unrecognised-name', 'negative-cost']);
});

it('flags a service whose error rate rose against the previous week', () => {
  const { rows, issues } = cleanRows([row({ date: '2026-10-23' }), row({ errors: 3 })]);
  expect(summarize(rows, issues).summaries[0]!.worsening).toBe(true);
});
