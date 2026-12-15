import type { UsageResponse } from '../../shared/types.js';
import { change, dateRange, ms, pct, usd } from '../format';
import Sparkline from './Sparkline';

interface Props {
  data: UsageResponse;
  onSelect: (service: string) => void;
}

export default function ServiceTable({ data, onSelect }: Props) {
  const dates = data.daily.length
    ? dateRange(data.daily[0]!.date, data.daily[data.daily.length - 1]!.date)
    : [];
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            <th>Service</th>
            <th>Error rate</th>
            <th>Change</th>
            <th>p95</th>
            <th>Cost / day</th>
            <th>Error rate, daily</th>
          </tr>
        </thead>
        <tbody>
          {data.summaries.map((s) => {
            const byDate = new Map(data.daily.filter((d) => d.service === s.service).map((d) => [d.date, d.errorRate]));
            const delta = change(s.current.errorRate, s.previous.errorRate);
            return (
              <tr key={s.service} className={s.worsening ? 'flagged' : undefined}>
                <td>
                  <button className="link" onClick={() => onSelect(s.service)}>{s.service}</button>
                  {s.worsening && <span className="badge">Getting worse</span>}
                </td>
                <td>{pct(s.current.errorRate)}</td>
                <td className={`delta ${delta.tone}`}>{delta.text}</td>
                <td>{ms(s.current.p95Ms)}</td>
                <td>{usd(s.current.costPerDayUsd)}</td>
                <td>
                  <Sparkline
                    values={dates.map((d) => byDate.get(d) ?? null)}
                    label={`Daily error rate for ${s.service}`}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
