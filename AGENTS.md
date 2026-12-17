# AI Use-Case Tracker — Codex project guidance

## Stack and commands
- Vite + React + TypeScript + Tailwind CSS.
- Supabase Auth and Postgres. Deploy the frontend to Netlify.
- `npm install`, `npm run dev`, `npm run build`, `npm run preview`.

## Project structure
- `src/components/`: shared layout and controls.
- `src/contexts/`: auth session state.
- `src/lib/`: Supabase client and data access.
- `src/pages/`: login, employee, review, and dashboard screens.
- `supabase/migrations/`: source of truth for database schema, triggers, seed data, and RLS.
- `.agents/skills/`: reusable Codex project workflows. Invoke the dashboard workflow as `$dashboard-metric` when adding or changing a dashboard number.

## Database vocabulary
Use the shared table names `departments`, `profiles`, and `use_cases`. Roles are `employee` and `manager`. Statuses are `Idea`, `Testing`, `In use`, and `Rejected`. Tools are `ChatGPT`, `Claude`, `Copilot`, `Gemini`, and `Other`.

## Rules
- Treat database Row Level Security as the authorization boundary. Never rely on hidden UI controls for security.
- New profiles must receive `employee` role from the database trigger. Never accept role from signup metadata.
- Employees can access only their own use cases and cannot alter `status` or `manager_comment`.
- Managers can read all use cases and update status/comments; manager status is assigned manually in Supabase.
- Use `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for the Supabase client. `VITE_DEMO_MANAGER_EMAIL` and `VITE_DEMO_MANAGER_PASSWORD` are public demo-account details, displayed on the login screen for evaluation. Never use a secret or service-role key in the browser, repository, or Netlify frontend variables.
- Keep `.env` ignored and `.env.example` value-free.
- Put schema changes in new SQL migrations. Do not edit a migration after it has been applied to a shared database.
- Use feature branches and merge through pull requests. Keep `main` deployable.
- Update this file when the stack, structure, commands, or data model changes.
