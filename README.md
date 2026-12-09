# CampusFind AI

CampusFind is a privacy-conscious campus lost-and-found workflow combining structured reports, Gemini Vision attributes, explainable matching, ownership verification, and administrator-controlled recovery.

[![Next.js](https://img.shields.io/badge/Next.js-16.5.1-black)](https://nextjs.org/) [![React](https://img.shields.io/badge/React-19-149eca)](https://react.dev/) [![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6)](https://www.typescriptlang.org/) [![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%7C%20Storage-3ecf8e)](https://supabase.com/)

Repository: <https://github.com/garlapati3105-cmd/campusfind-ai>

## Overview

Campus lost-and-found information is often scattered across messaging groups, spreadsheets, and informal posts. CampusFind provides one operational workflow for students and university administrators:

1. A student submits a lost or found report.
2. The report and optional image are stored in Supabase.
3. Gemini extracts structured visual attributes from an image.
4. A deterministic matching service scores compatible lost/found candidates and stores evidence.
5. The eligible lost-item owner starts private ownership verification.
6. An authorized administrator approves or rejects the claim.
7. An administrator records the physical handover.
8. The system stores recovery state and creates user-specific notifications.

The UI includes dashboard overview, reporting, Smart Matches, verification, notifications, agent activity, and an Admin Desk.

## Current implementation status

Implemented:

- Next.js dashboard and reporting flows.
- Supabase-backed reports, matches, claims, notifications, workflow events, and recovery handovers.
- Server-side Gemini Vision integration with structured attributes.
- Explainable deterministic lost/found matching.
- Private Storage bucket and short-lived image access endpoint.
- Server-side token authentication and administrator allowlist.
- Claim ownership checks and user-scoped notification updates.
- Best-effort report and verification rate limits, image signature checks, and orphan-upload cleanup.
- Admin claim review and recovery handover endpoints.

Operational follow-up:

- Execute migration `0005_security_ownership_notifications.sql` in Supabase.
- Execute migration `0006_claim_integrity.sql` in Supabase.
- Configure production Auth, administrator allowlist, Storage policies, and deployment secrets.
- Run controlled live end-to-end tests with non-production records.
- Move recovery multi-table writes into an atomic database RPC before high-volume production use.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Tailwind CSS 4, Lucide React |
| Framework | Next.js 16.5.1 App Router |
| Language | TypeScript |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Storage | Private Supabase Storage |
| Vision AI | Google Gemini via `@google/generative-ai` |
| Deployment target | Google Cloud Run or another Node-compatible host |

## Architecture

```mermaid
flowchart LR
  Browser[React dashboard] --> Routes[Next.js API routes]
  Browser --> Auth[Supabase Auth browser client]
  Routes --> Identity[Supabase Auth getUser]
  Routes --> DB[(Supabase PostgreSQL)]
  Routes --> Storage[(Private Storage bucket)]
  Routes --> Gemini[Gemini Vision API]
  Routes --> Orchestrator[Workflow orchestrator]
  Orchestrator --> DB
  DB --> Dashboard[Live dashboard queries]
```

## Application workflow

```mermaid
flowchart TD
  Lost[Lost report] --> Store[Store report]
  Found[Found report] --> Store
  Store --> Vision[Optional Gemini image analysis]
  Vision --> Match[Deterministic candidate scoring]
  Store --> Match
  Match --> Review[Smart Match pending review]
  Review --> Claim[Eligible owner starts claim]
  Claim --> Verify[Server-side private verification]
  Verify --> UnderReview[Claim enters under_review]
  UnderReview --> Admin{Authorized admin review}
  Admin -->|Reject| Rejected[Claim rejected]
  Admin -->|Approve| Approved[Claim approved]
  Approved --> Handover[Record physical handover]
  Handover --> Recovered[Both reports recovered]
  Recovered --> Notify[User-specific notification]
```

## Project structure

```text
src/
├── app/api/                # Reports, claims, notifications, admin, image access
├── app/auth/               # Sign-in page
├── app/dashboard/          # Dashboard routes
├── components/             # Dashboard, reports, verification, admin, notifications
├── lib/matching-service.ts # Explainable deterministic scoring
├── lib/vision-service.ts   # Server-only Gemini integration
├── lib/workflow-orchestrator.ts
├── lib/supabase/           # Browser, server, admin, and query modules
└── types/                  # Shared CampusFind domain types
supabase/migrations/        # Incremental PostgreSQL migrations
tests/                      # Deterministic unit tests
docs/EVALUATION_EVIDENCE.md # Criterion-by-criterion evidence and limitations
```

## Local setup

```bash
git clone https://github.com/garlapati3105-cmd/campusfind-ai.git
cd campusfind-ai
npm install
copy .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

Run Supabase migrations in this order in the SQL Editor:

```text
supabase/migrations/0001_campusfind_phase2.sql
supabase/migrations/0002_phase3_workflow.sql
supabase/migrations/0003_security_image_access.sql
supabase/migrations/0004_recovery_handover.sql
supabase/migrations/0005_security_ownership_notifications.sql
supabase/migrations/0006_claim_integrity.sql
```

Keep the item-image bucket private. The fifth migration is the latest repository change and must be applied before using user-scoped claims and notifications.

## Environment variables

| Variable | Required | Scope | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Browser/server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Browser | Supabase public client key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes for server workflows | Server only | Privileged server-side Supabase access |
| `SUPABASE_SECRET_KEY` | Alternative | Server only | New Supabase secret-key name |
| `GEMINI_API_KEY` | Yes for image analysis | Server only | Gemini API credential |
| `GEMINI_VISION_MODEL` | Optional | Server only | Vision model; defaults to `gemini-3.5-flash-lite` |
| `SUPABASE_ADMIN_EMAILS` | Yes for admin actions | Server only | Comma-separated administrator allowlist |

Never prefix service credentials or the Gemini key with `NEXT_PUBLIC_`. Never commit `.env.local`.

## Database design

| Table | Purpose |
| --- | --- |
| `campus_item_reports` | Reports, owner, image path, visual attributes, and private clue |
| `smart_matches` | Unique lost/found candidates, score, evidence, and status |
| `ownership_claims` | Claimant, questions, private answer state, and review status |
| `campus_notifications` | User-scoped workflow notifications and read state |
| `agent_workflow_events` | Genuine workflow execution events |
| `recovery_handovers` | Administrator-recorded physical handovers |

```mermaid
erDiagram
  campus_item_reports ||--o{ smart_matches : lost_report
  campus_item_reports ||--o{ smart_matches : found_report
  smart_matches ||--o{ ownership_claims : has
  ownership_claims ||--o| recovery_handovers : results_in
  ownership_claims ||--o{ campus_notifications : generates
  smart_matches ||--o{ campus_notifications : generates
```

## Security and privacy

- Sensitive APIs authenticate bearer tokens server-side with Supabase Auth.
- Report ownership is derived from the authenticated user, not request input.
- Private clues and verification hashes are excluded from browser-facing DTOs.
- Images use a private bucket and authorization-checked short-lived signed URLs.
- Admin actions use a server-side email allowlist.
- Input fields and image type/size are validated before persistence.
- Uploaded images are checked against JPEG, PNG, and WebP file signatures, not only browser MIME values.
- Report and verification endpoints have process-local abuse limits; a shared limiter is still recommended for multi-instance Cloud Run deployments.
- Supabase Row Level Security is enabled on application tables.
- Secrets are excluded from version control.

Known limitation: recovery currently performs several related writes sequentially. A database RPC/transaction should replace that sequence before production scale.

## Validation

```bash
npx tsc --noEmit
npm run lint
npm run build
```

These commands pass after the latest security changes. The repository includes deterministic unit tests; live Supabase/Gemini integration and browser end-to-end tests should still be run with controlled test records before production deployment.

The repository now includes a Vitest unit-test command and GitHub Actions workflow. Run:

```bash
npm test
```

## Cloud Run deployment

The repository includes a multi-stage `Dockerfile`, `.dockerignore`, and `/api/health` endpoint.

1. Build with `npm run build` or build the supplied Dockerfile.
2. Start with `npm run start` (the container listens on Cloud Run's `PORT`).
3. Configure environment variables through Cloud Run or Secret Manager.
4. Configure environment variables through Cloud Run or Secret Manager.
5. Never copy `.env.local` or secrets into the image.
6. Apply and verify all Supabase migrations.
7. Configure Supabase Auth redirect URLs for the deployed domain.

No deployed production URL is claimed by this repository.

## Vercel deployment

Vercel can deploy this repository directly as a Next.js application. The repository includes `vercel.json` with the production build and install commands.

1. Import `https://github.com/garlapati3105-cmd/Findora` into Vercel.
2. Select the `main` branch and keep the detected Next.js framework.
3. Add the variables from `.env.example` in Vercel Project Settings → Environment Variables.
4. Add server-only values to Production, Preview, and Development only where required:
   - `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY`
   - `GEMINI_API_KEY`
   - `GEMINI_VISION_MODEL`
   - `SUPABASE_ADMIN_EMAILS`
5. Add browser-safe values:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Deploy with the default Vercel build settings.
7. In Supabase Auth settings, add the Vercel deployment URL and `/auth` callback path to the allowed redirect URLs.
8. Apply migrations `0001` through `0006` in Supabase before testing report submission, claims, or recovery.
9. Verify `https://<your-vercel-domain>/api/health` returns a JSON health response.

Never add `.env.local`, service-role keys, secret keys, or the Gemini key to the repository. Vercel deployment has not been executed or assigned a URL from this workspace.

## Screenshots

Screenshots are not currently committed because browser capture permission was unavailable during documentation work. Add verified captures to `docs/screenshots/` and reference only those files; do not use fabricated or stale images.

## Future improvements

- Move recovery state changes into an atomic Supabase RPC.
- Add automated unit, integration, and end-to-end test suites.
- Add a production rate limiter backed by a shared store.
- Add audit-log retention and administrator role management.
- Configure and verify Cloud Run health checks and structured logging.

## Contributing

Create a focused branch, preserve the UI and security boundaries, run TypeScript, lint, and build checks, and document migration or environment-variable changes in the pull request.

## License

No license has been selected for this repository yet.

## Acknowledgements

CampusFind uses Next.js, React, TypeScript, Tailwind CSS, Supabase, Google Gemini, and Lucide React.
