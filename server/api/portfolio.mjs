/** GET /api/portfolio -> profile, about sections, services, assets and the post list. */
import { getDb, loadPortfolio } from '../lib/portfolio.mjs';
import { handler, send } from '../lib/http.mjs';

export default handler(async (req, res) => {
  send(req, res, 200, await loadPortfolio(await getDb()));
});
