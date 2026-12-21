# agent-factory-demo

Todo app on Node.js 22+ without dependencies. Logic in `src/todos.js`, HTTP API in `src/server.js`, page in `public/index.html`.

## Commands
- `npm test` — all tests (node:test); must pass before you finish
- `npm start` — server on http://localhost:3000 (`PORT` to change)

## Workflow
- One task — one branch `claude/issue-<N>-<short-name>` from fresh `main`; never commit to `main`
- Write a failing test that reproduces the bug first, then fix the code
- Report: what changed, which tests were added, the `npm test` output

## Conventions
- ES modules, no dependencies: do not add packages or edit `package.json`
- Store logic stays pure in `src/todos.js`; the server only maps HTTP to store calls
- Errors: throw `Error` with a short message; the server turns it into `400 { "error": "..." }`
- Commit messages: Conventional Commits (`fix: reject empty todo title`)

## Gotchas
- Data is in memory: every test creates its own store or server
- Do not edit `public/` unless the task is about the page
