/** GET /api/posts/:id -> { content: Section[] } of one post. */
import { getDb, loadPost } from '../../lib/portfolio.mjs';
import { handler, send } from '../../lib/http.mjs';

export default handler(async (req, res) => {
  const id = req.query?.id ?? new URL(req.url, 'http://x').pathname.split('/').pop();
  const post = await loadPost(await getDb(), String(id));
  if (post) send(req, res, 200, post);
  else send(req, res, 404, { error: 'Post not found' });
});
