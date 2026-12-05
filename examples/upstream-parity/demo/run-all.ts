import { main as agentFromAnyLlm } from "./03-agent-from-any-llm.js";
import { main as asyncAgent } from "./06-async-agent-do-web-search.js";
import { main as inspectMultiagent } from "./05-inspect-multiagent-run.js";
import { main as multipleTools } from "./01-multiple-tools.js";
import { main as planCustomization } from "./09-plan-customization.js";
import { main as ragBm25 } from "./07-rag-bm25.js";
import { main as sandboxedExecution } from "./08-sandboxed-execution.js";
import { main as structuredOutput } from "./04-structured-output-tool.js";
import { main as textToSql } from "./02-text-to-sql.js";
import { RULE } from "./transcript.js";

/**
 * Runs every recreation in order and reports a summary. One failing example does not stop the
 * rest: the summary names each failure and the process exits 1, so a CI job or a script can tell
 * a clean run from a partial one.
 *
 *   tsx demo/run-all.ts              all nine
 *   tsx demo/run-all.ts --only 01,07 just the examples whose names start with these prefixes
 */

interface ExampleEntry {
  readonly slug: string;
  readonly run: () => Promise<void>;
}

const EXAMPLES: readonly ExampleEntry[] = [
  { slug: "01-multiple-tools", run: multipleTools },
  { slug: "02-text-to-sql", run: textToSql },
  { slug: "03-agent-from-any-llm", run: agentFromAnyLlm },
  { slug: "04-structured-output-tool", run: structuredOutput },
  { slug: "05-inspect-multiagent-run", run: inspectMultiagent },
  { slug: "06-async-agent-do-web-search", run: asyncAgent },
  { slug: "07-rag-bm25", run: ragBm25 },
  { slug: "08-sandboxed-execution", run: sandboxedExecution },
  { slug: "09-plan-customization", run: planCustomization },
];

function selected(): readonly ExampleEntry[] {
  const flag = process.argv.find((argument) => argument.startsWith("--only="));
  if (flag === undefined) return EXAMPLES;
  const prefixes = flag
    .slice("--only=".length)
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part !== "");
  const chosen = EXAMPLES.filter((example) =>
    prefixes.some((prefix) => example.slug.startsWith(prefix)),
  );
  if (chosen.length === 0) {
    throw new Error("no example matches --only=" + prefixes.join(","));
  }
  return chosen;
}

const summaries: { slug: string; ms: number; ok: boolean; error?: string }[] = [];

async function runOne(example: ExampleEntry, position: number, total: number): Promise<boolean> {
  console.log("");
  console.log(">>> " + String(position) + "/" + String(total) + " " + example.slug);
  const startedAt = performance.now();
  try {
    await example.run();
    const ms = Math.round(performance.now() - startedAt);
    summaries.push({ slug: example.slug, ms, ok: true });
    return true;
  } catch (error) {
    const ms = Math.round(performance.now() - startedAt);
    const message = error instanceof Error ? (error.stack ?? error.message) : String(error);
    summaries.push({ slug: example.slug, ms, ok: false, error: message });
    console.error("");
    console.error("!!! " + example.slug + " failed: " + message);
    return false;
  }
}

export async function main(): Promise<void> {
  const examples = selected();
  console.log(RULE);
  console.log(
    " Recreated upstream examples — " +
      String(examples.length) +
      " runnable, offline, deterministic",
  );
  console.log(RULE);
  console.log("");
  console.log("Every run below is real: the agent loop, the tools, the executor and the adapters");
  console.log("execute, while the model transcript and any network answer are fixed. Nothing here");
  console.log("needs a key, a network or a live provider. The tests own the assertions; these");
  console.log("demos own the readable transcript.");

  let passed = 0;
  for (const [index, example] of examples.entries()) {
    if (await runOne(example, index + 1, examples.length)) passed += 1;
  }

  console.log("");
  console.log(RULE);
  console.log(" SUMMARY");
  console.log(RULE);
  for (const summary of summaries) {
    const status = summary.ok ? "ok  " : "FAIL";
    console.log("  " + status + "  " + summary.slug.padEnd(30) + String(summary.ms) + " ms");
  }
  console.log("");
  console.log("  " + String(passed) + "/" + String(examples.length) + " examples completed.");
  console.log("  Re-run one with: pnpm demo:<name>   (see README.md for the names)");
  if (passed !== examples.length) {
    console.log("");
    console.log("  Failures:");
    for (const summary of summaries) {
      if (!summary.ok)
        console.log("  - " + summary.slug + "\n" + indent(summary.error ?? "", "      "));
    }
    process.exitCode = 1;
  }
  console.log(RULE);
}

function indent(text: string, prefix: string): string {
  return text
    .split("\n")
    .map((line) => prefix + line)
    .join("\n");
}

main().catch((error: unknown) => {
  console.error(
    "runner failed: " + (error instanceof Error ? (error.stack ?? error.message) : String(error)),
  );
  process.exitCode = 1;
});
