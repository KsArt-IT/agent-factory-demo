# agent-factory-demo

Учебный проект серии «Фабрика AI-агентов: от нуля до конвейера на GitHub»: маленький список задач на Node.js без зависимостей. На нём AI-агенты берут задачи из Issues, делают ветки, коммиты и pull request, ревьюят и исправляют.

## Запуск

Нужен Node.js 22 или новее.

```bash
npm start        # http://localhost:3000 (порт — переменная PORT)
npm test         # тесты на встроенном node:test
```

## Структура

```text
agent-factory-demo/
├── src/
│   ├── todos.js     # логика: add, toggle, remove, list(filter), activeCount
│   └── server.js    # HTTP: страница + JSON API
├── public/
│   └── index.html   # интерфейс без фреймворков
└── test/
    ├── todos.test.js
    └── server.test.js
```

## API

| Метод и путь | Что делает |
|---|---|
| `GET /api/todos?filter=all\|active\|completed` | список и число активных |
| `POST /api/todos` `{ "title": "..." }` | добавить |
| `PATCH /api/todos/:id` | отметить / снять отметку |
| `DELETE /api/todos/:id` | удалить |

Данные хранятся в памяти и пропадают при перезапуске.

## Задачи

Задачи для агентов — в [Issues](../../issues).
