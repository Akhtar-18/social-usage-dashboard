import { readFileSync } from 'node:fs';
import { cleanRows } from '../shared/usage.js';

const file = new URL('../../data/service-usage.json', import.meta.url);

/** Read once at startup; restart the server after changing the file. */
export const usage = cleanRows(JSON.parse(readFileSync(file, 'utf8')) as unknown[]);
