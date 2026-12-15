import type { DataIssue } from '../../shared/types.js';

const labels: Record<DataIssue['kind'], string> = {
  invalid: 'Invalid row',
  duplicate: 'Duplicate row',
  'unrecognised-name': 'Unrecognised service name',
  'negative-cost': 'Negative cost',
  'missing-p95': 'Missing p95',
  'missing-day': 'Missing day',
};

export default function DataNotes({ issues }: { issues: DataIssue[] }) {
  if (!issues.length) return null;
  return (
    <details className="notes">
      <summary>Data issues handled ({issues.length})</summary>
      <ul>
        {issues.map((i, n) => (
          <li key={n}>
            <strong>{labels[i.kind]}</strong> · {i.service} · {i.date}: {i.action}
          </li>
        ))}
      </ul>
    </details>
  );
}
