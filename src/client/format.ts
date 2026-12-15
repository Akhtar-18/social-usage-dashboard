export const pct = (v: number | null) => (v === null ? '—' : `${(v * 100).toFixed(2)}%`);
export const ms = (v: number | null) => (v === null ? '—' : `${Math.round(v).toLocaleString('en-US')} ms`);
export const usd = (v: number | null) => (v === null ? '—' : `$${Math.round(v).toLocaleString('en-US')}`);

export interface Change {
  text: string;
  tone: 'bad' | 'good' | 'flat';
}

/** Relative change against the prior 7 days. Colour only when `judge` is set (up is bad). */
export function change(now: number | null, before: number | null, judge = true): Change {
  if (now === null || before === null || before === 0) return { text: 'no prior data', tone: 'flat' };
  const rel = (now - before) / before;
  const text = `${rel >= 0 ? '▲' : '▼'} ${Math.abs(Math.round(rel * 100))}% vs prior 7 days`;
  const tone = !judge || Math.abs(rel) < 0.05 ? 'flat' : rel > 0 ? 'bad' : 'good';
  return { text, tone };
}

/** Every date from `first` to `last`, so missing days show as gaps in charts. */
export function dateRange(first: string, last: string): string[] {
  const out: string[] = [];
  for (let t = Date.parse(first); t <= Date.parse(last); t += 86_400_000) {
    out.push(new Date(t).toISOString().slice(0, 10));
  }
  return out;
}
