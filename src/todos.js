// Todo store: plain functions over an in-memory list, no I/O.

export const FILTERS = ['all', 'active', 'completed'];

export function createStore() {
  let todos = [];
  let nextId = 1;

  return {
    add(title) {
      if (typeof title !== 'string' || !title.trim()) {
        throw new Error('Title is required');
      }
      const todo = { id: nextId++, title: title.trim(), done: false };
      todos.push(todo);
      return todo;
    },

    toggle(id) {
      const todo = todos.find((t) => t.id === id);
      if (!todo) return null;
      todo.done = !todo.done;
      return todo;
    },

    remove(id) {
      const before = todos.length;
      todos = todos.filter((t) => t.id !== id);
      return todos.length < before;
    },

    clearCompleted() {
      const before = todos.length;
      todos = todos.filter((t) => !t.done);
      return before - todos.length;
    },

    list(filter = 'all') {
      if (!FILTERS.includes(filter)) {
        throw new Error(`Unknown filter: ${filter}`);
      }
      if (filter === 'active') return todos.filter((t) => !t.done);
      if (filter === 'completed') return todos.filter((t) => t.done);
      return [...todos];
    },

    activeCount() {
      return todos.filter((t) => !t.done).length;
    },
  };
}
