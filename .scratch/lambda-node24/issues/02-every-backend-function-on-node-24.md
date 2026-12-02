# 02: Every backend function is on Node.js 24

**What to build:** Every Lambda function in the synthesized backend is on Node.js 24: the seven of ours (calendar-commands, send-texts, text-replies, series-top-up, subscription-feed, mcp-server, app-notifications), Amplify's branch linker, and any function added later, with no runtime to set on each. The synth check holds it, for a sandbox and for a branch deploy. Nothing else about any function changes, and nothing is deployed: merging the integration branch is what deploys it, and that is the manager's.

**Spec:** `.scratch/lambda-node24/spec.md`, "One rule over the whole backend", "What changes in AWS, and what does not", "Documents", and Testing Decisions, seams 1, 2 and 4; user stories 1 to 6, 9 to 12, 27 and 31.

**Read first:** the spec, all of it. Then the precedent the spec copies: in the owner's `Podcasts` repository (TinCan), on its `main`, the backend's runtime module (`amplify/runtime/runtime.ts`), its tests beside it, and the one line of the backend definition that applies it. Here, the cost tags tests are the prior art for testing a rule on a made-up stack, and the synth check is where a rule the backend must keep is checked.

**Blocked by:** None (can start immediately).

**Parallel:** Yes, with 01. Both add a sentence to `CLAUDE.md` and `AGENTS.md`, in different paragraphs.

**Status:** done

- [x] A new backend module holds the backend's Node.js version, 24, and the rule. The backend definition applies it once.
- [x] At synthesis, every Lambda function whose runtime is a Node.js older than the backend's version is raised to it. Functions in nested stacks are covered, and so are functions made after the rule is applied and functions made as raw resources.
- [x] A function on that version or a newer Node.js is unchanged. A function on another language is unchanged. Nothing is lowered.
- [x] Tests assert each of those on the synthesized template of a made-up stack, as the cost tags tests do. They are written first.
- [x] No function definition names a runtime: the seven lose theirs.
- [x] `npm run synth` also synthesizes the backend as a branch deploy, with no AWS access. It fails if any Lambda function with a Node.js runtime, in any stack of either synthesis, is older than the backend's version.
- [x] That check finds the eight functions by name, the seven of ours and the branch linker, and fails if one is missing from the branch deploy's synthesis.
- [x] The check is seen to fail: with the rule not applied, it fails and names the functions. What it printed is in this ticket's Comments.
- [x] The synthesized templates of a branch deploy are compared with `main`'s. The only differences are the `Runtime` of the eight functions, from `nodejs22.x` to `nodejs24.x`, and the address of the data stack's template. Every resource keeps its logical ID, the functions' code is unchanged, and the functions already on `nodejs24.x` and the one on `python3.13` are untouched. The comparison is in Comments, with no account ID.
- [x] The README has a short section on the Node version: that the functions run on Node.js 24 and the tooling on Node 22, on purpose; the one place the backend's version is said; the checks that hold it; how to move to the next version; how to undo the change after a deploy; and the command that asks AWS what is still on an old version.
- [x] `CLAUDE.md` and `AGENTS.md` gain the convention (no runtime on a function definition, one rule over the backend, the synth check that holds it), list the new check where they describe `npm run synth`, and remain identical.
- [x] The Susan's Calendar spec's "Node 22 TypeScript Lambdas" is corrected, and the two code comments that name Node 22 stop naming a version. Any other document the change makes wrong is corrected.
- [x] No dependency is upgraded. The Node version file, the production build and the functions' memory, timeouts, limits, schedules and permissions are unchanged.
- [x] `npm run check` passes.
- [x] Nothing is deployed and nothing in AWS is touched: no sandbox, no production check. Those are in the spec's "The manager's checklists".

## Comments

### Built (ticket 02)

- The rule: `amplify/node-version.ts` (`BACKEND_NODE_VERSION = 24`, `raiseNodeVersion`), copied from TinCan's `amplify/runtime/runtime.ts`, applied once in `amplify/backend.ts`. The seven `runtime: 22` lines are gone.
- Its tests: `amplify/node-version.test.ts`, the spec's seven cases on made-up stacks, written first, one slice at a time. The cases for newer Node.js, another language and raw resources failed before the code that makes them pass; the nested-stack and made-later cases passed as soon as written, since a CDK aspect covers both. TinCan's test that holds `.nvmrc` equal to the backend's version is left out, as the spec says. The tests' `describe` has a 30-second timeout: in a full `npm test` on a busy machine, the first synthesis in a worker took over Vitest's usual five seconds. The existing suite's other slow tests (`cost-tags.test.ts`, some screen tests) also timed out once under a load average near 18 from other work on the machine; `npm run check` then passed in full at a lower load.
- The synth check: `scripts/synth.mjs` synthesizes the backend twice, as a sandbox (as before; every older check still reads this one) and as Amplify Hosting's deploy of the main branch (`amplify-backend-type: branch`, `AWS_BRANCH=main`, a made-up app ID and account, no AWS access). It reads `BACKEND_NODE_VERSION` from `amplify/node-version.ts` and adds three checks: that it could read it; that no Node.js function in any stack of either synthesis is older (naming each one that is, with its runtime and which synthesis); and that the branch deploy has the eight functions by logical ID (`calendarcommandslambda`, `sendtextslambda`, `textreplieslambda`, `seriestopuplambda`, `subscriptionfeedlambda`, `mcpserverlambda`, `appnotificationslambda`, `AmplifyBranchLinkerCustomResourceLambda`, each followed by eight hex characters).

### The check seen to fail

