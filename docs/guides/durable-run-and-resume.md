# Guide — make a run durable and resume it

**Contract**

- **Role:** park a run on an approval instead of guessing, and finish it from another process by
  settling that request once.
- **Mutability:** rewrite in place.
- **Read when:** a run must survive its process, a headless run must ask before a tool runs, or a
  run printed `Run waiting on request …` and exited 3.
- **Update when:** `RunOptions`' durability fields, the approval outcomes, or the CLI's
  durability flags change.

- **Tested by:** [`packages/core/test/session-resume.test.ts`](../../packages/core/test/session-resume.test.ts),
  which parks, resumes, and refuses every mismatched resume, and
  [`packages/cli/test/resume-e2e.test.ts`](../../packages/cli/test/resume-e2e.test.ts),
  which drives the two invocations over a file store.
- **Last checked against the code:** 2026-12-04.

## The short answer

| piece                                                  | what it does                                                                                                 |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `store` in the agent's options                         | where the record lives: `MemoryRunStore` for one process, `FileRunStore` over a filesystem binding for files |
| `approve` returning `{ outcome: "pending" }`           | parks the run instead of deciding; the record keeps the request id, its digest and the step                  |
| `run(task, { runId })`                                 | names the record; without a `runId` the run is not durable                                                   |
| `run(task, { runId, resume: { requestId, outcome } })` | settles that request once and re-enters the unfinished step                                                  |

A parked run is not a failed run: it ended with the waiting state, its effects that completed
before the unfinished step are in the record, and the unfinished step is not. The resume
re-enters that step with the settlement, so the gated tool runs once — not twice.

## Park it

From `packages/core/test/session-resume.test.ts`, with the fixture's scripted turn inlined:

```ts
import {
  FINAL_ANSWER_TOOL_NAME,
  MemoryRunStore,
  MockModel,
  ToolCallingAgent,
  tool,
} from "smolagents-ts";
import type { ApprovalHandler } from "smolagents-ts";
import { z } from "zod";

const store = new MemoryRunStore();
const secret = tool({
  name: "secret",
  description: "Do the gated thing.",
  inputSchema: z.object({ value: z.number() }),
  execute: ({ value }) => "secret-" + String(value),
});

const call = (name: string, args: unknown, id: string) => ({
  id,
  name,
  arguments: JSON.stringify(args),
});
const gatedTurn = {
  content: "",
  finishReason: "tool_calls" as const,
  toolCalls: [call("secret", { value: 1 }, "call-1")],
};

const park: ApprovalHandler = (request) => ({
  requestId: request.requestId,
  digest: request.digest,
  outcome: "pending",
});

const first = new ToolCallingAgent({
  model: new MockModel([gatedTurn]),
  tools: [secret],
  store,
  approve: park,
});
const parked = await first.run("release the report", { runId: "run-1" });
// parked.pending.requestId is "call-1"
```

`pending` is a verdict only a handler may return: it is not a decision, it is the gate saying
"a resume must decide this". The record's `pending` names the tool, the request id, the
arguments' digest and the step.

## Resume it

From the same test, which also asserts that the resumed run never asks for a decision again:

```ts
const second = new ToolCallingAgent({
  model: new MockModel([
    {
      content: "",
      finishReason: "tool_calls" as const,
      toolCalls: [call("secret", { value: 1 }, "call-9")],
    },
    {
      content: "",
      finishReason: "tool_calls" as const,
      toolCalls: [call(FINAL_ANSWER_TOOL_NAME, { answer: "done" }, "call-answer")],
    },
  ]),
  tools: [secret],
  store,
});

await second.run("release the report", {
  runId: "run-1",
  resume: { requestId: "call-1", outcome: "allowed-once" },
});
```

The model request of the parked step was journaled, so the resumed step re-enters it without a
second model call; the tool runs once, and the run continues from there. `allowed-once` is one
of the settled outcomes (`rejected`, `cancelled` and `unavailable` are the others): there is no
sticky grant, and a second settlement of the same request is refused.

## Finish a parked CLI run

The CLI parks a headless run instead of prompting, prints `Run waiting on request …` and exits 3. Start the run with an id and a state directory, then resume it:

    npx @smolagents-ts/cli --run-id demo-1 --state-dir .smolagents "Double 21, then answer."

    node -e "const r=JSON.parse(require('node:fs').readFileSync('.smolagents/demo-1.json','utf8'));console.log(r.pending.requestId)"

    npx @smolagents-ts/cli --resume demo-1 --approve <requestId> --state-dir .smolagents

The state directory defaults to `.smolagents` beside the working directory; a record's file is
the escaped run id plus `.json`. The procedure, with verification and the failure modes, is
[the resume runbook](../10-runbooks/resume-a-parked-run.md).

## The file store in your own program

`MemoryRunStore` is for tests and one process. For files, core ships `FileRunStore` over an
injected `RunFileSystem`, so core stays isomorphic; the CLI ships the Node binding. From
`packages/cli/test/resume-e2e.test.ts`:

```ts
import { FileRunStore } from "smolagents-ts";
import { nodeRunFileSystem } from "@smolagents-ts/cli";

const store = new FileRunStore(nodeRunFileSystem(directory));
const stored = await store.load("run-1");
```

Pass a directory that exists, and read the record back with `load` — a `translateRecord` call
turns a stored record into the typed one if you need its fields, though most callers only need
to hand the store to the agent.

## What is refused, and why

| error                                 | when                                                                             |
| ------------------------------------- | -------------------------------------------------------------------------------- |
| `RunRequestMismatchError`             | the resume names another request than the record's pending one                   |
| `RunAlreadySettledError`              | the same request is settled a second time                                        |
| `RunApprovalMismatchError`            | the settlement is bound to other arguments than the ones the tool would receive  |
| `RunRequestExpiredError`              | the request is past its expiry                                                   |
| `RunNotWaitingError`                  | the record has no pending request to settle                                      |
| `RunNotFoundError`                    | the store holds no record for that id                                            |
| `StaleWriterError`, `RunClaimedError` | two writers commit or claim the same record; the fence refuses the overtaken one |

## Limits

- `MemoryRunStore` loses its records when the process exits; that is the point of the file store.
- A resume can settle a request or repair an interrupted record; it cannot park again. A run
  that parks twice parks on a different request each time.
- Both processes need the same store binding and the same run id, and the resumed process still
  needs the provider key, because the steps after the parked one call the model.
- The record is a JSON file; it is not encrypted. Do not put secrets in a task or a tool's
  arguments and then park the run in a directory you share.
- Forking and conversation lookup are the neighbours of resume: `RunOptions.fork` branches a
  fresh run from a parent's step, and `conversationId` lets a later run find the newest record
  of a conversation (`latestForConversation`). The runbook records the CLI flags for both.

## Next step

[The resume runbook](../10-runbooks/resume-a-parked-run.md), then
[where behaviour belongs](where-behaviour-belongs.md) if the store seam itself needs a wrapper.
