import { pathToFileURL } from "node:url";
import type {
  ActionStep,
  AgentEvent,
  AnyAgentStep,
  FinalAnswerStep,
  PlanningStep,
  RunResult,
} from "@smolagents-ts/core";

/**
 * Shared printing for the nine runnable recreations in this directory.
 *
 * Each example is a real agent run with a scripted model transcript: the loop, the tools, the
 * executors and the adapters run exactly as they do in the tests, and this file turns the result
 * into something a person can read. Nothing here asserts anything; the tests own the proof.
 */

const WIDTH = 78;
export const RULE = "=".repeat(WIDTH);
const THIN = "-".repeat(WIDTH);

/** The long text beyond this is cut with a note; the full value lives on the result object. */
const MAX_VALUE_CHARS = 1_400;

export interface ExampleMeta {
  /** 1-based position in the run-all order. */
  readonly index: number;
  readonly total: number;
  /** The name this example is run by, e.g. `multiple-tools`. */
  readonly slug: string;
  /** The upstream file this recreates, relative to the competitor's repository. */
  readonly upstream: string;
  /** One or two sentences on what a reader should watch for. */
  readonly shows: string;
  /** What the offline run substitutes, when anything is substituted. */
  readonly substitutes?: string;
}

/** Prints the title block of one example. */
export function printHeader(meta: ExampleMeta): void {
  console.log(RULE);
  console.log(" Example " + String(meta.index) + " of " + String(meta.total) + " — " + meta.slug);
  console.log(" upstream: " + meta.upstream);
  console.log(RULE);
  console.log("");
  console.log("What this shows");
  console.log("  " + wrap(meta.shows, "  "));
  if (meta.substitutes !== undefined) {
    console.log("");
    console.log("Substituted for the offline run");
    console.log("  " + wrap(meta.substitutes, "  "));
  }
}

/** A labelled thin section. */
export function section(label: string): void {
  console.log("");
  console.log(THIN);
  console.log(" " + label.toUpperCase());
  console.log(THIN);
}

/** A small "name: value" line under the current section; blocks are indented under the label. */
export function keyValue(label: string, value: unknown): void {
  printLabelled("  " + label + ": ", formatValue(value), "  ");
}

/** A paragraph under the current section. */
export function note(text: string): void {
  console.log("  " + wrap(text, "  "));
}

export interface StreamedRun {
  readonly result: RunResult;
  readonly events: readonly AgentEvent[];
}

/** Minimal shape both shipped agent classes satisfy; keeps this helper independent of either. */
export interface StreamingAgent {
  stream(
    task: string,
    options?: { readonly reset?: boolean; readonly signal?: AbortSignal },
  ): AsyncIterable<AgentEvent>;
}

/**
 * Runs one task and collects every event, returning the terminal result. The same call the
 * tests make, so what a reader sees is what the test asserts on.
 */
export async function streamRun(
  agent: StreamingAgent,
  task: string,
  options?: { readonly reset?: boolean; readonly signal?: AbortSignal },
): Promise<StreamedRun> {
  const events: AgentEvent[] = [];
  let result: RunResult | undefined;
  for await (const event of agent.stream(task, options)) {
    events.push(event);
    if (event.type === "run.completed") result = event.result;
  }
  if (result === undefined) {
    const failed = events.find((event) => event.type === "run.failed");
    const detail = failed?.type === "run.failed" ? ": " + failed.error.message : "";
    throw new Error("the run did not complete" + detail);
  }
  return { result, events };
}

/** Prints the task the run was given. */
export function printTask(task: string): void {
  section("task");
  console.log("  " + wrap(task, "  "));
}

/** Prints the whole step list of a finished run in order. */
export function printResult(result: RunResult): void {
  section("run");
  let actionCount = 0;
  for (const [index, step] of result.steps.entries()) {
    if (step.kind === "system_prompt" || step.kind === "task") continue;
    const label = "[" + String(index) + "]";
    if (step.kind === "planning") {
      printPlanning(label, step);
      continue;
    }
    if (step.kind === "action") {
      actionCount += 1;
      printAction(label, step);
      continue;
    }
    if (step.kind === "final_answer") {
      printFinalAnswer(label, step);
      continue;
    }
    printOther(label, step);
  }
  console.log("");
  console.log("  " + String(actionCount) + " action step(s) recorded.");
}

/** Prints the run's token and step facts. */
export function printFacts(result: RunResult): void {
  section("facts");
  const actions = result.steps.filter((step) => step.kind === "action").length;
  const planning = result.steps.filter((step) => step.kind === "planning").length;
  console.log(
    "  steps: " +
      String(result.steps.length) +
      " (" +
      String(actions) +
      " action, " +
      String(planning) +
      " planning)",
  );
  console.log(
    "  tokens: " +
      String(result.tokenUsage.totalTokens) +
      " total (input " +
      String(result.tokenUsage.inputTokens) +
      ", output " +
      String(result.tokenUsage.outputTokens) +
      ")",
  );
  console.log("  state: " + result.state + ", run id: " + result.runId);
  console.log("");
  console.log("  The model output is scripted, so the loop is real and the clock is not: run");
  console.log("  time here measures the machine, not a provider.");
}

