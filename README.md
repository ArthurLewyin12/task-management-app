# Carnet, a task manager

My lab phase project "Task Management Application", built with the MERN stack (MongoDB, Express, React, Node.js). Each user has a private list of tasks with a deadline, a priority and a status.

**Live app:** https://task-management-app-chi-navy.vercel.app

![My tasks](docs/tasks.jpg)

## What you can do

- create an account and log in
- add, edit and delete tasks (title, description, deadline, priority, status)
- mark a task as to do, in progress or completed
- see your progress, and the late tasks in red
- filter by status, search in the title and description
- sort by deadline, priority or date of creation

## Project structure

```
api/index.js          Vercel function, gives the requests to Express
server/src/
  app.js              Express app: routes and errors
  db.js               MongoDB connection
  middleware/auth.js  checks the JWT token
  models/             User, Task
  routes/             auth, tasks
client/src/
  context/            AuthContext, keeps the user logged in
  components/         TaskForm, TaskItem
  pages/              Tasks, Login, Register
```

## API

- `POST /api/auth/register` and `POST /api/auth/login` return a token
- `GET /api/auth/me` the logged in user
- `GET /api/tasks` my tasks, with `?status=`, `?search=` and `?sort=deadline|priority|newest`
- `GET /api/tasks/summary` number of tasks per status
- `POST /api/tasks` create a task
- `PATCH /api/tasks/:id` update a task
- `DELETE /api/tasks/:id` delete a task

The task routes need the header `Authorization: Bearer <token>`.

Some choices I made:

- the user id comes from the token and is part of every query, so nobody can read or change the task of someone else. They get a 404
- the deadline is saved as a day (`2026-12-31`) and not as a date with a time, so it doesn't change with the time zone
- MongoDB filters the tasks and Express sorts them, the page only shows the result
- passwords are hashed with bcrypt and never returned

## Run it locally

You need Node.js 20+ and MongoDB.

```bash
npm run install:all
cp server/.env.example server/.env
```

Fill `server/.env`, then start the API and the React app in two terminals:

```bash
npm run dev:server
npm run dev:client
```

Open http://localhost:5173.

## Deploy on Vercel

Import the repository on Vercel and add two environment variables, `MONGO_URI` and `JWT_SECRET`. The rest is in `vercel.json`.

## Tests

I tested the API with 33 checks on a temporary database, all passing: wrong passwords, invalid dates, filters and sorts, and a user trying to change the task of another one. I also used the app in the browser, on desktop and mobile size.
