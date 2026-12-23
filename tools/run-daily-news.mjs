// Starts the daily news run. Kept apart from tools/daily-news.mjs so that file
// can finish loading before the picture stage imports it again.
import { runDailyNews } from './daily-news.mjs';

const picturesOnly = process.argv.includes('--pictures-only') || process.env.PICTURES_ONLY === 'true' || process.env.PICTURES_ONLY === '1';
const result = await runDailyNews({ picturesOnly });
if (result.status === 'exists' || result.status === 'saved' || result.status === 'partial' || result.status === 'markets-only' || result.status === 'quota') process.exit(0);
process.exit(1);
