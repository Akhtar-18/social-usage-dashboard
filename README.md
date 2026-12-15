# Service Usage Dashboard

A morning page for an operations lead: thirty days of usage for eight services, boiled down to
three numbers, a filter, and a flag on anything that is getting worse.

## Run it

Needs Node 20.19+ or 22.12+.

```bash
npm install
npm run dev      # http://localhost:5173 (API on :3001)
npm test         # Vitest
npm run build && npm start   # production: http://localhost:3001
```

## What the page shows

- **Three numbers**, last 7 days against the 7 days before: error rate, p95 latency, cost per day.
  With "All services", p95 is the slowest service, because percentiles from different services
  cannot be added or averaged.
- **A service filter.** Click a service name in the table to filter to it.
- **A "getting worse" flag** when a service's error rate or p95 is up 50% or more on the previous
  week. In this data that is `search` (error rate 0.84% → 2.70%, p95 264 ms → 1,102 ms).
- **A daily error-rate line** per service, and a list of the data issues that were handled.

API: `GET /api/usage?service=<name>` (service optional). Logic lives in `src/shared/usage.ts`.

## Data problems found, and what I did

| Problem | What I did |
| --- | --- |
| Row on 2026-10-19 named `Payments-API`. Its traffic (588k requests, 46 ms p95) matches `web-gateway`, which has no row that day. | Excluded, and reported. Lowercasing it would have corrupted `payments-api`. I did not reassign it to `web-gateway` because that is a guess. |
| Exact duplicate row, `payments-api` on 2026-10-12 | Removed |
| Negative cost (`search`, 2026-10-09) | Cost ignored, traffic kept |
| Missing p95 (`media-resize` 2026-10-05, `auth-api` 2026-10-15) | Left out of latency figures, not treated as 0 |
| `web-gateway` has no row on 2026-10-19 | Left as a gap |

Each fix is covered by a test (`src/shared/*.test.ts`), including one that runs the real dataset.

## Not done

Date range filter and search. The window is fixed at the last 7 days.

## What I would change

The 7-day window and the 50% "getting worse" threshold are my choices. I would check them with the
operations lead, and make them adjustable, before relying on the flag. I would also ask the data
owner about the `Payments-API` row rather than leave it excluded.

## Idea for frty2

The same shape fits Assure's inspections and WAWM's shared inbox: clean imperfect records, then
compare this week with last week. For a shared inbox that could mean unanswered messages and
response time per inbox, with the one getting worse at the top.

## How this was built

(Edit this: say which AI tools you used and how.)
