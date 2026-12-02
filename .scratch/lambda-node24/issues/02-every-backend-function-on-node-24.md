# 02: Every backend function is on Node.js 24

**What to build:** Every Lambda function in the synthesized backend is on Node.js 24: the seven of ours (calendar-commands, send-texts, text-replies, series-top-up, subscription-feed, mcp-server, app-notifications), Amplify's branch linker, and any function added later, with no runtime to set on each. The synth check holds it, for a sandbox and for a branch deploy. Nothing else about any function changes, and nothing is deployed: merging the integration branch is what deploys it, and that is the manager's.

**Spec:** `.scratch/lambda-node24/spec.md`, "One rule over the whole backend", "What changes in AWS, and what does not", "Documents", and Testing Decisions, seams 1, 2 and 4; user stories 1 to 6, 9 to 12, 27 and 31.

**Read first:** the spec, all of it. Then the precedent the spec copies: in the owner's `Podcasts` repository (TinCan), on its `main`, the backend's runtime module (`amplify/runtime/runtime.ts`), its tests beside it, and the one line of the backend definition that applies it. Here, the cost tags tests are the prior art for testing a rule on a made-up stack, and the synth check is where a rule the backend must keep is checked.

**Blocked by:** None (can start immediately).

**Parallel:** Yes, with 01. Both add a sentence to `CLAUDE.md` and `AGENTS.md`, in different paragraphs.

**Status:** ready-for-agent

- [ ] A new backend module holds the backend's Node.js version, 24, and the rule. The backend definition applies it once.
- [ ] At synthesis, every Lambda function whose runtime is a Node.js older than the backend's version is raised to it. Functions in nested stacks are covered, and so are functions made after the rule is applied and functions made as raw resources.
- [ ] A function on that version or a newer Node.js is unchanged. A function on another language is unchanged. Nothing is lowered.
- [ ] Tests assert each of those on the synthesized template of a made-up stack, as the cost tags tests do. They are written first.
- [ ] No function definition names a runtime: the seven lose theirs.
- [ ] `npm run synth` also synthesizes the backend as a branch deploy, with no AWS access. It fails if any Lambda function with a Node.js runtime, in any stack of either synthesis, is older than the backend's version.
- [ ] That check finds the eight functions by name, the seven of ours and the branch linker, and fails if one is missing from the branch deploy's synthesis.
- [ ] The check is seen to fail: with the rule not applied, it fails and names the functions. What it printed is in this ticket's Comments.
- [ ] The synthesized templates of a branch deploy are compared with `main`'s. The only differences are the `Runtime` of the eight functions, from `nodejs22.x` to `nodejs24.x`, and the address of the data stack's template. Every resource keeps its logical ID, the functions' code is unchanged, and the functions already on `nodejs24.x` and the one on `python3.13` are untouched. The comparison is in Comments, with no account ID.
- [ ] The README has a short section on the Node version: that the functions run on Node.js 24 and the tooling on Node 22, on purpose; the one place the backend's version is said; the checks that hold it; how to move to the next version; how to undo the change after a deploy; and the command that asks AWS what is still on an old version.
- [ ] `CLAUDE.md` and `AGENTS.md` gain the convention (no runtime on a function definition, one rule over the backend, the synth check that holds it), list the new check where they describe `npm run synth`, and remain identical.
- [ ] The Susan's Calendar spec's "Node 22 TypeScript Lambdas" is corrected, and the two code comments that name Node 22 stop naming a version. Any other document the change makes wrong is corrected.
- [ ] No dependency is upgraded. The Node version file, the production build and the functions' memory, timeouts, limits, schedules and permissions are unchanged.
- [ ] `npm run check` passes.
- [ ] Nothing is deployed and nothing in AWS is touched: no sandbox, no production check. Those are in the spec's "The manager's checklists".

## Comments
