#!/usr/bin/env node
/**
 * Assert the CI workflow's structure, not its spelling.
 *
 * The pnpm version is read from package.json's packageManager field and compared with what the workflow
 * installs, so the two cannot drift apart unnoticed.
 */
import { readFileSync } from "node:fs";
import { parse } from "yaml";

const workflow = parse(
  readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8"),
);
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

const failures = [];
function check(name, fn) {
  try {
    if (fn() === false) throw new Error("assertion returned false");
  } catch (error) {
    failures.push(name + ": " + error.message);
  }
}

check("gate job exists", () => Boolean(workflow.jobs && workflow.jobs.gate));
check("runtime-matrix job exists", () => Boolean(workflow.jobs && workflow.jobs["runtime-matrix"]));
check(
  "gate node matrix is 22/24/26",
  () =>
    JSON.stringify(
      workflow.jobs && workflow.jobs.gate && workflow.jobs.gate.strategy.matrix.node,
    ) === JSON.stringify(["22", "24", "26"]),
);
check(
  "runtime matrix is node/bun/deno",
  () =>
    JSON.stringify(
      workflow.jobs &&
        workflow.jobs["runtime-matrix"] &&
        workflow.jobs["runtime-matrix"].strategy.matrix.runtime,
    ) === JSON.stringify(["node", "bun", "deno"]),
);

const declared = /^pnpm@(.+)$/.exec(pkg.packageManager || "");
const declaredVersion = declared && declared[1];
check("packageManager declares a pnpm version", () => typeof declaredVersion === "string");
check("every pnpm/action-setup step agrees with packageManager", () => {
  const jobs = Object.values(workflow.jobs || {});
  const steps = jobs.flatMap((job) => job.steps || []);
  const setup = steps.filter((step) => String(step.uses || "").startsWith("pnpm/action-setup"));
  if (setup.length === 0) throw new Error("no pnpm/action-setup step found");
  for (const step of setup) {
    const version = step.with && step.with.version;
    if (version === undefined) continue; // action-setup reads packageManager itself
    if (String(version) !== String(declaredVersion)) {
      throw new Error(
        "workflow pins pnpm " + version + " but packageManager declares " + declaredVersion,
      );
    }
  }
  return true;
});

// F2 of the S0 Task 8 review: nothing above reads a step's `run`, so a deleted stage left CI green while
// running nothing. package.json's `gate` script is canonical; the workflow must run exactly those stages,
// in order, so a stage can neither be dropped from the workflow nor renamed out from under it.
check("gate job installs dependencies", () => {
  const runs = ((workflow.jobs && workflow.jobs.gate && workflow.jobs.gate.steps) || []).map(
    (step) => String(step.run || "").trim(),
  );
  if (!runs.includes("pnpm install --frozen-lockfile")) {
    throw new Error("no 'pnpm install --frozen-lockfile' step in the gate job");
  }
  return true;
});
check("gate job runs every stage of scripts.gate, in order", () => {
  const script = pkg.scripts && pkg.scripts.gate;
  if (typeof script !== "string") throw new Error("package.json has no scripts.gate");
  const prefix = "pnpm ";
  const stages = script
    .split("&&")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      if (!part.startsWith(prefix))
        throw new Error("scripts.gate stage is not a pnpm command: " + part);
      return part.slice(prefix.length).trim();
    });
  const runs = (workflow.jobs.gate.steps || [])
    .map((step) => String(step.run || "").trim())
    .filter((run) => run.startsWith(prefix) && run !== "pnpm install --frozen-lockfile")
    .map((run) => run.slice(prefix.length).trim());
  if (runs.length !== stages.length) {
    throw new Error(
      "workflow runs " +
        runs.length +
        " stage(s), scripts.gate declares " +
        stages.length +
        ": workflow " +
        JSON.stringify(runs) +
        " vs canonical " +
        JSON.stringify(stages),
    );
  }
  for (let i = 0; i < stages.length; i++) {
    if (runs[i] !== stages[i]) {
      throw new Error(
        "stage " +
          (i + 1) +
          ' is "' +
          runs[i] +
          '" in the workflow but "' +
          stages[i] +
          '" in scripts.gate (canonical order ' +
          JSON.stringify(stages) +
          ")",
      );
    }
  }
  return true;
});
check("runtime-matrix runs runtime-smoke once per runtime, under its own condition", () => {
  const steps = workflow.jobs["runtime-matrix"].steps || [];
  const smoke = steps.filter((step) =>
    String(step.run || "").includes("scripts/runtime-smoke.mjs"),
  );
  const expected = {
    node: "node scripts/runtime-smoke.mjs",
    bun: "bun scripts/runtime-smoke.mjs",
    deno: "deno run -A scripts/runtime-smoke.mjs",
  };
  if (smoke.length !== 3)
    throw new Error("expected 3 runtime-smoke run steps, found " + smoke.length);
  for (const runtime of Object.keys(expected)) {
    const command = expected[runtime];
    const matches = smoke.filter((step) => String(step.run || "").trim() === command);
    if (matches.length !== 1)
      throw new Error('expected exactly one "' + command + '" step, found ' + matches.length);
    const condition = String(matches[0].if || "").trim();
    const wanted = "matrix.runtime == '" + runtime + "'";
    if (condition !== wanted) {
      throw new Error(
        '"' + command + '" runs under if: ' + (condition || "(none)") + ", expected " + wanted,
      );
    }
  }
  return true;
});

