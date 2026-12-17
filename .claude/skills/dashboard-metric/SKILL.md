---
name: dashboard-metric
description: Add or update a dashboard metric while keeping its definition consistent with use-case statuses and Supabase data.
---

# Dashboard metric workflow

1. State the metric definition in plain language, including which statuses count.
2. Read data from the Supabase client using the existing RLS-safe session. Never add a service-role key or bypass RLS.
3. Handle loading, empty, and error states in the same visual style as neighboring metrics.
4. Keep the display accessible: label the number and include units where applicable.
5. Confirm the calculation from the underlying rows. Weekly hours saved totals count only `In use` records.
6. Update this skill or `CLAUDE.md` if the shared conventions change.
