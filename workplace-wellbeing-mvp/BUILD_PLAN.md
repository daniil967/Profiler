# Becoming Workplace Wellbeing MVP - build plan

## Scope

Build a mobile-first employee experience for a six-week workplace wellbeing pilot, plus the smallest secure pilot-admin surface. The employee product is non-clinical and does not expose individual answers to employers.

## Delivery sequence

1. **Foundation:** separate project/repository, static responsive shell, original palette/tree treatment, accessibility baseline and demo-safe local persistence.
2. **Employee journey:** welcome/privacy boundary  10-question Work Balance assessment  five category snapshot  exactly two focus areas  optional private reflections  tree reveal/home.
3. **Practice loop:** deterministic catalog, Reset Now, context/time filtering, text-guided timer, stop/skip, optional feedback and idempotent growth.
4. **Pilot operations:** Supabase Auth (Google + email/password), separate `bw_*` schema, RLS, login counters, last-login metadata, admin-only user list and password-reset Edge Function.
5. **AI adapter:** keep the core deterministic; if enabled later, call ChatGPT only server-side with bounded untrusted input, fixed instructions, structured allow-listed output and deterministic fallback.
6. **Verification:** contract tests, browser scenarios, security review, deployment smoke test, then connect a fresh Supabase project and publish a shareable frontend URL.

## Backend contract

The production browser uses the Supabase publishable key only. Auth owns passwords, Google OAuth and reset links. Employee rows are scoped by `auth.uid()`. Admin user listing returns only account metadata and never assessment answers, free text, practice details or risk labels. A database trigger prevents role escalation. The admin function requires a valid bearer token and verifies the `admin` role server-side before listing users or issuing a reset email.

## Deferred until pilot evidence

Real audio, Arabic localization, organization aggregates, validated burnout outcome measures, wearables, company integrations and a central generative chatbot. These should not be added merely to make the MVP look more complete.

## Release gates

- Run schema in a separate project or separately isolated database namespace; never run it over the existing Becoming tables.
- Configure Google/email providers and redirect URLs.
- Store `OPENAI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` only as Edge Function secrets.
- Add rate limiting/CAPTCHA, verified email policy, deletion/export, retention, backups, monitoring and UAE privacy/legal review before real employee data.
- Test with synthetic data first and suppress any cohort analytics under the agreed minimum sample size (10 is the current working default).

