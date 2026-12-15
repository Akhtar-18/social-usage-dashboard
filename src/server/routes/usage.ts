import { Router } from 'express';
import { summarize } from '../../shared/usage.js';
import { usage } from '../data.js';

export const usageRouter = Router();

usageRouter.get('/', (req, res) => {
  const { service } = req.query;
  if (service !== undefined && !usage.rows.some((r) => r.service === service)) {
    res.status(400).json({ error: 'Unknown service' });
    return;
  }
  res.json(summarize(usage.rows, usage.issues, service as string | undefined));
});
