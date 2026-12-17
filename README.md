# AI Use-Case Tracker

A lightweight workspace for recording where AI helps teams save time. Employees manage their own use cases; managers review submissions and see adoption metrics.

## Stack

- Vite, React, TypeScript, Tailwind CSS
- Supabase Auth and Postgres with Row Level Security
- Netlify hosting

## Local setup

1. Install Node.js 20 or newer.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Set the demo manager credentials after creating that account; these are intentionally displayed on the login page for the grader.
4. Apply the SQL files in `supabase/migrations/` to your Supabase project, in order.
5. Run `npm run dev`.

The frontend uses the Supabase publishable key. The client still checks access through the signed-in user's role and the database RLS policies. Never place a Supabase secret key or legacy service-role key in the repository or a `VITE_` variable.

## Supabase setup

- Apply the migration in `supabase/migrations/`.
- Disable email confirmation for the classroom project.
- Set the Auth Site URL to the deployed Netlify URL.
- Create a manager account by signing up, then change its `profiles.role` to `manager` from the Supabase dashboard.
- Set `VITE_DEMO_MANAGER_EMAIL` and `VITE_DEMO_MANAGER_PASSWORD` so the login page displays the demo sign-in details before submission.

## Deployment

Connect the repository to Netlify. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_DEMO_MANAGER_EMAIL`, and `VITE_DEMO_MANAGER_PASSWORD` in site environment variables. The manager demo credentials are public by design and must only be used for the evaluation account. The `public/_redirects` file supports client-side routes on refresh.

## Project structure

```text
src/                 React application
src/components/      Shared layout and controls
src/contexts/        Auth session state
src/lib/             Supabase client and API helpers
src/pages/           Login, employee, manager, and dashboard screens
supabase/migrations/ Database schema, trigger, seed, and RLS policies
.agents/skills/      Reusable Codex project workflows
```

## Working with Codex

Open the repository root in Codex or its IDE extension. Codex reads `AGENTS.md` for the project conventions. The checked-in skill at `.agents/skills/dashboard-metric/SKILL.md` is available for dashboard metric changes; invoke it with `$dashboard-metric`.
