# AGENTS.md — Willfort Labs & DevOS Pro Engineering Guidelines

This repository (`willfort-labs`, package `devos-pro-platform`) houses the unified **Willfort Labs** platform:

1. **Willfort Labs (Public Front Face)** — Institutional showcase for applied systems, DeepMinds scientific/technical research, capabilities, and partnerships (`/`, `/solutions`, `/research`, `/partnerships`, `/about`, `/privacy`, `/terms`).
2. **Willfort Academy (Education, Monetization & Talent Engine)** — 6-track catalog, YouTube/video library, hybrid checkout/cohorts, and native authenticated Student LMS (`/academy`, `/academy/[slug]`, `/academy/portal`).
3. **DevOS Pro (Internal Firm OS)** — Private multi-user console for the Founder and team to run R&D delivery, milestones/tasks, publishing, Academy operations, partnerships CRM, and firm revenue (`/admin`).

All human contributors and AI coding agents MUST follow every rule in this document.

---

## 1. Core Stack & Repository Layout

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript (`strict: true`)
- **Styling**: Tailwind CSS v4 + semantic CSS custom properties (`src/app/globals.css`)
- **Database**: MongoDB via Mongoose (`src/lib/db.ts`, `src/models/*`)
- **Auth & RBAC**: Clerk (`@clerk/nextjs`), `src/proxy.ts`, `src/lib/auth.ts` / `src/lib/rbac.ts`
- **Validation**: Zod v4 (`zod`)
- **Media Storage**: Cloudinary (`src/lib/media/storage.ts`)
- **CI/CD & Hosting**: GitHub Actions (`.github/workflows/*`) → Vercel

```text
src/
├── app/
│   ├── (public)/         # Public front face & Willfort Academy routes
│   ├── (auth)/           # Sign-in routes
│   ├── admin/            # DevOS Pro internal firm OS (server-guarded)
│   └── api/              # Route Handlers (public reads, protected writes)
├── components/
│   ├── admin/            # DevOS Pro UI modules
│   ├── cv/               # Founder dossier / shared CV renderer
│   ├── sections/         # Public landing & showcase sections
│   ├── shared/           # Navbar, Footer, PublicLayout, VideoPlayer
│   └── ui/               # Reusable design-system primitives
├── data/                 # Typed fallbacks and static domain metadata
├── hooks/                # Client React hooks
├── lib/                  # DB, auth/RBAC, env, API guards, schemas, media, logging
├── models/               # Mongoose schemas & models
└── proxy.ts              # Clerk middleware & perimeter route matchers
```

---

## 2. Non-Negotiable Git, Branching & CI/CD Rules

### No Backup Files — Ever

- **NEVER** create backup copies of files or folders (`.bak`, `.backup`, `.old`, `.orig`, `*-copy.*`, `*-v1.*`, `backup/`).
- Git branches, commits, and pull requests are the sole history and rollback mechanism.

### Feature-Branch Workflow

- **NEVER** commit or push directly to `main`, `staging`, or `development`.
- Create a focused short-lived branch for every phase or unit of work:
  - `feature/<scope>` — new features, refactors, security hardening, architecture phases.
  - `fix/<scope>` — non-urgent bug fixes.
  - `hotfix/<scope>` — urgent production fixes branched directly from `main`.
- Keep `development` and `staging` synchronized with `main` before branching when long-lived branches have drifted.
- Keep PRs scoped to one cohesive phase or milestone so reviews, CI, and rollbacks stay clean.

### Commits, Hooks & Pipeline Promotion

- Follow **Conventional Commits** enforced by Commitlint (`commitlint.config.cjs`):
  - `feat(<scope>): ...`, `fix(<scope>): ...`, `refactor(<scope>): ...`, `security(<scope>): ...`, `test(<scope>): ...`, `ci(<scope>): ...`, `docs(<scope>): ...`, `chore(<scope>): ...`
