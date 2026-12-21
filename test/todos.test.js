import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/todos.js';

test('add returns a new active todo with an id', () => {
  const store = createStore();
  const todo = store.add('Buy milk');
  assert.deepEqual(todo, { id: 1, title: 'Buy milk', done: false });
  assert.equal(store.activeCount(), 1);
});

test('toggle marks a todo done and back', () => {
  const store = createStore();
  const { id } = store.add('Buy milk');
  assert.equal(store.toggle(id).done, true);
  assert.equal(store.toggle(id).done, false);
  assert.equal(store.toggle(999), null);
});

test('remove deletes a todo by id', () => {
  const store = createStore();
  const { id } = store.add('Buy milk');
  assert.equal(store.remove(id), true);
  assert.equal(store.remove(id), false);
  assert.deepEqual(store.list(), []);
});

test('list filters by status', () => {
  const store = createStore();
  store.add('Buy milk');
  const bread = store.add('Buy bread');
  store.toggle(bread.id);
  assert.deepEqual(store.list('active').map((t) => t.title), ['Buy milk']);
  assert.deepEqual(store.list('completed').map((t) => t.title), ['Buy bread']);
  assert.equal(store.list('all').length, 2);
  assert.throws(() => store.list('done'), /Unknown filter: done/);
});

test('add rejects empty or whitespace-only title', () => {
  const store = createStore();
  for (const bad of ['', '   ', undefined, null, 5]) {
    assert.throws(() => store.add(bad), { message: 'Title is required' });
  }
  assert.equal(store.list().length, 0);
});

test('add trims the title', () => {
  const store = createStore();
  assert.equal(store.add('  Buy milk  ').title, 'Buy milk');
});

test('clearCompleted removes done todos and returns their count', () => {
  const store = createStore();
  store.add('Buy milk');
  const bread = store.add('Buy bread');
  const eggs = store.add('Buy eggs');
  store.toggle(bread.id);
  store.toggle(eggs.id);
  assert.equal(store.clearCompleted(), 2);
  assert.deepEqual(store.list().map((t) => t.title), ['Buy milk']);
  assert.equal(store.clearCompleted(), 0);
});
