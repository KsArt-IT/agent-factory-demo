// HTTP server: JSON API over the todo store + a static page.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createStore } from './todos.js';

const PAGE = fileURLToPath(new URL('../public/index.html', import.meta.url));

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

async function readJson(req) {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

export function createApp(store = createStore()) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const match = url.pathname.match(/^\/api\/todos\/(\d+)$/);

    try {
      if (req.method === 'GET' && url.pathname === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(await readFile(PAGE));
        return;
      }

      if (url.pathname === '/api/todos') {
        if (req.method === 'GET') {
          const filter = url.searchParams.get('filter') ?? 'all';
          return send(res, 200, { todos: store.list(filter), active: store.activeCount() });
        }
        if (req.method === 'POST') {
          const { title } = await readJson(req);
          return send(res, 201, store.add(title));
        }
      }

      if (req.method === 'DELETE' && url.pathname === '/api/todos/completed') {
        return send(res, 200, { removed: store.clearCompleted() });
      }

      if (match) {
        const id = Number(match[1]);
        if (req.method === 'PATCH') {
          const todo = store.toggle(id);
          return todo ? send(res, 200, todo) : send(res, 404, { error: 'Not found' });
        }
        if (req.method === 'DELETE') {
          return store.remove(id) ? send(res, 204) : send(res, 404, { error: 'Not found' });
        }
      }

      send(res, 404, { error: 'Not found' });
    } catch (err) {
      send(res, 400, { error: err.message });
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT ?? 3000);
  createApp().listen(port, () => console.log(`Todo app: http://localhost:${port}`));
}
