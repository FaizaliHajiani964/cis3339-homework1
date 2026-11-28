# Student Records

CIS 3339 Homework 1. A student management system migrated from plain HTML/JavaScript and a JSON file to **Vue 3 (Composition API) + Express + MongoDB**.

It manages three things:

- **Students**: add, search by name or ID, view, and delete.
- **Courses**: add, list, and delete.
- **Enrollments**: enroll a student in a course and list the students in a course.

The original assignment instructions are kept in [ASSIGNMENT.md](ASSIGNMENT.md).

## Quick start

With MongoDB running locally, run these three commands from the project root:

```bash
npm install
npm run build
npm start
```

Then open **http://localhost:3000** in a browser.

There is no database setup step. The database, its collections, and its indexes are created automatically the first time the server starts.

## Required software

| Software | Version | Notes |
| --- | --- | --- |
| Node.js | 22 LTS or newer recommended (20.19 is the minimum) | Includes npm. Check with `node -v`. |
| MongoDB Community Edition | 4.4 or newer (tested with 8.x) | Must be running locally on the default port, 27017. No username or password. |
| A modern web browser | Current Chrome, Edge, Firefox, or Safari | |

## Environment variables

The server reads its settings from **`backend/.env`**, which is committed to the repository as the assignment requires. It contains no passwords or secrets.

| Variable | Value in this repository | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/cis3339_homework1` | Connection string for the local MongoDB server. `cis3339_homework1` is the database name. |
| `PORT` | `3000` | Port the Express server listens on. |

The frontend needs no environment variables. It calls the API on the same address that served the page.

## Running the application

### 1. Start MongoDB Community Edition

Use the command for your operating system:

| System | Command |
| --- | --- |
| macOS (Homebrew) | `brew services start mongodb-community` (add the version if you installed one, for example `mongodb-community@8.0`) |
| Windows | MongoDB runs as a Windows service and normally starts by itself. If it is stopped, run `net start MongoDB` in an Administrator terminal. |
| Linux | `sudo systemctl start mongod` |

To confirm MongoDB is running:

```bash
mongosh --eval "db.runCommand({ ping: 1 })"
```

### 2. Install dependencies

From the project root:

```bash
npm install
```

The root `package.json` uses npm workspaces, so this one command installs the dependencies for both `backend/` and `frontend/`.

### 3. Build the frontend

```bash
npm run build
```

This compiles the Vue application into `frontend/dist/`.

### 4. Start the server

```bash
npm start
```

The terminal shows:

```
Student Records is running at http://localhost:3000
Connected to MongoDB database "cis3339_homework1".
```

### 5. Open the application

**http://localhost:3000**

Express serves both the built Vue application and the API from this one address. The pages are `/students`, `/courses`, and `/enrollments`; each can be opened or refreshed directly.

Press `Ctrl+C` in the terminal to stop the server. The data stays in MongoDB and is there again the next time you start it.

## Checking the data in MongoDB

Open the database in the MongoDB shell (or connect MongoDB Compass to `mongodb://127.0.0.1:27017` and open `cis3339_homework1`):

```bash
mongosh cis3339_homework1
```

Then list the records:

```
db.students.find()
db.courses.find()
db.enrollments.find()
```

To start again from an empty database:

```bash
mongosh cis3339_homework1 --eval "db.dropDatabase()"
```

Restart the server afterwards so it recreates the collections and indexes.

## Automated API tests (optional)

```bash
npm test
```

This runs 17 checks that follow the assignment's test plan: adding and searching students, duplicate IDs, validation, courses, enrollments, duplicate enrollments, and cascading deletes. The tests use a separate database, `cis3339_homework1_test`, and drop it when they finish, so they never touch the data you entered through the application. MongoDB must be running.

## Development mode (optional)

For live reloading while editing code, use two terminals from the project root:

```bash
npm run dev:server   # Express API on http://localhost:3000, restarts on change
npm run dev:client   # Vite dev server on http://localhost:5173
```

Open http://localhost:5173. Vite forwards `/api` requests to the Express server.

## How it is built

### Project structure

