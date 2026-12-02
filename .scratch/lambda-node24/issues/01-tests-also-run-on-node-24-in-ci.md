# 01: The tests also run on Node 24 in CI

**What to build:** Every pull request and every push to `main` runs the test suite twice in CI: once on the tooling's Node version, as today, and once on Node 24, the version the backend functions are moving to. A green check then says something about the Node version the functions run on. Nothing about the functions, the tooling or the production build changes.

**Spec:** `.scratch/lambda-node24/spec.md`, "Tooling stays on Node 22" and Testing Decisions, seam 3; user stories 7 and 8.

**Blocked by:** None (can start immediately).

**Parallel:** Yes, with 02. Both add a sentence to `CLAUDE.md` and `AGENTS.md`, in different paragraphs.

**Status:** done

- [x] CI runs the test suite on Node 24 as well as on the version the Node version file names, for every pull request and every push to `main`. A failure on either fails the workflow.
- [x] Lint, the format check, the type-check, the build and the synth check still run once, on the Node version file's version.
- [x] The Node version file, the `engines` entry, the production build and `@types/node` are unchanged. No dependency is upgraded and the lockfile is unchanged.
- [x] The test suite passes on Node 24 on this machine (it has Node 24 under `nvm`), with no assertion changed. The Node 24 version used and the number of tests are in this ticket's Comments.
- [x] A test that fails only on Node 24 has its cause fixed, not its assertion, and Comments say what it was. If the cause changes how a function behaves, stop and report it, as the manager runbook's "Stops" says.
- [x] `CLAUDE.md` and `AGENTS.md` say, under Commands, that CI also runs the tests on Node 24 and why, and remain identical. Any other document that describes what CI runs says the same.
- [x] `npm run check` passes.
- [x] Nothing is deployed and nothing in AWS is touched.

## Comments

### Built (worker, 2026-12-01)

- `.github/workflows/ci.yml` gains a second job, "Tests on Node 24" (`test-node-24`): checkout, `setup-node` with `node-version: 24`, `npm ci`, `npm test`. It runs on the same triggers as `check` (every pull request, every push to `main`), and a failing job fails the workflow. The `check` job is unchanged: lint, format check, type-check, tests, build and synth still run once, on `.nvmrc`'s version.
- `.nvmrc`, `engines`, `@types/node`, `amplify.yml` and `package-lock.json` are unchanged.
- `CLAUDE.md` and `AGENTS.md` (Commands) and the README's line on what GitHub runs now say CI also runs the tests on Node 24 and why.

### The suite on Node 24

- Node v24.23.0 (npm 11.21.3), on this machine under `nvm`, after a clean `npm ci` from the unchanged lockfile, as CI does: 47 test files, 1007 tests, all passed. No assertion changed.
- No test failed only on Node 24, so no cause needed fixing.
- npm 11 warns during `npm ci` that six packages' install scripts (esbuild, `@parcel/watcher`, core-js and others) are not covered by `allowScripts`. It is a warning only; the install and the tests succeed.
- `npm run check` passes on Node 22 (v22.23.5).
