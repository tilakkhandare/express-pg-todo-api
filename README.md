# Persistent To-Do List API (Express + `pg` + PostgreSQL)

A complete RESTful To-Do List backend built with **Node.js**, **Express**, **`pg` connection pooling**, and **PostgreSQL**, including request payload/parameter validation and a ready-to-import Postman collection.

## Project Structure

```text
express-pg-todo-api/
├── src/
│   ├── app.js
│   ├── db.js
│   ├── server.js
│   ├── middleware/
│   │   └── validation.js
│   └── routes/
│       └── todos.js
├── sql/
│   └── schema.sql
├── postman/
│   └── todo-api.postman_collection.json
├── .env.example
├── package.json
└── README.md
```

## Setup & Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create the PostgreSQL database**
   Open `psql` or your PostgreSQL client and run:
   ```sql
   CREATE DATABASE todo_db;
   ```
   *(The application automatically creates the `todos` table on startup, or you can run `sql/schema.sql` manually.)*

3. **Configure environment variables**
   Copy `.env.example` to `.env` and update your PostgreSQL credentials:
   ```bash
   cp .env.example .env
   ```

4. **Start the server**
   ```bash
   npm start
   ```
   For auto-reload during development (Node 18+):
   ```bash
   npm run dev
   ```

## API Endpoints

- `GET /health` — Health check endpoint
- `GET /api/todos` — List all todos (supports optional query filters `?completed=true|false` and `?priority=low|medium|high`)
- `GET /api/todos/:id` — Fetch a single todo by numeric ID
- `POST /api/todos` — Create a new todo (`title` required; optional `description`, `completed`, `priority`, `due_date`)
- `PUT /api/todos/:id` — Update an existing todo (`title`, `description`, `completed`, `priority`, `due_date`)
- `DELETE /api/todos/:id` — Delete a todo by numeric ID

## Testing with Postman

1. Open **Postman** and click **Import**.
2. Select `postman/todo-api.postman_collection.json`.
3. Run the requests in order (`Create Todo` -> `Get All Todos` -> `Get Todo By ID` -> `Update Todo` -> `Delete Todo`), and test `Validation Error Test` to verify `400 Bad Request` responses.