```
.
├── package.json              Root scripts (install, build, start) using npm workspaces
├── ASSIGNMENT.md             The original assignment instructions
├── images/                   Reference screenshots that came with the assignment
├── backend/
│   ├── .env                  MongoDB connection string and port
│   ├── server.js             Entry point: loads .env, starts Express, connects to MongoDB
│   ├── src/
│   │   ├── app.js            Express app: API routes, built frontend, page fallback
│   │   ├── config/db.js      Connection, retry, and automatic collection/index creation
│   │   ├── models/           Mongoose schemas: Student, Course, Enrollment
│   │   ├── routes/           REST endpoints for students, courses, enrollments
│   │   ├── middleware/       Database check (503) and central error handler
│   │   └── utils/            Text clean-up helpers and the HttpError class
│   └── test/api.test.js      API tests (node:test)
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.js           Creates the app with Pinia and Vue Router
        ├── App.vue           Layout: header, routed page, notifications
        ├── router/           Routes: /students, /courses, /enrollments, not found
        ├── stores/           Pinia stores: students, courses, enrollments, notifications
        ├── api/              fetch wrapper and one function per API endpoint
        ├── composables/      useFormErrors, shared by the three forms
        ├── components/       Reusable components (fields, buttons, table, dialog, forms)
        ├── views/            One view per page
        ├── utils/            Validation rules and text formatting
        └── assets/main.css   Design tokens and shared styles
```

### Frontend

- **Vue 3 Composition API** throughout: every component uses `<script setup>` with `ref`, `reactive`, `computed`, `watch`, and `onMounted`. The Options API is not used.
- **Vue Router** (history mode) provides the three pages plus a not-found page.
- **Pinia** holds the state that more than one component needs. For example, the student and course lists are edited on their own pages and also fill the drop-downs on the Enrollments page, and the enrollment form and the course roster share one store so the roster updates as soon as a student is enrolled.
- **Reusable components**: `FormField`, `SelectField`, `BaseButton`, `DataTable`, `StateMessage`, and `ConfirmDialog` are used across all three pages.
- **Feedback**: loading, empty, and error states for every list; validation messages beside each field; confirmation messages after each action; a confirmation dialog before deleting.
- **Responsive and accessible**: the layout becomes a single column on small screens and tables become stacked cards. Every input has a label, errors are linked to their fields, focus is visible and managed after navigation and deletes, and messages are announced to screen readers.

### Backend API

All endpoints return JSON. Errors have the form `{ "error": "message", "fields": { ... } }`.

| Method | Endpoint | Purpose | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/students` | List all students. Add `?search=text` to match name or ID. | 200 | |
| GET | `/api/students/:studentId` | Get one student. | 200 | 404 |
| POST | `/api/students` | Add a student: `name`, `studentId`, `phone`, `zip`. | 201 | 400 invalid, 409 duplicate ID |
| DELETE | `/api/students/:studentId` | Delete a student and their enrollments. | 200 | 404 |
| GET | `/api/courses` | List all courses. | 200 | |
| POST | `/api/courses` | Add a course: `courseId`, `name`. | 201 | 400 invalid, 409 duplicate ID |
| DELETE | `/api/courses/:courseId` | Delete a course and its enrollments. | 200 | 404 |
| GET | `/api/courses/:courseId/students` | List the students enrolled in a course. | 200 | 404 |
| GET | `/api/enrollments` | List all enrollments with student and course details. | 200 | |
| POST | `/api/enrollments` | Enroll a student: `studentId`, `courseId`. | 201 | 400 missing, 404 unknown student or course, 409 already enrolled |
| DELETE | `/api/enrollments/:id` | Remove one enrollment. | 200 | 400, 404 |
| GET | `/api/health` | Server and database status. | 200 | |

While MongoDB is unreachable, the API answers `503` with a clear message and the server keeps trying to reconnect, so it recovers by itself once MongoDB is started.

### Data model and integrity

| Collection | Fields | Rules |
| --- | --- | --- |
| `students` | `studentId`, `name`, `phone`, `zip` | All required and validated. Unique index on `studentId`. |
| `courses` | `courseId`, `name` | Both required and validated. Unique index on `courseId`. |
| `enrollments` | `student` (reference), `course` (reference) | Unique index on the pair, so a student can be in a course only once. |

- An enrollment is created only after the server confirms that both the student and the course exist.
- Deleting a student or a course also deletes the enrollments that refer to it.
- Duplicates are rejected by unique indexes in MongoDB, so the rule holds even when two requests arrive at the same moment.
- IDs are stored in upper case (`cis 3339` and `CIS 3339` are the same course).

## Troubleshooting

| Problem | What to do |
| --- | --- |
| The terminal says "Could not connect to MongoDB". | Start MongoDB (step 1). The server retries every 5 seconds and connects by itself. |
| The page says "The frontend has not been built yet". | Run `npm run build`, then reload the page. |
| "Port 3000 is already in use". | Stop the other program using the port, or change `PORT` in `backend/.env`. |
| `npm install` or `npm run build` fails with an engine or syntax error. | Check `node -v`. Node.js 20.19 or newer is required. |

## AI tool acknowledgment

This project was completed with the help of Claude (Anthropic), as permitted by the assignment. The assignment instructions, starter code, and grading rubric were given to the tool with the request to complete the assignment. The tool wrote the Vue frontend, the Express and MongoDB backend, the tests, and this README, and ran the assignment's test plan against a local MongoDB server.