- **NEVER** pass `--no-verify` to bypass Husky `pre-commit`, `commit-msg`, or `pre-push` hooks.
- Ship strictly through the **GitHub PR → CI → Merge → CD** pipeline:
  1. Run full local verification on the feature branch.
  2. Open a Pull Request; all CI gates (`lint`, `format:check`, `type-check`, `test`, `build`, security/audit checks) MUST pass.
  3. Merge to `development` → auto-deploys to **Staging** for QA verification.
  4. Promote verified changes via PR to `main` → auto-deploys to **Production**.
- Never deploy manually from a local machine or merge red builds.

---

## 3. Environment & Secrets Hygiene

- **NEVER** read, print, modify, rename, regenerate, or commit real `.env*` files.
- Keep `.env.example`, `docs/ENVIRONMENT.md`, `.github/workflows/*.yml`, and typed runtime validation (`src/lib/env.ts`) strictly synchronized whenever an environment variable is added, renamed, or removed.
- Remove deprecated variables (`MEDIA_STORAGE_DRIVER=local`, unused `RESEND_API_KEY`, etc.) from workflows and docs once retired.
- Never hardcode secrets, tokens, or localhost-only origins (`serverActions.allowedOrigins`) in tracked code.

---

## 4. Security, Auth & API Contract Standards

### Authentication Is Not Authorization

- `src/proxy.ts` (`clerkMiddleware`) verifies authentication at the perimeter, **not** role authorization.
- Every privileged API route (`POST`, `PUT`, `PATCH`, `DELETE`, private `GET`, and `POST /api/media/upload`) MUST explicitly enforce role checks server-side using the centralized RBAC / API guard (`src/lib/rbac.ts`, `src/lib/api-guard.ts`).
- Role matrix (`publicMetadata.role`, with `ADMIN_USER_ID` founder fallback):
  - `founder_admin`: full access to DevOS Pro (`/admin/*`), financial/team/config APIs, and Academy.
  - `team_member`: DevOS Pro projects, tasks, research, Academy, and leads; scoped/read-only on sensitive firm config & revenue.
  - `instructor`: Academy & Research modules + `/academy/portal`; blocked from firm financial/CRM/team settings.
  - `student`: `/academy/portal` and public routes only; **hard-blocked (403)** from `/admin/*` and all DevOS Pro APIs.

### Draft Isolation & Pure Reads

- Public `GET` endpoints — including collection routes **and** `GET /[id]` / `GET /slug/[slug]` — MUST filter `{ published: true }` (or `{ approved: true }` for testimonials) unless the caller is an authorized staff/admin user.
- `GET` routes MUST be side-effect free (never call `Model.create()` inside a `GET` handler).

### Strict Input Validation & Anti-Injection

- **NEVER** pass raw `await req.json()` directly into `Model.create(body)` or `Model.findByIdAndUpdate(id, body)`.
- Every write handler MUST:
  1. Validate the payload with a strict Zod schema in `src/lib/schemas/` that strips unknown fields and rejects MongoDB `$`-prefixed operator keys.
  2. Validate route IDs with `mongoose.isValidObjectId(id)` and return `400` on invalid IDs.
  3. Pass `{ new: true, runValidators: true }` on Mongoose updates.
  4. Validate all stored/rendered external URLs (`liveLink`, `githubLink`, `course.link`, `avatar`, etc.) to `http:` / `https:` schemes only.

### Media Uploads, Rate Limiting & Error Safety

- `POST /api/media/upload` MUST enforce admin/staff authorization, explicit file size limits (e.g., 5 MB images, 25 MB MP4), MIME allowlisting, magic-byte inspection, and sanitized Cloudinary namespaces.
- Public write endpoints (`POST /api/contact`, `POST /api/testimonials`) MUST enforce rate limiting and duplicate/spam protection.
- **NEVER** leak raw `error.message`, `String(error)`, or stack traces in JSON responses. Return clean HTTP statuses (`400`, `401`, `403`, `404`, `429`, `500`) and log structured diagnostics server-side.
- Maintain HTTP security headers in `next.config.ts` (CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, HSTS, `Permissions-Policy`).

