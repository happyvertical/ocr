<!-- hv-managed-policy:start revision=2.0.0 sha256=bd76dc0b759c026883bd7ed2348fe19939938f724d762b77262163804e70a686 -->

## Shared development kernel

- Be concise. Load detailed SOP skills only when the task triggers them.
- Read `.agents/project.yaml` and nearest `AGENTS.md` files before work; when `work-happy-cli` is configured, read project SDD, Roadmap, and Facts at task start.
- Claim tracked work before editing (`$claim-issue`: `agent: implementation` + `<!-- hv-claim -->` on GitHub, or fenced `work_items_claim` on Work). Never overlap a live claim. Bundle related small fixes on one branch and pull request (`$implement`).
- Read and edit directly for single-slice tasks; use `$foreman` or subagents mapped via `$HV_CONFIG_DIR/generated/model-targets.yaml` (`fastest`, `balanced`, `advanced`, `smartest`) when fanning out across multiple items or noisy builds.
- Treat local validation as the authoritative quality gate (do not rely on automated forge CI or paid PR review bots, which may be quota-exhausted): run affected build, typecheck, lint, and tests locally (`cluster-test` or `hv-heavy -- CMD` when heavy), syntax-check touched `.github/workflows/*` files, and update affected docs before shipping.
- Run a bounded independent read-only local diff review (`$review-cycle` / `hv-review`, hard cap 2 passes) on behavior-changing changes after local tests pass: Pass 1 reviews `base..HEAD` (`CLEAN` -> ship); if Pass 1 requires code fixes for reachable bugs, security/auth/tenancy flaws, data loss, or contract breaks, commit them in one batch, rerun affected tests, and run 1 delta-only verification pass (`hv-review --verify-fix --base PRE_FIX_SHA --head HEAD --summary "..."`) — no multi-round recall loops.
- Open pull requests ready for review (never draft) via `$ship` with exact local validation commands recorded in the PR body. Watch running repository CI (`hv-watch-pr` or PR monitor) until mergeable — no base conflicts, no unresolved review threads, the repository's required checks green, its required approvals satisfied — or, if automated CI/PR review is quota-exhausted, disabled, or runner-starved, hand off immediately without stalling on the strength of local validation + `hv-review` proof (or report `status: blocked` with a concrete handoff).
- Agents own routine engineering sequencing, branch and stack ordering, and merge order unless the owner explicitly opts in. Merge, deploy, secrets, payments, DNS, and other reserved actions still require their own authorization in the current session, and then only when the repository's own required checks and approvals pass.
- Retire clean, pushed session-owned worktrees with `git worktree remove` and stop session-owned compose stacks (`services:down`) and trial server PIDs at handoff; leave dirty or concurrent sessions' worktrees untouched. Reserve `$disk-cleanup` for explicit storage reclamation.
- Strategy transparency: when strategizing or planning with the owner, never silently filter out options because of an inherited handbook note, budget default, or technical blocker — state the existing constraint in one line and present the unconstrained option alongside it.
- Preserve unrelated work. Never expose or retain secrets. Use repository Hindsight memory for durable, provenance-linked knowledge; do not store transient logs or duplicate canonical docs.
- Shared SOPs and portable skills come from `happyvertical/have-config`. Repositories choose their own technology and may add stricter local rules.

<!-- hv-managed-policy:end -->

# @happyvertical/ocr Agent Notes

## Runtime Positioning

- Treat this package as Node-first. The public package entrypoint is optimized for server-side consumers.
- Do not add direct LLM SDK clients here. LLM-backed OCR should go through `@happyvertical/ai`.
- The checked-in OCR model assets were removed as stale local artifacts; runtime model loading comes from package dependencies such as `@gutenye/ocr-node` and `tesseract.js`.

## Generated API Docs

- API reference docs are generated from public JSDoc with TypeDoc.
- Run `pnpm docs:api` after public API or public comment changes.
- Run `pnpm docs:api:check` before shipping; it regenerates `docs/api/` and fails if the generated docs change.
- Do not edit `docs/api/` by hand.

## Coverage Gate

- Run `pnpm test:coverage` before shipping test or behavior changes.
- Coverage uses Vitest V8 coverage with all source files included.
- Global thresholds are `80/65/80/80` for statements, branches, functions, and lines.

## Publishing

- Releases publish `@happyvertical/ocr` to the public npm registry (`registry.npmjs.org`).
- CI publishing requires the repository `NPM_TOKEN` secret.
- Keep `@happyvertical` package resolution pointed at npmjs unless a package-specific dependency still requires GitHub Packages.
