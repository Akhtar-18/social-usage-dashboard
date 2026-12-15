import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cleanRows, summarize } from './usage.js';

const raw = JSON.parse(readFileSync(new URL('../../data/service-usage.json', import.meta.url), 'utf8')) as unknown[];

it('cleans the supplied dataset and reports each problem once', () => {
  const { rows, issues } = cleanRows(raw);
  expect(rows.length).toBe(raw.length - 2);
  expect(issues.map((i) => i.kind).sort()).toEqual(
    ['duplicate', 'missing-day', 'missing-p95', 'missing-p95', 'negative-cost', 'unrecognised-name'],
  );
});

it('flags only search as getting worse in the supplied dataset', () => {
  const { rows, issues } = cleanRows(raw);
  const flagged = summarize(rows, issues).summaries.filter((s) => s.worsening);
  expect(flagged.map((s) => s.service)).toEqual(['search']);
});