---

## 5. Database & Schema Discipline (MongoDB / Mongoose)

- Evolve collections non-destructively: keep legacy optional fields during transitions so existing records never break.
- Keep Mongoose models (`src/models/*`), Zod schemas (`src/lib/schemas/*`), API handlers, and TypeScript UI types in strict lockstep — no silently dropped fields or undefined reads.
- Define explicit compound indexes on every filtered/sorted query path (e.g., `{ published: 1, order: 1 }`, `{ published: 1, createdAt: -1 }`, `{ approved: 1, order: 1 }`, `{ status: 1, createdAt: -1 }`, `{ clerkUserId: 1, courseId: 1 }`).
- Bound collection queries with explicit limits/pagination instead of unbounded `Model.find()` scans.

---

## 6. Frontend, Multi-Theme & UX Standards

- **Canonical Routes**: Use `/solutions`, `/research`, `/academy`, `/academy/portal`, `/partnerships`, `/about`, `/privacy`, `/terms`. Keep permanent `308` redirects in `next.config.ts` for legacy `/projects/*`, `/blog/*`, and `/courses/*` URLs.
- **Multi-Theme System**: Use semantic CSS custom properties keyed by `html[data-theme="light" | "dark"]` (`Light Editorial`, `Dark Lab`, `System`) with zero-FOUC initialization in `src/app/layout.tsx`. Do not introduce new inline styles or legacy `--green` color aliases; migrate touched components to Tailwind v4 + semantic tokens.
- **Client Mutation Resilience**: Every client `fetch()` mutation MUST check `res.ok`, parse errors safely, show inline UI error feedback (never `window.alert()`), and preserve user form input on failure.
- **Error Boundaries & SEO**: Maintain `src/app/error.tsx`, `src/app/global-error.tsx`, `src/app/not-found.tsx`, `src/app/admin/error.tsx`, `src/app/robots.ts`, and `src/app/sitemap.ts`. Never swallow errors in empty `catch {}` blocks.
- **Media Hygiene**: Serve heavy videos/images via Cloudinary/CDN rather than committing multi-megabyte assets into Git; avoid unnecessary `unoptimized` flags on `<Image>`.

---

## 7. Verification Commands & Definition of Done

Run all checks locally before committing or opening a PR:

```bash
npm run lint          # ESLint (0 errors, no eslint-disable / any / @ts-ignore shortcuts)
npm run format:check  # Prettier formatting check
npm run type-check    # TypeScript strict check (tsc --noEmit)
npm test              # Automated unit & API contract tests
npm run build         # Production Next.js build validation
```

### Definition of Done (Every Feature Branch / PR)

- [ ] Created on a dedicated `feature/<scope>` or `fix/<scope>` branch (zero backup files).
- [ ] All new/modified API routes enforce RBAC, Zod validation, ObjectId validation, and safe error responses.
- [ ] Automated tests added or updated covering happy paths and auth/validation failure cases (`400`/`401`/`403`/`404`).
- [ ] `lint`, `format:check`, `type-check`, `test`, and `build` all pass locally and in GitHub Actions.
- [ ] No unintended edits outside the phase scope; docs/env templates updated if behavior or env vars changed.

---

## 8. Phased Execution Protocol for Agents

1. **One Phase per Branch**: Execute a single phase (or clearly bounded sub-PR) per feature branch. Never mix unrelated refactors with security fixes or feature builds.
2. **Audit Before Editing**: Read the target files and existing patterns first; never guess schemas, route contracts, or component props.
3. **Verify Incrementally**: Fix all lint, format, type, and test failures on the branch before reporting completion.
4. **Handoff Cleanly**: Summarize exact files changed, verification command results, and the PR target (`development` for staging verification, then `main` for production). Never push or merge unless explicitly instructed.