With the seven `runtime: 22` lines removed and the rule not applied (the call in `amplify/backend.ts` not yet written), `npm run synth` exited 1 and printed:

```
Backend check failed: every Node.js function in every stack of the sandbox and of the branch deploy is on Node.js 24 or newer; older: calendarcommandslambda61142B16 (nodejs22.x, sandbox), appnotificationslambda4A17ACAD (nodejs22.x, sandbox), mcpserverlambda1B235C35 (nodejs22.x, sandbox), seriestopuplambdaDDF692E7 (nodejs22.x, sandbox), sendtextslambda6990812A (nodejs22.x, sandbox), textreplieslambda65E7033A (nodejs22.x, sandbox), subscriptionfeedlambdaAD57453C (nodejs22.x, sandbox), AmplifyBranchLinkerCustomResourceLambda582AC093 (nodejs22.x, branch deploy), calendarcommandslambda61142B16 (nodejs22.x, branch deploy), appnotificationslambda4A17ACAD (nodejs22.x, branch deploy), mcpserverlambda1B235C35 (nodejs22.x, branch deploy), seriestopuplambdaDDF692E7 (nodejs22.x, branch deploy), sendtextslambda6990812A (nodejs22.x, branch deploy), textreplieslambda65E7033A (nodejs22.x, branch deploy), subscriptionfeedlambdaAD57453C (nodejs22.x, branch deploy).
```

So Amplify's default with no runtime named is also Node.js 22. With the rule applied it printed `Backend synthesized OK.` The missing-function check was also seen to fail: with the rule applied and the second synthesis made a sandbox for one run (so it had no branch linker), it printed:

```
Backend check failed: the branch deploy has its seven functions of ours and the branch linker; missing: AmplifyBranchLinkerCustomResourceLambda.
```

### Template comparison with `main` (seam 4)

`main` at `afe22ac` and this branch were each synthesized as a branch deploy of `main` with the same made-up app ID, account and region, at the same path (this worktree, `main` checked out detached for its run), with no AWS access. A first try with `main` in a separate folder differed also in the functions' source maps, which hold the path of the checkout; the code itself was the same, so both were then built at one path, as Amplify Hosting builds every commit at one path.

- The same 109 files in both, 17 templates.
- Two templates differ, in exactly nine lines:
  - The data stack: the `Runtime` of the seven functions of ours, `nodejs22.x` to `nodejs24.x` (`appnotificationslambda4A17ACAD`, `calendarcommandslambda61142B16`, `mcpserverlambda1B235C35`, `sendtextslambda6990812A`, `seriestopuplambdaDDF692E7`, `subscriptionfeedlambdaAD57453C`, `textreplieslambda65E7033A`).
  - The root stack: the `Runtime` of `AmplifyBranchLinkerCustomResourceLambda582AC093`, `nodejs22.x` to `nodejs24.x`, and the data stack's (`data7552DF31`) `TemplateURL`, which is named after its contents.
- Every resource in every template keeps its logical ID and type.
- All 86 assets are the same, byte for byte, the seven functions' code (`S3Key`) included: no code is uploaded again.
- Untouched: `AmplifyBranchLinkerCustomResourceProviderframeworkonEvent`, `AWS679f53fac002430cb0da5b7982bd2287`, `CustomS3AutoDeleteObjectsCustomResourceProviderHandler` and the table manager's two functions stay `nodejs24.x`; `CustomCDKBucketDeployment…` stays `python3.13`.
- After: 14 functions, 13 on `nodejs24.x` and one on `python3.13`, none on `nodejs22.x`.
- Outside the templates, the cloud assembly's `manifest.json` differs only in the address of the root stack's own template, and `tree.json` (not deployed) in the same eight runtimes and the data stack's address.

### Documents

README "Node versions" (under Hosting) and its `npm run synth` paragraph; `CLAUDE.md` and `AGENTS.md`, the convention and the `npm run synth` description, identical; `.scratch/susans-calendar/spec.md` Foundations; the comments in `src/lib/calendar/subscription.ts` and `src/lib/vapid.ts`. No dependency, lockfile, `.nvmrc`, build or function setting changed. Nothing was deployed and nothing in AWS was read or touched.

### Review fixes

- The synth check now also fails, naming each one, on a Lambda function whose `Runtime` is not a plain name (a CloudFormation expression, or none), which it used to pass over. Seen to fail with `send-texts` given `{"Fn::Sub":"nodejs22.x"}` and `text-replies` no runtime for one run: `Backend check failed: every Lambda function in every stack of the sandbox and of the branch deploy names its runtime plainly, such as nodejs24.x; not: sendtextslambda6990812A ({"Fn::Sub":"nodejs22.x"}, sandbox), textreplieslambda65E7033A (none, sandbox), sendtextslambda6990812A ({"Fn::Sub":"nodejs22.x"}, branch deploy), textreplieslambda65E7033A (none, branch deploy).` On the real backend: `Backend synthesized OK.` The older-version check was seen to fail again through the shared parse.
- `scripts/synth.mjs` imports `BACKEND_NODE_VERSION` and `nodeMajor` (now exported) from `amplify/node-version.ts` through Node's own type stripping (on by default from Node 22.18), in place of a regex over the source and a second runtime-name parse. README and `CLAUDE.md`/`AGENTS.md` say it needs Node 22.18 or newer.
- Each deploy type's environment and CDK context are one entry of `DEPLOYS` in `synth.mjs`.
- `amplify/cost-tags.test.ts`'s `describe` has the same 30-second timeout as `node-version.test.ts`, no assertion changed.
- README "Node versions" says CI also runs the tests on Node 24.
