export interface UsageRow {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  p95Ms: number | null;
  costUsd: number | null;
}

export interface DataIssue {
  kind: 'invalid' | 'duplicate' | 'unrecognised-name' | 'negative-cost' | 'missing-p95' | 'missing-day';
  date: string;
  service: string;
  action: string;
}

export interface Metrics {
  errorRate: number | null;
  p95Ms: number | null;
  costPerDayUsd: number | null;
}

export interface ServiceSummary {
  service: string;
  current: Metrics;
  previous: Metrics;
  worsening: boolean;
}

export interface DailyPoint {
  date: string;
  service: string;
  errorRate: number | null;
  p95Ms: number | null;
}

export interface UsageResponse {
  services: string[];
  window: { from: string; to: string };
  totals: { current: Metrics; previous: Metrics };
  summaries: ServiceSummary[];
  daily: DailyPoint[];
  issues: DataIssue[];
}