/**
 * Runs a demo only when this file is the process entry point. The run-all runner imports every
 * demo, so importing one must not start it: this compares the module URL with argv[1].
 */
export function runAsScript(moduleUrl: string, main: () => Promise<void>): void {
  const entry = process.argv[1];
  if (entry === undefined || moduleUrl !== pathToFileURL(entry).href) return;
  main().catch((error: unknown) => {
    const message = error instanceof Error ? (error.stack ?? error.message) : String(error);
    console.error("example failed: " + message);
    process.exitCode = 1;
  });
}

/** A closing rule after one example. */
export function printDivider(): void {
  console.log("");
  console.log(RULE);
  console.log("");
}

/** Formats a value for printing: strings verbatim, arrays compact, objects indented JSON. */
export function formatValue(value: unknown): string {
  if (value === undefined) return "(no value)";
  if (typeof value === "string") return shorten(value.trim());
  if (typeof value === "number" || typeof value === "boolean" || value === null)
    return String(value);
  try {
    if (Array.isArray(value)) return shorten(JSON.stringify(value));
    return shorten(JSON.stringify(value, null, 2));
  } catch {
    return String(value);
  }
}

/** Prints one labelled value, keeping a multi-line value aligned under its label. */
function printLabelled(prefix: string, formatted: string, continuation: string): void {
  const lines = formatted.split("\n");
  const first = lines[0] ?? "";
  console.log(prefix + first);
  for (const line of lines.slice(1)) console.log(continuation + line);
}

function printPlanning(label: string, step: PlanningStep): void {
  console.log("");
  console.log(label + " planning");
  console.log("  plan:");
  console.log(indent(step.plan.trim(), "    "));
}

function printAction(label: string, step: ActionStep): void {
  console.log("");
  console.log(label + " action" + (step.isFinalAnswer ? " (answers in this step)" : ""));
  const thought = thoughtOf(step.modelOutput);
  if (thought !== undefined) {
    console.log("  thought: " + wrap(thought, "  ").trimStart());
  }
  if (step.codeAction !== null) {
    console.log("  code:");
    console.log(indent(step.codeAction.trim(), "    "));
  }
  if (step.toolCalls.length > 0) {
    for (const call of step.toolCalls) {
      console.log("  tool call: " + call.name + "(" + oneLine(call.arguments) + ")");
      if (call.error !== undefined) {
        console.log("    failed: " + shorten(call.error));
      } else {
        printLabelled("    result: ", formatValue(call.result), "    ");
      }
    }
  }
  if (step.observations !== null && step.observations.trim() !== "") {
    console.log("  observation:");
    console.log(indent(step.observations.trim(), "    "));
  }
  if (step.error !== undefined) {
    console.log(
      "  error: " + step.error.name + " (" + step.error.code + "): " + step.error.message,
    );
  }
}

function printFinalAnswer(label: string, step: FinalAnswerStep): void {
  console.log("");
  console.log(label + " final answer");
  console.log(indent(formatValue(step.output), "    "));
}

function printOther(label: string, step: AnyAgentStep): void {
  console.log("");
  console.log(label + " " + step.kind);
  if ("plan" in step) console.log(indent(String(step.plan), "    "));
  if ("summary" in step) console.log(indent(String(step.summary), "    "));
  if ("text" in step) console.log(indent(String(step.text), "    "));
}

/** The thought a CodeAgent transcript carries before its code block, when it has one. */
function thoughtOf(modelOutput: string | null): string | undefined {
  if (modelOutput === null || modelOutput.trim() === "") return undefined;
  const match = /^Thought:\s*([\s\S]*?)\n\s*Code:/m.exec(modelOutput);
  return match?.[1]?.trim() ?? modelOutput.trim();
}

function indent(text: string, prefix: string): string {
  return text
    .split("\n")
    .map((line) => prefix + line)
    .join("\n");
}

function oneLine(value: unknown): string {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function shorten(text: string): string {
  if (text.length <= MAX_VALUE_CHARS) return text;
  return (
    text.slice(0, MAX_VALUE_CHARS) + " … (" + String(text.length - MAX_VALUE_CHARS) + " more chars)"
  );
}

/** Wraps prose to the console width, keeping the caller's indent. */
export function wrap(text: string, indentPrefix: string): string {
  const width = WIDTH - indentPrefix.length;
  const lines = text.split("\n");
  const out: string[] = [];
  for (const line of lines) {
    const words = line.split(/\s+/).filter((word) => word !== "");
    if (words.length === 0) {
      out.push("");
      continue;
    }
    let current = "";
    for (const word of words) {
      if (current === "") current = word;
      else if (current.length + 1 + word.length <= width) current += " " + word;
      else {
        out.push(current);
        current = word;
      }
    }
    out.push(current);
  }
  return out.join("\n" + indentPrefix);
}
