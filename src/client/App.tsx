import { useEffect, useState } from 'react';
import type { UsageResponse } from '../shared/types.js';
import DataNotes from './components/DataNotes';
import Kpis from './components/Kpis';
import ServiceTable from './components/ServiceTable';
import { ms, pct } from './format';

export default function App() {
  const [service, setService] = useState('');
  const [data, setData] = useState<UsageResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const query = service ? `?service=${encodeURIComponent(service)}` : '';
    fetch(`/api/usage${query}`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<UsageResponse>) : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((body) => {
        setData(body);
        setError(null);
      })
      .catch((e: Error) => {
        if (e.name !== 'AbortError') setError(e.message);
      });
    return () => controller.abort();
  }, [service]);

  if (!data) return <main><p>{error ? `Could not load usage data (${error}).` : 'Loading…'}</p></main>;

  const worsening = data.summaries.filter((s) => s.worsening);
  return (
    <main>
      <header>
        <div>
          <h1>Service usage</h1>
          <p className="muted">Last 7 days, {data.window.from} to {data.window.to}, compared with the 7 days before</p>
        </div>
        <label>
          Service{' '}
          <select value={service} onChange={(e) => setService(e.target.value)}>
            <option value="">All services</option>
            {data.services.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
      </header>

      {error && <p className="alert">Could not refresh ({error}). Showing the last data loaded.</p>}
      {worsening.map((s) => (
        <p key={s.service} className="alert" role="alert">
          <strong>{s.service}</strong> is getting worse: error rate {pct(s.previous.errorRate)} → {pct(s.current.errorRate)},
          p95 {ms(s.previous.p95Ms)} → {ms(s.current.p95Ms)}.
        </p>
      ))}

      <Kpis data={data} />
      <ServiceTable data={data} onSelect={setService} />
      <DataNotes issues={data.issues} />
    </main>
  );
}
