import type { UsageResponse } from '../../shared/types.js';
import { change, ms, pct, usd } from '../format';

interface CardProps {
  title: string;
  value: string;
  note: string;
  delta: ReturnType<typeof change>;
}

function Card({ title, value, note, delta }: CardProps) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <p className="value">{value}</p>
      <p className={`delta ${delta.tone}`}>{delta.text}</p>
      <p className="muted">{note}</p>
    </section>
  );
}

export default function Kpis({ data }: { data: UsageResponse }) {
  const { current, previous } = data.totals;
  const single = data.summaries.length === 1;
  const slowest = data.summaries.reduce<(typeof data.summaries)[number] | null>(
    (worst, s) => ((s.current.p95Ms ?? 0) > (worst?.current.p95Ms ?? 0) ? s : worst),
    null,
  );
  return (
    <div className="cards">
      <Card
        title="Error rate"
        value={pct(current.errorRate)}
        delta={change(current.errorRate, previous.errorRate)}
        note="Errors ÷ requests, last 7 days"
      />
      <Card
        title="p95 latency"
        value={ms(slowest?.current.p95Ms ?? null)}
        delta={change(slowest?.current.p95Ms ?? null, slowest?.previous.p95Ms ?? null)}
        note={single ? 'Median of daily p95, last 7 days' : `Slowest service: ${slowest?.service ?? '—'}`}
      />
      <Card
        title="Cost per day"
        value={usd(current.costPerDayUsd)}
        delta={change(current.costPerDayUsd, previous.costPerDayUsd, false)}
        note="Average daily spend, last 7 days"
      />
    </div>
  );
}