check("windows job exists and runs the full test suite", () => {
  const steps = (workflow.jobs && workflow.jobs.windows && workflow.jobs.windows.steps) || [];
  const runs = steps.map((step) => String(step.run || "").trim());
  if (!runs.includes("pnpm test")) throw new Error("windows job does not run 'pnpm test'");
  return true;
});
check("audit job exists and runs the production audit", () => {
  const steps = (workflow.jobs && workflow.jobs.audit && workflow.jobs.audit.steps) || [];
  const runs = steps.map((step) => String(step.run || "").trim());
  if (!runs.includes("pnpm audit --prod"))
    throw new Error("audit job does not run 'pnpm audit --prod'");
  return true;
});
check("the workflow defines exactly the four reviewed jobs", () => {
  const names = Object.keys(workflow.jobs || {}).sort();
  const expected = ["audit", "gate", "runtime-matrix", "windows"];
  if (JSON.stringify(names) !== JSON.stringify(expected)) {
    throw new Error(
      "workflow jobs are " +
        JSON.stringify(names) +
        " but the reviewed set is " +
        JSON.stringify(expected),
    );
  }
  return true;
});

// D-03's guard (decision 0017, plan D-12): the release-age exemptions are the evidence the
// quarantine is active, and nothing else stops a local install from appending one. The list must
// equal this one exactly; changing it is a reviewed edit to both files, never a side effect.
const RELEASE_AGE_EXEMPTIONS = [
  "@e2b/code-interpreter@2.9.0",
  "@e2b/dockerfile-utils@0.1.1",
  "e2b@2.56.0",
];
check("minimumReleaseAgeExclude matches the reviewed list", () => {
  const workspace = parse(readFileSync(new URL("../pnpm-workspace.yaml", import.meta.url), "utf8"));
  const listed = [...(workspace.minimumReleaseAgeExclude || [])].map(String).sort();
  const expected = [...RELEASE_AGE_EXEMPTIONS].sort();
  if (JSON.stringify(listed) !== JSON.stringify(expected)) {
    const added = listed.filter((entry) => !expected.includes(entry));
    const removed = expected.filter((entry) => !listed.includes(entry));
    throw new Error(
      "pnpm-workspace.yaml exempts " +
        JSON.stringify(listed) +
        "; added " +
        JSON.stringify(added) +
        ", removed " +
        JSON.stringify(removed) +
        ". Review the change, then update RELEASE_AGE_EXEMPTIONS here.",
    );
  }
  return true;
});

if (failures.length > 0) {
  for (const failure of failures) console.error("  - " + failure);
  throw new Error("ci:check FAILED: " + failures.length + " assertion(s) failed");
}
console.log(
  "ci:check OK: 4 jobs, node 22/24/26, runtime node/bun/deno, pnpm " +
    declaredVersion +
    ", " +
    RELEASE_AGE_EXEMPTIONS.length +
    " release-age exemptions",
);
