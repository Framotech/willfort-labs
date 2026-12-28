# Git Workflow

See [AGENTS.md](../AGENTS.md) for the complete Willfort Labs & DevOS Pro engineering guidelines.

## Long-Lived Branches

- `main`: production-ready code. Pushes pass quality gates and deploy to production on Vercel.
- `development`: integration branch for active work. Pushes pass quality gates and deploy to staging on Vercel.
- `staging`: release-candidate branch for manual QA and pre-production checks.

## Short-Lived Branches

- `feature/<scope>`: new platform work, security hardening, refactors, UI/theme changes, Academy LMS, and DevOS Pro modules.
- `fix/<scope>`: non-urgent bug fixes.
- `hotfix/<scope>`: urgent production fixes branched directly from `main`.

> Never create manual backup files (`.bak`, `.old`, `*-copy.*`). Git branches and commits are the sole history mechanism.

## Promotion Flow

1. Sync `development` with `main` if drifted, then branch `feature/<scope>` from `development`.
2. Run local checks (`npm run format:check`, `npm run lint`, `npm run type-check`, `npm test`, `npm run build`).
3. Open a pull request. CI runs commitlint, Prettier format check, ESLint, TypeScript type-check, Vitest unit/contract tests, `npm audit`, and production build validation.
4. Merge to `development` → verified staging deployment on Vercel.
5. Promote verified changes via PR to `main` → verified production deployment on Vercel.

## Git Hooks & Commit Rules

- `pre-commit`: runs `lint-staged` (Prettier + ESLint) on staged files.
- `commit-msg`: enforces Conventional Commits via `commitlint`.
- `pre-push`: runs `npm run type-check` and `npm test`.
- Never bypass hooks with `--no-verify`.
