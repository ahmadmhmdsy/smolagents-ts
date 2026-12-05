import type { ExecutorLanguage } from "@smolagents-ts/core";
import { QuickJSExecutor, type QuickJSExecutorOptions } from "./executor.js";

/** A per-run factory that builds QuickJS executors, with the language an agent renders. */
export type QuickJSExecutorFactory = (() => QuickJSExecutor) & {
  readonly language?: ExecutorLanguage;
};

/**
 * Builds a per-run QuickJS executor factory. Every call returns a fresh executor with the
 * same constructor options, so an agent given the factory keeps the one-run sandbox
 * guarantee across agent.run() calls without the caller rebuilding the agent.
 */
export function createQuickJSExecutorFactory(
  options: QuickJSExecutorOptions = {},
): QuickJSExecutorFactory {
  const make = (): QuickJSExecutor => new QuickJSExecutor(options);
  return Object.assign(make, { language: "javascript" as const });
}
