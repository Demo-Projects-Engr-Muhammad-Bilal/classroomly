# Classroomly

Student attendance register and analytics, built with Next.js (App Router, JavaScript), MongoDB/Mongoose, Tailwind CSS, shadcn/ui and Recharts.

Teachers manage the class list, mark daily attendance and view analytics. Students sign in to see their own attendance and rank.

## Run locally

1. Install Node.js 18.17 or later, then run `pnpm install` (or `npm install`).
2. Copy `.env.example` to `.env.local` and fill in:
   - `MONGODB_URI`: your MongoDB Atlas connection string. In Atlas, create a database user and allow your IP under Network Access.
   - `AUTH_SECRET`: a random secret of at least 32 characters.
   - `TEACHER_SIGNUP_CODE`: a private random code of at least 32 characters, used to provision teachers.
3. Run `pnpm dev` and open http://localhost:3000.

## Project structure

```
algorithms/          Merge Sort, Hash Table and Binary Search (the DAA algorithms)
app/                 Pages (/, /attendance, /analytics, /student, /login)
app/api/             Route handlers for auth, students, attendance and analytics
components/
  layout/            App shell, sidebar, page header, brand and theme toggle
  common/            Shared pieces: dialogs, search, alerts, avatars, empty states
  auth/              Sign-in form
  students/          Student table and add/edit dialog
  attendance/        Register controls, summary, list, save bar and dialogs
  analytics/         Summary strip, charts and ranking table
  student/           Student portal overview and history
  ui/                shadcn/ui primitives
context/             React Context providers: session, theme and sidebar
hooks/               Reusable client hooks (chart colours, unsaved-changes warning)
lib/                 Client-safe helpers: dates, formatting, CSV, API client, attendance maths
lib/server/          Server-only helpers: database, auth, HTTP errors, validation
models/              Mongoose models: User, Student, Attendance
scripts/             Algorithm verification and benchmark scripts
docs/                Sprint 3 results and the research paper
```

## Scripts

| Command                     | What it does                                       |
| --------------------------- | -------------------------------------------------- |
| `pnpm dev`                  | Start the dev server                               |
| `pnpm build`                | Production build                                   |
| `pnpm lint`                 | ESLint (Next.js core web vitals rules)             |
| `pnpm format`               | Format the code with Prettier                      |
| `pnpm verify:algorithms`    | Correctness checks for the three algorithms        |
| `pnpm benchmark:algorithms` | Timings against native sort, Map and linear search |

## Features

- **Students** (`/`): add, edit and delete students. The teacher sets each student's initial password.
- **Attendance** (`/attendance`): pick a class and date, mark each student Present or Absent (or press P / A), then save. Future dates are blocked, unsaved changes are protected, and only changed records are sent.
- **Analytics** (`/analytics`): monthly attendance trend, Present/Absent/Not marked totals, class comparison, student ranking and CSV export.
- **Student portal** (`/student`): a student's own attendance rate, rank and recent classes.

The attendance rate is `present records / recorded records × 100`. Unmarked days do not count.

## Algorithms

- `algorithms/mergeSort.js` ranks students in O(n log n) time and O(n) extra space.
- `algorithms/hashTable.js` is a resizing separate-chaining hash table for Student ID lookup (expected amortized O(1), worst O(n)).
- `algorithms/binarySearch.js` finds an ID in an ID-sorted array in O(log n).

Results and complexity analysis are in `docs/SPRINT3_RESULTS.md`; the academic write-up is in `docs/RESEARCH_PAPER.md`.

## Accounts and security

- Public sign-up is disabled; `/signup` redirects to `/login`.
- Sessions use signed, HTTP-only cookies that expire after eight hours. Teacher pages and APIs are protected by role, and students only see their own record.

## Deploy

On Vercel, import the repository and add `MONGODB_URI`, `AUTH_SECRET` and `TEACHER_SIGNUP_CODE` as environment variables. Atlas Network Access must allow the deployed app to connect.
