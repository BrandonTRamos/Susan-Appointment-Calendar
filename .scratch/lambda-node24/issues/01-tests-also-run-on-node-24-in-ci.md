# 01: The tests also run on Node 24 in CI

**What to build:** Every pull request and every push to `main` runs the test suite twice in CI: once on the tooling's Node version, as today, and once on Node 24, the version the backend functions are moving to. A green check then says something about the Node version the functions run on. Nothing about the functions, the tooling or the production build changes.

**Spec:** `.scratch/lambda-node24/spec.md`, "Tooling stays on Node 22" and Testing Decisions, seam 3; user stories 7 and 8.

**Blocked by:** None (can start immediately).

**Parallel:** Yes, with 02. Both add a sentence to `CLAUDE.md` and `AGENTS.md`, in different paragraphs.

**Status:** ready-for-agent

- [ ] CI runs the test suite on Node 24 as well as on the version the Node version file names, for every pull request and every push to `main`. A failure on either fails the workflow.
- [ ] Lint, the format check, the type-check, the build and the synth check still run once, on the Node version file's version.
- [ ] The Node version file, the `engines` entry, the production build and `@types/node` are unchanged. No dependency is upgraded and the lockfile is unchanged.
- [ ] The test suite passes on Node 24 on this machine (it has Node 24 under `nvm`), with no assertion changed. The Node 24 version used and the number of tests are in this ticket's Comments.
- [ ] A test that fails only on Node 24 has its cause fixed, not its assertion, and Comments say what it was. If the cause changes how a function behaves, stop and report it, as the manager runbook's "Stops" says.
- [ ] `CLAUDE.md` and `AGENTS.md` say, under Commands, that CI also runs the tests on Node 24 and why, and remain identical. Any other document that describes what CI runs says the same.
- [ ] `npm run check` passes.
- [ ] Nothing is deployed and nothing in AWS is touched.

## Comments
