# Step 27: CI Pipeline

**Task File:** `.specs/tasks/done/implement-science-pups-platform.feature.md`

> The task file moves between `.specs/tasks/{draft,todo,in-progress,done}/` as work progresses; if it is not at this path, resolve it by its filename under `.specs/tasks/`.

**Phase:** Phase 7
**Model:** sonnet
**Agent:** sdd:developer
**Depends on:** `01-scaffold-toolchain`, `20-test-bridge-fixtures`, `21-pwa-offline-updates`
**Parallel with:** `28-deploy-config-headers`
**Note:** None

**Goal:** Commit one GitHub Actions workflow that runs the entire release gate on a clean runner, uploads the immutable production artifact, and deploys only that artifact from `main` using secrets — so no build reaches production without install, typecheck, lint, tests, audits, build, and e2e passing (BR-21, BR-22; CK-51, AD-18, design §14.3).

Author `.github/workflows/ci.yml`:

1. **Triggers and concurrency** — `push` to `main`, `pull_request` targeting `main`, and `workflow_dispatch`; one concurrency group per ref with `cancel-in-progress: true`.
2. **`gate` job (clean runner)** — `actions/checkout`; `actions/setup-node` using `node-version-file: .nvmrc` and npm caching; `npm ci`; `npm run typecheck`; `npm run lint`; `npm test`; `npm run build`; upload `dist/` plus the build stamp as an artifact (`actions/upload-artifact`, retention at least 14 days); `npx playwright install --with-deps chromium`; `npm run build:e2e`; `npm run test:e2e`.
3. **`deploy` job** — `needs: gate`; `if` restricted to `github.ref == 'refs/heads/main'` and `github.event_name == 'push'`; download the exact `dist/` artifact from the gate job (never rebuild); run a pinned Wrangler version (`npx wrangler@<exact version> deploy`) with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` read only from `${{ secrets.* }}`; declare a `production` GitHub environment. No secret may be referenced through a `VITE_*` name.
4. **Job/check naming** — stable names (`gate`, `deploy`) that can be marked required in branch protection; a short comment block in the workflow and a README note state that `main` requires the `gate` check and that `deploy` follows it.
5. **Dependency pins** — add `wrangler` as an exact devDependency in `package.json` (no `^`/`~`) and use the lockfile version in the workflow; do not use `@latest`. `packageManager` and `.nvmrc` from step 01 are the single source for the runner's npm/Node versions.
6. **Caching** — npm cache via `setup-node`; cache Playwright browsers keyed on the lockfile and a Playwright version marker where supported (a documented best-effort cache; the install step remains authoritative).

Add `src/platform/ciWorkflow.test.ts` (read-only; Node `fs`):

- The workflow file exists and parses as text; assert every required command/stage appears in the `gate` job in order: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run build:e2e`, `npm run test:e2e`.
- Assert the artifact upload names `dist` and the deploy job downloads that artifact instead of rebuilding.
- Assert the deploy condition references `refs/heads/main`, that credentials appear only inside `${{ secrets.CLOUDFLARE_API_TOKEN }}` / `${{ secrets.CLOUDFLARE_ACCOUNT_ID }}`, and that no secret name is prefixed `VITE_`.
- Assert the workflow pins a Wrangler version through the lockfile (no `@latest`, no unversioned `wrangler` invocation) and reads Node from `.nvmrc`.
- Assert `package.json` contains an exact `wrangler` devDependency and a `packageManager` field.
- Assert no deploy step runs on `pull_request` and that the deploy job `needs` the gate job.

#### Expected Output

- `.github/workflows/ci.yml`
- `package.json` + `package-lock.json` update: exact `wrangler` devDependency
- `README.md`: short CI/required-checks note under the existing Full gate / Deploy sections
- `src/platform/ciWorkflow.test.ts`

#### Success Criteria

- [X] The committed workflow runs install, typecheck, lint, unit/integration plus all static audits, production build, E2E build, and E2E on a clean runner
- [X] The production `dist/` artifact and build stamp are uploaded once and the deploy job consumes that artifact without rebuilding
- [X] Deploy runs only from `main` after the gate job and uses `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` exclusively from secrets
- [X] No client-visible `VITE_*` value carries a secret
- [X] Wrangler is pinned through the lockfile; no `@latest` or floating invocation exists
- [X] Node is read from `.nvmrc` and npm from `packageManager`
- [X] `ciWorkflow.test.ts` passes and fails when any required stage, the deploy condition, or the secrets-only rule is removed
- [X] `npm test src/platform/ciWorkflow.test.ts` passes

