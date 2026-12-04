# 10 — Runbooks

**Contract**

- **Role:** repeatable procedures, written so an agent can execute them without
  reconstructing intent.
- **Mutability:** rewrite in place.
- **Read when:** before repeating a procedure that has been done before.
- **Update when:** the procedure changes, or a step failed in a way it did not
  anticipate.

**Why this file exists:** the second execution of a procedure should cost
nothing. Without a runbook, it costs the same as the first, plus the
rediscovery of the same failure.

---

## Index

| Runbook                              | Use when                                                                                                               | Last verified                 |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| _template.md                         | (form)                                                                                                                 | —                             |
| gate.md                              | before committing, or before reporting a gate result                                                                   | 2026-10-13                    |
| record-parity-traces.md              | when a parity scenario is added or edited, or the pinned upstream release changes                                      | 2026-10-14                    |
| live-provider-smoke.md               | after a model adapter changes, or before a release, to prove one adapter against its real provider                     | 2026-11-13                    |
| gateway-through-openai-compatible.md | when a reader runs the adapter against a gateway or proxy, or an adapter change needs a form the fixtures cannot reach | never executed (fixture only) |
| mcp-live-check.md                    | after a change to the MCP client, a transport or the tool adapter, or before a release                                 | 2026-10-14                    |
| exec-pyodide-browser-probe.md        | after a change to the exec-pyodide loader, executor or capabilities, or before a release that ships a browser bundle   | 2026-10-14                    |
| exec-remote-live-backends.md         | after a change to a remote backend, its transport or its lifecycle, or before a release that claims a live path        | 2026-10-14 (process only)     |
| release-guide.md                     | before any publish: which branch releases, the credentials, and how `main` returns to one line                         | 2026-11-13 (0.1.0)            |
| publish-0.1.0.md                     | when the owner supplies registry credentials and a release is due                                                      | 2026-12-04 (0.2.0)            |
| resume-a-parked-run.md               | when a durable CLI run exits 3 on a pending approval, or a resume is refused                                           | 2026-10-24                    |

## What belongs here

- Setup and teardown of an environment.
- Deploy, rollback, and release steps.
- Data migration and restore.
- Recovery from a known failure mode.
- Any sequence that has been figured out once and would be expensive to
  re-derive.

## Rules

- Every command is copy-paste exact, including flags and working directory.
- Every runbook has a verification step and a rollback step. A runbook without
  a rollback is a procedure nobody can safely interrupt.
- Record the date the runbook was last actually executed. An unexecuted runbook
  is a hypothesis.
- When a step fails unexpectedly, fix the runbook in the same session.
