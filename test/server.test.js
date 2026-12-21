import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/server.js';

let server;
let base;

before(async () => {
  server = createApp();
  await new Promise((resolve) => server.listen(0, resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test('POST then GET /api/todos', async () => {
  const created = await fetch(`${base}/api/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Buy milk' }),
  });
  assert.equal(created.status, 201);

  const res = await fetch(`${base}/api/todos`);
  const body = await res.json();
  assert.equal(body.active, 1);
  assert.equal(body.todos[0].title, 'Buy milk');
});

test('PATCH toggles, DELETE removes, unknown id is 404', async () => {
  const { id } = await (await fetch(`${base}/api/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Buy bread' }),
  })).json();

  const toggled = await (await fetch(`${base}/api/todos/${id}`, { method: 'PATCH' })).json();
  assert.equal(toggled.done, true);
  assert.equal((await fetch(`${base}/api/todos/${id}`, { method: 'DELETE' })).status, 204);
  assert.equal((await fetch(`${base}/api/todos/${id}`, { method: 'DELETE' })).status, 404);
});

test('unknown filter is 400', async () => {
  const res = await fetch(`${base}/api/todos?filter=done`);
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: 'Unknown filter: done' });
});

test('GET / serves the page', async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /<h1>Todos<\/h1>/);
});

test('POST with blank title is 400', async () => {
  const res = await fetch(`${base}/api/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: '   ' }),
  });
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { error: 'Title is required' });
});

test('DELETE /api/todos/completed removes done todos', async () => {
  const post = (title) => fetch(`${base}/api/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  }).then((r) => r.json());
  await fetch(`${base}/api/todos/completed`, { method: 'DELETE' });
  const a = await post('Done one');
  await post('Still active');
  await fetch(`${base}/api/todos/${a.id}`, { method: 'PATCH' });

  const res = await fetch(`${base}/api/todos/completed`, { method: 'DELETE' });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { removed: 1 });

  const again = await fetch(`${base}/api/todos/completed`, { method: 'DELETE' });
  assert.equal(again.status, 200);
  assert.deepEqual(await again.json(), { removed: 0 });
  const body = await (await fetch(`${base}/api/todos`)).json();
  assert.ok(body.todos.some((t) => t.title === 'Still active'));
});