#### Subtasks

- [X] Write `.github/workflows/ci.yml` with the `gate` and `deploy` jobs, caching, artifact hand-off, and the main-only deploy condition
- [X] Pin `wrangler` exactly in `package.json` and regenerate the lockfile
- [X] Add the required-check and deploy note to `README.md`
- [X] Write `src/platform/ciWorkflow.test.ts` for stages, artifact hand-off, deploy condition, secrets, Wrangler pin, and Node/package-manager sources
- [X] Prove the test fails when a required stage or the secrets-only rule is removed, then restore
- [X] Run `npm test src/platform/ciWorkflow.test.ts` and `npm run typecheck`

#### Blockers & Risks

| Type | Item | Impact | Likelihood | Mitigation / Resolution |
|------|------|--------|------------|-------------------------|
| Blocker | Required-check enforcement lives in GitHub branch protection, not in the workflow file | High | High | The workflow names stable `gate`/`deploy` jobs and documents the manual branch-protection setting; the test asserts the file side only, and the step report records the repository setting to apply |
| Risk | E2E in CI is slow or flaky on a shared runner | High | Medium | Cache npm and browsers; run the same suite locally first; keep retries at zero and fix flakiness in the owning spec |
| Risk | Wrangler deploys a rebuilt artifact that differs from the tested one | High | Medium | Upload `dist/` from the gate job and download it in deploy; never run `npm run build` in the deploy job |
| Risk | A secret leaks into a `VITE_*` variable | High | Low | The audit rejects `VITE_*` secret names; README states client values are public |
| Risk | Wrangler version drift changes deploy behavior | Medium | Medium | Pin exactly in `package.json`; the workflow invokes the installed binary, not a floating package |
| Risk | Artifact upload omits the build stamp | Medium | Medium | Upload `dist/` after `npm run build`; the stamp is part of the built output and is verified by step 29 |

#### Implementation Notes

- Workflow: `.github/workflows/ci.yml` with `gate` (12 steps) and `deploy` (5 steps). The only secret references are the `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` env mappings; the file contains no `VITE_*` name.
- Artifact hand-off: the gate uploads `dist/` once as `production-dist` (retention 14 days) after `npm run build`; deploy downloads it into `dist/` and runs no build command. The build stamp is compiled into the uploaded bundle (parent About tab); a stamp file emitted under `dist/` by step 29 would be included automatically because the whole directory is uploaded.
- E2E in the current tree: Playwright specs land in Phase 4, so the gate runs `npm run test:e2e -- --pass-with-no-tests` (verified locally, exit 0). The flag is inert once specs exist.
- Wrangler: exact devDependency `4.169.0` in `package.json` and `package-lock.json`; deploy runs `npx --no-install wrangler@4.169.0 deploy` after `npm ci`, so npx cannot fetch another version. The audit asserts the literal equals the manifest, lockfile, and README version, rejects `@latest`, and allows only one Wrangler invocation.
- Lint on a clean runner sees only tracked source; `.specs/` holds Markdown and its scratch files are gitignored, so no lint ignore change was needed (noted in the workflow comment).
- Failure proofs: temporarily removing `run: npm run lint`, replacing the deploy `if`, and renaming the token secret to a `VITE_`-prefixed name each made the audit fail (1 failed / 8 passed); the file was restored and all 9 tests passed.
- Repository setting to apply (manual, outside the workflow): mark the `gate` check as required in branch protection for `main`, and create a `production` GitHub environment holding the two Cloudflare secrets.
- Verification: `npm test src/platform/ciWorkflow.test.ts` 9/9; `npm run typecheck`, `npm run lint`, `npm run build`, `npm run test:e2e -- --pass-with-no-tests`, and the full `npm test` (784/784) all pass.
- Phase-3 review fix (iteration 2): extracted the duplicated repo-root reader to `src/test/repoFile.ts` (`readRepoFile` plus `readSource` alias) and imported it from the six audit test files; no test title or assertion changed.
