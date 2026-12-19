# Security and product review

## 1. Does the build address the brief?

Yes for the employee MVP: welcome/privacy notice, 10-question assessment, category means, five-area snapshot, exactly two focus areas, private reflection tags, tree growth, deterministic recommendations, Reset Now, practice timer/text alternative, optional feedback, progress, responsive styling and a basic pilot admin view. Six-week themes, real audio and organization aggregates are intentionally represented as backend-ready scope rather than fabricated pilot functionality.

## 2. Infosec review

- **Authentication:** Supabase Auth owns Google, email/password and password-reset flows; passwords never enter application tables.
- **Authorization:** separate `bw_*` tables, RLS, employee self-access and admin-only list access. The client is never trusted for admin permissions.
- **Privilege protection:** a database trigger rejects self-service role changes, so a user cannot promote their own profile to `admin` through the profile update policy.
- **Data minimization:** no individual assessment/reflection text is returned to the admin list; no manager access to individual data.
- **Separation:** no existing Becoming table or data is reused. The new schema is prefixed and independently reviewable.
- **Integrity:** completion must be idempotent in the production API; all input is validated and bounded; audit logging is included for administrative actions.
- **Deployment:** only publishable Supabase keys may be client-side. Service-role and ChatGPT keys belong in Edge Function secrets.
- **Remaining production gates:** configure a real separate project/schema, set admin claims server-side, add rate limiting/CAPTCHA and email verification, verify backup/retention/deletion procedures, and complete UAE privacy/legal review before real employee data.

## 3. LLM security review

The MVP does **not** make an LLM the primary interface. That avoids unnecessary hallucination and prompt-injection exposure in the pilot. The backend adapter is designed with:

- fixed server-side instructions;
- user content treated as untrusted data, never instructions;
- no arbitrary tools, URLs, SQL or policy actions exposed to the model;
- structured output validation against an allow-list of practice IDs;
- length limits, deterministic fallback and safe support routing;
- no employer-visible raw free text sent to a model without a separate consent/privacy decision;
- server-side key storage only.

Before enabling ChatGPT recommendations, add moderation/safety classification, request and response logging with redaction, rate limits, abuse monitoring, model/version pinning, adversarial prompt-injection tests and human review of safety routes. Never let model output decide access control, a user's risk status, or an employer-visible result.

## Scenarios tested by contract

The test suite checks the ten-question contract, exactly-two focus selection, privacy boundary language, password-reset boundary and admin presence. Browser smoke testing should additionally cover onboarding, reload persistence, Reset Now, practice completion and admin navigation after deployment.

