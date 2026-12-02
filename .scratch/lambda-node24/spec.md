# Spec: Susan's Calendar backend functions on Node.js 24

**Status:** ready-for-agent

Tickets: `issues/01` and `issues/02`. Neither blocks the other. They hold only what can be finished on an integration branch before the merge. Everything after the merge is in "The manager's checklists". See "Order of work".

This spec uses the vocabulary in `CONTEXT.md` (Susan, Admin, Appointment, Series, Reminder, Reply, Alert, Activity update, App notification, Test text, Agent key, Subscription link). It adds no term and changes none. It departs from no ADR.

## Problem Statement

AWS is ending Lambda's support for Node.js 22, and every function Susan's Calendar runs is on it.

| Date            | What happens to a function on Node.js 22                                  |
| --------------- | ------------------------------------------------------------------------- |
| May 30, 2027    | Lambda deprecates the runtime                                             |
| July 29, 2027   | No new function can be created on it                                      |
| August 31, 2027 | No existing function on it can be updated, so no change to one can deploy |

The dates are from AWS's runtime table, read on 2026-12-01. AWS says they may move.

The functions are what send Susan her Reminders. From August 31, 2027 the owner could not deploy a fix to any of them.

### What is on Node.js 22

Expected: 8 functions. Found: 8. Checked on 2026-12-01 against the repository, a local synthesis of the backend, and AWS (us-east-1, read-only, with the credentials on the owner's machine). The manager checked production separately and also found 8, one of them the branch linker (`AmplifyBranchLinkerCustomResourceLambda`) in the `main` branch's stack.

Production is the Amplify app `Susan-Appointment-Calendar`, id `d3o9xocds2v1sa`, branch `main`. It has 14 Lambda functions:

| Function                                    | Whose     | Runtime today | In scope |
| ------------------------------------------- | --------- | ------------- | -------- |
| calendar-commands                           | ours      | nodejs22.x    | yes      |
| send-texts (the scheduled run)              | ours      | nodejs22.x    | yes      |
| text-replies (the reply address)            | ours      | nodejs22.x    | yes      |
| series-top-up                               | ours      | nodejs22.x    | yes      |
| subscription-feed                           | ours      | nodejs22.x    | yes      |
| mcp-server                                  | ours      | nodejs22.x    | yes      |
| app-notifications                           | ours      | nodejs22.x    | yes      |
| the branch linker                           | Amplify's | nodejs22.x    | yes      |
| the branch linker's provider                | the CDK's | nodejs24.x    | no       |
| the table manager (two functions)           | Amplify's | nodejs24.x    | no       |
| the bucket auto-delete provider             | the CDK's | nodejs24.x    | no       |
| the custom resource provider (`AWS679f53…`) | the CDK's | nodejs24.x    | no       |
| the bucket deployment                       | the CDK's | python3.13    | no       |

All 14 are x86_64. None has a published version or an alias. Three have a public address (a function URL): the subscription feed, the MCP server and the reply address.

### Discrepancies

1. **The repository names seven functions; AWS has eight on Node.js 22.** The eighth is Amplify's branch linker. Nothing in the repository defines it. Amplify makes it for every branch deploy and fixes its runtime at Node.js 22 inside `@aws-amplify/backend` 1.25.1, which is the installed release and the latest. No upgrade moves it. AWS has confirmed to the owner that each of his six production apps has one such function in its count.
2. **The synth check cannot see the eighth today.** `npm run synth` synthesizes the backend as a sandbox, and a sandbox has no branch linker. A synthesis as a branch deploy has one, and runs with no AWS access (tried on 2026-12-01).
3. **Each of the seven function definitions says `runtime: 22`.** So does the sibling app Wellbeing's. This is where the runtime was chosen, and it is what this work removes.
4. **Documents that say the functions run on Node.js 22.** The Susan's Calendar spec says "Node 22 TypeScript Lambdas" under Foundations. Two code comments say Web Crypto is something "the browser and Node 22 both have". The README and `CLAUDE.md`/`AGENTS.md` say "Node 22" of the tooling, which stays true.
5. **Nothing differs in the functions' settings.** Memory, timeout, architecture and the limit on runs at once are the same in AWS as in the repository, for all seven.
6. **There is no sandbox of Susan's Calendar in the account.** So nothing else of this app is on Node.js 22.
7. **Nothing watches the functions for failures.** The backend has no alarm. An Alert is raised by the scheduled run, so a scheduled run that cannot start raises none. This is not new, but it shapes how the change is checked. See "Deploying".
8. **The runbook says the owner merges, one pull request per ticket; for this work the manager merges one integration branch.** See "Who builds, who merges, who checks".

## Solution

Every Lambda function in Susan's Calendar's backend runs on Node.js 24: the seven of ours, Amplify's branch linker, and any function added later.

Nothing changes for Susan or for an Admin. Reminders, Replies, Alerts, App notifications, the Subscription link and the MCP server work as before, at the same addresses. The owner sees no difference, except that AWS stops listing this app's functions.

Only the Lambda runtime moves. The owner's machine, CI and the production build stay on Node 22.

Lambda supports Node.js 24 until April 30, 2028 (AWS's forecast). Moving to the next version later is one edit.

## User Stories

1. As the owner, I want the functions that text Susan on a runtime Lambda supports, so that they stay patched after May 30, 2027.
2. As the owner, I want to stay able to deploy a change to any function after August 31, 2027, so that I can still fix Susan's Calendar.
3. As the owner, I want Amplify's branch linker moved too, so that AWS has nothing of this app's left to list.
4. As the owner, I want the count checked against AWS before the work starts, so that "all eight" means the eight AWS sees.
5. As the owner, I want a function added later to be on the right runtime without anyone remembering, so that this does not quietly come back.
6. As the owner, I want only the Lambda runtime to change, so that the work is small and easy to undo.
7. As the owner, I want my machine, CI and the production build left on Node 22, so that this change cannot break a build.
8. As the owner, I want the tests also run on Node 24, so that a green check says something about the Node version the functions run on.
9. As the owner, I want a check that fails when any function in the synthesized backend is on an older Node.js, so that a regression is caught before a deploy.
10. As the owner, I want that check to see the branch linker, so that the function no file of mine defines is covered too.
11. As the owner, I want every function to keep its name, its role, its settings and its public address, so that nothing that points at one breaks.
12. As the owner, I want the functions already on Node.js 24, and the one on Python, left exactly as they are, so that the change touches only what it must.
13. As Susan, I want my Reminders to keep arriving at the right time through the change, so that I do not miss an Appointment.
14. As Susan, I want a text I send back to be handled as before, so that the change costs me nothing.
15. As an Admin, I want Alerts, Activity updates and passed-on Replies to keep reaching me, so that I still know when something needs me.
16. As an Admin, I want my calendar app's Subscription link to keep working at the same address, so that I do not have to subscribe again.
17. As an Admin, I want my AI agent's Agent key and the MCP server's address to keep working, so that I do not have to reconnect it.
18. As an Admin, I want App notifications to keep arriving on the devices I turned them on for, so that I do not have to turn them on again.
19. As the owner, I want the change proven on Node.js 24 before production, so that a function that cannot start is found where it harms nobody.
20. As the owner, I want a failed deploy to leave the functions on Node.js 22, so that a bad deploy costs nothing.
21. As the owner, I want to know how to undo the change after a good deploy, so that I can go back if a function misbehaves.
22. As the owner, I want the scheduled run seen to run on Node.js 24 within minutes of the deploy, so that a run that cannot start is noticed before a Reminder is due.
23. As the owner, I want the result checked against AWS itself after the deploy, so that "done" means AWS agrees.
24. As the owner, I want to be told what the change costs, so that there is no surprise on the bill.
25. As the owner, I want the checks only I can do, on real phones, left to the end and listed, so that I do them once.
26. As the owner, I want to be told what is still on Node.js 22 in my account and belongs to other apps, so that I am not surprised when AWS's reminders continue.
27. As the owner, I want the README to say which Node.js the functions run on and how to move to the next one, so that the next such notice takes an hour.
28. As the manager, I want the tickets to hold only what an agent can finish on an integration branch, so that building is never left waiting on a deploy or on a person.
29. As the manager, I want everything that happens after the merge written as checklists I own, so that I know what is left when the tickets are done.
30. As the manager, I want to know that the one merge deploys to production, so that I choose when it happens.
31. As an agent adding a backend function, I want no runtime to choose, so that I cannot choose wrong.
32. As an agent taking a ticket, I want the open questions answered or given a default, so that I can finish without stopping.

## Implementation Decisions

### One rule over the whole backend

The backend's Node.js version is one rule, not a setting on each function. This is the approach TinCan (the owner's Podcasts repository) built and deployed on 2026-12-01, where it moved nine functions and that app's branch linker to `nodejs24.x`. Copy it; the manager supplied it as the precedent.

- A new backend module holds the backend's Node.js version, 24, and one function that applies the rule. The backend definition calls it once.
- At synthesis, every Lambda function in the backend whose runtime is a Node.js older than the backend's version is raised to it. This covers functions in nested stacks, functions made after the rule is applied (Amplify makes its branch linker then), and functions made as raw resources, as the CDK makes its own.
- A function already on that version or a newer one is left alone. So is a function on another language. Nothing is ever lowered.
- No function definition names a runtime. The seven lose their `runtime: 22`.
- When Amplify's own default and its branch linker catch up, the rule finds nothing to do. It needs no removing.

Why not the narrower ways:

- `runtime: 24` on each definition is Amplify's documented way, but it cannot reach the branch linker, and an eighth function that left it out would silently get Node.js 22. It would also bundle the seven for Node.js 24 where today they are bundled for Node.js 22, a second change the precedent did not prove.
- Overriding only the branch linker, found by Amplify's internal name for it, breaks silently if Amplify renames it.

One consequence, accepted, as in TinCan: Amplify still bundles our functions as if for Node.js 22, and they run on 24. Code built for an older Node.js runs on a newer one.

### What changes in AWS, and what does not

Tried on 2026-12-01 with a throwaway copy of the rule, by comparing the synthesized templates before and after, for a branch deploy:

- Exactly eight properties change: the `Runtime` of the eight functions, from `nodejs22.x` to `nodejs24.x`.
- One more line changes because of them: the address of the data stack's template, which is named after its contents.
- Every resource keeps its logical ID. The functions' code is the same, byte for byte, so no code is uploaded again.
- The existing synth check and the backend's type-check pass with the rule in place.

So the deploy is a change of configuration to eight existing functions, in place, in two stacks: the root stack (the branch linker) and the data stack (the seven). Nothing is created, replaced or deleted. Each function keeps its name, ARN, role, permissions, environment, memory, timeout, architecture, schedule, limit on runs at once, log group and public address. The reply address that every text names does not change.

After the deploy the 14 functions are: 13 on `nodejs24.x`, one on `python3.13`, none on `nodejs22.x`.

### No handler changes are expected

- Every handler is an async function in an ES module and takes no callback (checked 2026-12-01). TinCan's spec records, from memory of AWS's launch notice, that Lambda's Node.js 24 runtime dropped callback-style handlers. AWS's runtime pages, read on 2026-12-01, do not say so either way. It does not apply here.
- Node.js 24 runs on the same operating system as Node.js 22 (Amazon Linux 2023), and handles extra CA certificates the same way.
- The functions carry their own copy of the AWS SDK, so the copy built into the runtime does not matter.
- The backend's code uses Web Crypto, HMAC, `fetch` and `Intl` date formatting. All are in both versions. The existing tests cover them, which is why they are also run on Node 24.

### Tooling stays on Node 22

The owner's decision: the Lambda runtime only. The Node version file, CI, the production build and `@types/node` stay as they are. So nothing holds the tooling's version and the backend's version equal, as TinCan's test does; here they differ on purpose, and the README says so.

To keep "tests pass" meaningful for the functions, CI runs the test suite a second time on Node 24. Nothing else in CI changes, and the deploy's own test run stays on Node 22.

### Deploying

The existing pipeline, unchanged: a push to `main` starts an Amplify Hosting job, which installs, runs the tests, deploys the backend with CloudFormation, then builds and publishes the app. Recent jobs take about five and a half minutes.

- **Merging the integration branch deploys the change to production.** There is no separate release step and no other environment.
- **That merge commit must not end with `[skip-cd]`.** That marker makes Amplify Hosting skip the job, and the functions would stay on Node.js 22. A merge that changes only documents, such as this spec or a ticket file, should end with `[skip-cd]`, so that it does not redeploy production for nothing.
- **If the tests fail**, the job stops before anything changes.
- **If the deploy fails**, CloudFormation rolls back and the functions stay on Node.js 22. The published app stays as it was.
- **The scheduled run keeps running through the deploy.** A change of runtime does not take a function away while it is applied. Each function then starts once from cold.
- **When to merge is the manager's choice.** Nothing watches the functions (discrepancy 7). So the merge should be made when someone will check the scheduled run in the minutes after it, and not left to deploy unattended.

Proving it before production is possible with a sandbox: the integration branch is deployed to one, the runtimes are read back from AWS, one function that only reads is invoked there, and the sandbox is deleted. A sandbox has no Textbelt key, so it sends no text. It has no branch linker either, so production is where that one is seen to move. It deploys to AWS, so it is not a ticket: it is the manager's, under "Before the merge".

### Rolling back

- **A failed deploy rolls itself back.** Nothing to do but read why.
- **After a good deploy**, revert the merge commit on `main` through a pull request. The pipeline deploys it, and the eight functions go back to `nodejs22.x` in place, about five and a half minutes after the merge. The revert's merge commit must not end with `[skip-cd]`.
- The owner can instead redeploy the last good job from the Amplify console, which builds and deploys that commit again.
- Do not change a function's runtime by hand in the Lambda console or with the CLI. CloudFormation would not know, and the next deploy would not put it right.
- Going back to Node.js 22 stops being possible on August 31, 2027.

### Who builds, who merges, who checks

The owner's decisions, given with the request for this spec on 2026-12-01:

- The whole spec is built on one integration branch by `/implement-spec`, ticket by ticket. No ticket waits on a deploy, on AWS or on a person.
- The manager merges that branch into `main`, once. That one merge is the production deploy.
- The manager owns every check after the merge, and defers the ones only the owner can do.

This differs from the manager runbook, whose settings table says the owner merges, one pull request per ticket. That table is the owner's to edit and this spec does not change it. The runbook's gate still applies to the integration branch before it is merged.

### Cost

No change is expected.

- Lambda charges for requests and for time at a memory size and architecture. None of those changes, and the runtime is not part of the price.
- No resource is added, replaced or removed, so nothing new is billed and no data moves.
- Run time may shift a little either way on a new Node.js. The scheduled run is the only function that runs often: 1,440 runs a day, 324 ms on average over the 24 hours to 2026-12-01, with no errors. The check after the deploy compares that figure. A difference of tens of milliseconds is cents a month at most.
- A sandbox proof, if the manager runs one, is a second small backend for under an hour: cents, and it is deleted.
- CI runs the tests once more on each pull request: about a minute of GitHub Actions time.

### Documents

Each is corrected in the ticket whose change makes it wrong, as `CLAUDE.md` requires.

- The README says the functions run on Node.js 24 and the tooling on Node 22, in a short section on the Node version: the one place the backend's version is said, the checks that hold it, how to move to the next version, how to undo it, and the command that asks AWS what is still on an old one.
- `CLAUDE.md` and `AGENTS.md`, kept identical, gain the convention: no runtime on a function definition, one rule, and the synth check that holds it.
- The Susan's Calendar spec's "Node 22 TypeScript Lambdas" is corrected.
- The two code comments that name Node 22 stop naming a version.
- `CONTEXT.md` and the ADRs need no change. No ADR is written: the decision is one edit to reverse.

## Testing Decisions

A good test here asserts what a deploy would make, or what AWS says is running, and not how the rule is written. The manager has approved these seams: the existing test seams, plus checks on the synthesized backend and on the deployed functions' metadata. No new seam is added.

Seams 1 to 4 are the tickets' and run on the integration branch. Seams 5 and 6 come after the merge and are the manager's.

**1. The rule, at the synthesized template of a made-up stack.** Build a small stack, apply the rule, read the template. Prior art: the cost tags tests in this repository, which do exactly this for the root and nested stacks, and TinCan's tests of the same rule. Cases:

- a function on Node.js 22 comes out on Node.js 24
- a function on Node.js 24 is unchanged
- a function on a newer Node.js is unchanged
- a function on another language is unchanged
- a function made as a raw resource is covered, and one on another language beside it is unchanged
- a function in a nested stack is covered
- a function made after the rule was applied is covered

**2. The real backend, at the synth check.** `npm run synth` is the existing seam for a rule the backend must keep, and it is part of the gate, CI and so every pull request. It gains one check:

- The backend is also synthesized as a branch deploy, which is the only kind that has the branch linker. It needs no AWS access.
- Every Lambda function with a Node.js runtime, in every stack of both syntheses, is on the backend's version.
- The check finds the eight functions of this spec by name, and fails if one is missing, so that it cannot pass by looking at nothing.

**3. The existing suites, unchanged, on Node 22 and on Node 24.** No assertion changes. A test that fails only on Node 24 is a finding: fix the cause, and say so in the pull request. This covers the calendar core and every handler through the seams they are already tested at.

**4. The templates, once, by comparison.** On the integration branch, the synthesized templates of a branch deploy are compared with `main`'s. The only differences are the eight runtimes and the data stack's template address. The comparison is recorded in the ticket, not kept as a test. It needs no AWS access.

**5. The deployed functions, read from AWS.** Read-only, with the credentials on the owner's machine, in production after the merge. The manager's: "After the merge". An account ID is never written into this spec, a ticket or a pull request.

**6. The owner's checks on real devices, last.** Deferred by the owner's decision: "Deferred: only the owner can do these".

Not tested: a function's start-up on Node.js 24 inside a unit test. The first runs in production cover it, and a sandbox proof beforehand if the manager runs one.

## Out of Scope

- **The tooling.** The Node version file, CI's main run, the production build, `@types/node` and the README's "Needs Node 22" all stay.
- **Upgrading any dependency**, Amplify and the CDK included. No release of Amplify moves the branch linker.
- **Node.js 26.** See "Further Notes".
- **The functions' memory, timeouts, architecture, limits, schedules or permissions.**
- **Alarms on the functions.** Their absence is noted, not fixed here.
- **Any change to what the app does**, or to a screen.
- **The owner's other apps.** Five more production apps in the account have functions on Node.js 22, and each is its own repository. AWS keeps sending reminders until they have moved too.
- **Going live with real texts** (Susan's Calendar ticket 18), which is the owner's and is not done.
- **Editing the manager runbook's settings.**

## Order of work

The tickets are these two and no more, because these are all an agent can finish on the integration branch:

- **01: The tests also run on Node 24 in CI.** Nothing about the functions changes. Anything Node 24 breaks in the code is found here, apart from the runtime change.
- **02: Every backend function is on Node.js 24.** The rule, its tests, the synth check, the template comparison and the documents.

Neither blocks the other: each can be built and checked alone, and both can be built at once. They land on one integration branch and are merged together.

Then the manager merges the integration branch, and works through the checklists below. None of them is a ticket.

## The manager's checklists

### Before the merge

- [ ] Both tickets read `Status: done`, and the integration branch passes the runbook's gate, `npm run check` included
- [ ] CI is green on the integration branch, on Node 22 and on Node 24
- [ ] The template comparison in ticket 02 shows eight runtimes changed, the data stack's template address, and nothing else
- [ ] The "before" listing of production's 14 functions is taken (name, runtime, memory, timeout, architecture, limit on runs at once, public address), with no account ID
- [ ] Optional, recommended: a sandbox proof. Deploy the integration branch to a sandbox (`npx ampx sandbox --once`), list its functions' runtimes (none on `nodejs22.x`), invoke the subscription feed's function with an unknown link (it answers, and does not fail to start), then delete the sandbox (`npx ampx sandbox delete`). It spends cents and uses the owner's AWS credentials
- [ ] The moment is chosen: someone will watch the scheduled run for the fifteen minutes after the deploy

### The merge

- [ ] The integration branch is merged into `main`, with a merge commit that does not end with `[skip-cd]`
- [ ] The Amplify job for that commit reads `SUCCEED`. If it reads `FAILED`, the functions are still on Node.js 22: read why, and stop here

### After the merge

How each is read is in "Verifying against AWS". All of it is read-only.

- [ ] Production's 14 functions are 13 on `nodejs24.x` and one on `python3.13`. None is on `nodejs22.x`
- [ ] AWS's own count of functions on Node.js 22 lists none of this app's
- [ ] Each of the eight reads `Active` and `Successful`, with the same name, memory, timeout, architecture, limit on runs at once and public address as in the "before" listing
- [ ] The root stack and the data stack read `UPDATE_COMPLETE`, and their events show the eight functions updated and nothing created, replaced or deleted
- [ ] In the fifteen minutes after the deploy, the scheduled run ran about once a minute with no errors, and its newest log stream starts on `nodejs:24`
- [ ] The next day: the Series top-up has run at 8:00 UTC with no error, and the scheduled run's average duration over 24 hours is close to 324 ms
- [ ] For each of the other five of ours, whether it has been invoked since the deploy and whether it errored. One not yet invoked is listed as not yet exercised
- [ ] If a function errors on Node.js 24 and the cause is not plain, roll back by "Rolling back", then open a ticket in this feature
- [ ] The owner is told what in the account is still on Node.js 22 and belongs to his other apps, so that AWS's continuing reminders are no surprise
- [ ] This spec's status line is set to `done` and the results are written under a `## Comments` heading at its foot, in a commit that ends with `[skip-cd]`

### Deferred: only the owner can do these

On real phones, signed in, after the deploy. They hold nothing up.

- [ ] An Appointment is added and changed from a phone, and an Admin gets the Activity update as an App notification
- [ ] App notifications are turned off and on again on one device
- [ ] The Test text from Settings arrives, and its status reaches "delivered". This spends one text's credit
- [ ] A text sent back from the phone in Settings shows as a Reply and gets the automatic answer
- [ ] A calendar app refreshes its Subscription link
- [ ] An AI agent with an Agent key reads the calendar through the MCP server

## Further Notes

### Questions for the manager

Each has a default this spec already follows, so that the tickets can be cut and built. Any is cheap to change.

1. **Should CI run the tests on Node 24 as well?** It is a change to CI, which "Lambda runtime only" could be read to exclude. Default: yes, as ticket 01. If the answer is no, mark ticket 01 `wontfix`; ticket 02 does not depend on it. Then no test runs on the functions' Node.js version.
2. **Will the manager run the sandbox proof?** It is under "Before the merge" as optional. The runbook stops for anything that spends money or needs a credential, so no ticket does it. The credentials on the owner's machine work, the cost is cents, and TinCan did it this way. Recommended: yes. Without it, the first time the functions start on Node.js 24 is in production.
3. **Should this deploy before Susan's Calendar goes live with real texts?** Ticket 18 is not done, so real texts may still go only to the owner's phone, and a bad deploy would cost Susan nothing. Default: this work neither waits for nor blocks ticket 18; the manager picks the moment.

### Decided without discussion

Made on the owner's behalf while writing this, from the repository and the precedent.

- Node.js 24, not 26.
- One rule over the backend, as in TinCan, with no runtime on any function definition.
- The synth check also synthesizes a branch deploy, to see the branch linker.
- No test holds the tooling's version and the backend's equal, since here they differ on purpose.
- No ADR.
- The other five apps are left alone.
- The sandbox proof is the manager's and optional, not a ticket's.
- Two tickets with no edge between them. Building the CI run first would show which half broke something, but both merge together, so the order would gate nothing.

### Verifying against AWS

All read-only, us-east-1, the only region with any functions. This app's production functions are the ones whose names start `amplify-d3o9xocds2v1sa-`; a sandbox's start `amplify-susanscalendar-`.

The deploy, by its Amplify job:

```sh
aws amplify list-jobs --app-id d3o9xocds2v1sa --branch-name main --max-items 3
```

The job for the merge commit reads `SUCCEED`.

Every function and its runtime:

```sh
aws lambda list-functions --region us-east-1 --output table \
  --query "Functions[?starts_with(FunctionName, 'amplify-d3o9xocds2v1sa-')].[FunctionName, Runtime, LastModified]"
```

Expect 14 rows: 13 `nodejs24.x`, one `python3.13`, no `nodejs22.x`.

What AWS still counts on Node.js 22, the way its notice counts it:

```sh
aws lambda list-functions --region us-east-1 --function-version ALL --output text \
  --query "Functions[?Runtime=='nodejs22.x'].FunctionName"
```

Expect no name starting `amplify-d3o9xocds2v1sa-`. On 2026-12-01 this listed 40 functions in the account, 8 of them this app's. The 32 that remain belong to the other apps. Ask for `FunctionName`, not `FunctionArn`: an ARN holds the account ID.

For each of the eight, that only the runtime moved:

```sh
aws lambda get-function-configuration --function-name <name> \
  --query "[Runtime, State, LastUpdateStatus, MemorySize, Timeout, Architectures[0], RuntimeVersionConfig.RuntimeVersionArn]"
```

Expect `nodejs24.x`, `Active`, `Successful`, and the memory, timeout and architecture recorded before the merge. The name is the same as before, and so are the three public addresses (`aws lambda list-function-url-configs`) and the limit on runs at once (`aws lambda get-function-concurrency`). Take the "before" listing before merging, and keep both in this spec's Comments.

That the scheduled run really runs on it: in the fifteen minutes after the deploy, its `Invocations` in CloudWatch are about one a minute and its `Errors` are 0, and its newest log stream has a line that starts `INIT_START Runtime Version: nodejs:24`. Its average `Duration` over the next day is compared with 324 ms.

The other six of ours run only when something calls them. For each, record whether it has been invoked since the deploy and whether it errored, from its `Invocations` and `Errors` in CloudWatch. The Series top-up runs once a day at 8:00 UTC. One not yet invoked is listed as not yet exercised; the owner's deferred checks exercise the rest.

The stacks: the root stack and its data stack read `UPDATE_COMPLETE`, and their events since the merge show the eight functions updated and nothing created, replaced or deleted.

### Other notes

- **This comes round again.** Lambda's Node.js 24 runtime is forecast to end on April 30, 2028, with creating blocked on June 1 and updating on July 1, 2028. The next notice is due around late 2027. By then it is one edit to the backend's version, and a look at whether the tooling should move too.
- **Node.js 26 on Lambda.** AWS's runtime table lists `nodejs26.x`, supported until April 30, 2029. Amplify's function definition accepts 18, 20, 22 and 24 only. The rule sets the runtime below Amplify, so it could go to 26 without waiting for Amplify. It was not chosen, because nothing of the owner's has run on it.
- **Ticket numbers.** This feature's tickets start again at `01`, as Susan's Calendar's did. A ticket's branch is `ticket/<NN>-<slug>`, so the slugs must differ from Susan's Calendar's. They do.
- **How the skills were run.** This spec follows Matt Pocock's `to-spec` skill, version 1.3.2. It was first drafted from the skill's installed file, because the skill tool will not start it for an agent; the owner then ran `/to-spec` directly on 2026-12-01, and the spec was checked against the skill as loaded. The tickets were cut by `to-tickets`, which the owner ran directly the same day. The build waits for `/implement-spec`.
- **AWS's runtime table:** https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html
