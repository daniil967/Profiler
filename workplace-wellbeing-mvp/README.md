# Becoming Workplace Wellbeing MVP

Separate employee-facing MVP for the workplace wellbeing pilot. It does not reuse Becoming's existing tables or records.

## Run locally

```powershell
npm test
npm run serve
```

Open `http://localhost:4173`. The app runs in safe demo mode without credentials. Google and email flows are represented in demo mode; connect Supabase to enable real auth.

## Backend setup

Run `supabase/schema.sql` in a new Supabase project or a new, separately named schema/project owned by the existing Becoming account. The schema creates only `bw_*` tables and never touches the existing Becoming tables. Configure Google and email/password providers in Supabase Auth.

The browser may receive only the Supabase publishable/anon key. Never put the service-role key or ChatGPT key in the browser. Use the Edge Function contract in `supabase/functions/coach-recommendation/index.ts` for any future AI-assisted recommendation; the first MVP uses deterministic catalog selection so the pilot is reliable without an LLM.

## Security decisions

- RLS policies scope employee rows to the authenticated user and admin rows to a server-side admin claim.
- Raw reflections and assessment answers are never returned to the admin list endpoint.
- Organization aggregates are suppressed for cohorts below 10 and are never computed in the client.
- The recommendation function treats all user content as data, uses a fixed system instruction, validates structured output against the approved practice catalog, applies length limits and has a deterministic fallback.
- Prompt injection is not trusted as an authorization mechanism. User text cannot select arbitrary tools, URLs, SQL, policies or practices.
- Passwords are handled by Supabase Auth. Reset links are issued by Auth; the application never sees passwords.

