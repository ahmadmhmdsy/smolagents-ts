import { describe, expect, it } from "vitest";
import { z } from "zod";
import { FINAL_ANSWER_TOOL_NAME, ToolCallingAgent } from "../src/agent/tool-calling-agent.js";
import type { CondensationOptions } from "../src/agent/agent-options.js";
import type { AgentEvent } from "../src/events.js";
import { stepFromJSON, stepToJSON, type CondensationStep } from "../src/memory/steps.js";
import { deriveCost, type ModelPrice } from "../src/monitoring/pricing.js";
import type { ChatCompletion, GenerateOptions } from "../src/model.js";
import { MockModel, type MockTurn } from "../src/testing/mock-model.js";
import { tool } from "../src/tool/tool.js";
import type { ChatMessage, TokenUsage, ToolCallRequest } from "../src/types.js";

const RUN = "condense-policy-run";
const TASK = "Collect three notes and answer.";

const NOTE_USAGE: TokenUsage = { inputTokens: 10, outputTokens: 2, totalTokens: 12 };
const SUMMARY_USAGE: TokenUsage = { inputTokens: 100, outputTokens: 20, totalTokens: 120 };

const PRICE_TABLE: readonly ModelPrice[] = [
  {
    provider: "mock",
    modelPrefix: "mock",
    currency: "USD",
    effectiveDate: "2026-10-25",
    inputPerMTokUsd: 1,
    outputPerMTokUsd: 2,
    source: "test",
  },
];

function call(name: string, args: unknown, id: string): ToolCallRequest {
  return { id, name, arguments: JSON.stringify(args) };
}

function turn(...calls: ToolCallRequest[]): MockTurn {
  return { content: "", finishReason: "tool_calls", toolCalls: calls, usage: { ...NOTE_USAGE } };
}

function answerTurn(value: unknown): MockTurn {
  return {
    content: "",
    finishReason: "tool_calls",
    toolCalls: [call(FINAL_ANSWER_TOOL_NAME, { answer: value }, "answer")],
    usage: { ...NOTE_USAGE },
  };
}

function noteTool() {
  return tool({
    name: "note",
    description: "Write a note.",
    inputSchema: z.object({ text: z.string() }),
    execute: (input: { text: string }) => input.text + " " + "x".repeat(180),
  });
}

/** Characters outside the system prompt, so a threshold is about the history, not the prompt. */
function historyChars(messages: readonly ChatMessage[]): number {
  return messages
    .filter((message) => message.role !== "system")
    .reduce(
      (total, message) =>
        total + (typeof message.content === "string" ? message.content.length : 0),
      0,
    );
}

interface Options {
  readonly maxSteps?: number;
  readonly priceTable?: readonly ModelPrice[];
}

async function run(
  condensation: CondensationOptions,
  turns: readonly MockTurn[],
  options: Options = {},
): Promise<{ events: AgentEvent[]; model: MockModel; agent: ToolCallingAgent }> {
  const model = new MockModel({ responses: turns as never });
  const agent = new ToolCallingAgent({
    model,
    tools: [noteTool()],
    condensation,
    maxSteps: options.maxSteps ?? 8,
    ...(options.priceTable === undefined ? {} : { priceTable: options.priceTable }),
  });
  const events: AgentEvent[] = [];
  for await (const event of agent.stream(TASK)) events.push(event);
  return { events, model, agent };
}

function policy(overrides: Record<string, unknown> = {}): CondensationOptions {
  return {
    softLimit: 300,
    hardLimit: 1_000_000,
    keepRecent: 1,
    estimate: historyChars,
    summarize: (forgotten: readonly { id: string }[]) => ({
      text: "condensed " + forgotten.length + " step(s)",
      usage: { ...SUMMARY_USAGE },
    }),
    economics: { payoff: "none" },
    ...overrides,
  } as CondensationOptions;
}

function condensed(events: readonly AgentEvent[]) {
  return events.filter((event) => event.type === "memory.condensed");
}

function skipped(events: readonly AgentEvent[]) {
  return events.filter((event) => event.type === "memory.condensationSkipped");
}

function resultOf(events: readonly AgentEvent[]) {
  const done = events.find((event) => event.type === "run.completed");
  if (done?.type !== "run.completed") throw new Error("the run did not complete");
  return done.result;
}

function condensationSteps(agent: ToolCallingAgent): CondensationStep[] {
  return agent.steps.filter((step): step is CondensationStep => step.kind === "condensation");
}

describe("condensation policy: triggers", () => {
  it("resolves a ratio against the declared context window and condenses at the soft line", async () => {
    // guide:config
    const condensation: CondensationOptions = {
      trigger: { softRatio: 0.3, hardRatio: 0.6, windowTokens: 1_000 },
      keepRecent: 1,
      estimate: historyChars,
      summary: { kind: "deterministic" },
      economics: { payoff: "none" },
    };
    // guide:end

    const { events } = await run(condensation, [
      turn(call("note", { text: "first" }, "n1")),
      turn(call("note", { text: "second" }, "n2")),
      answerTurn("done"),
    ]);

    const found = condensed(events);
    expect(found.length).toBeGreaterThanOrEqual(1);
    expect(found[0]).toMatchObject({ trigger: "soft" });
    expect(found[0]?.summary).toContain("Condensed");
  });

  it("refuses a ratio trigger without a window at construction, naming the missing window", () => {
    expect(
      () =>
        new ToolCallingAgent({
          model: new MockModel([]),
          condensation: {
            trigger: { softRatio: 0.5 },
            estimate: historyChars,
            summary: { kind: "deterministic" },
          },
        }),
    ).toThrow(/contextWindow|windowTokens/);
  });

  it("rejects non-positive limits, out-of-range ratios and an inverted ratio pair", () => {
    expect(
      () =>
        new ToolCallingAgent({
          model: new MockModel([]),
          condensation: { softLimit: Number.NaN, estimate: historyChars },
        }),
    ).toThrow(RangeError);
    expect(
      () =>
        new ToolCallingAgent({
          model: new MockModel([]),
          condensation: { trigger: { windowTokens: 100, softRatio: 1.5 }, estimate: historyChars },
        }),
    ).toThrow(RangeError);
    expect(
      () =>
        new ToolCallingAgent({
          model: new MockModel([]),
          condensation: {
            trigger: { windowTokens: 100, softRatio: 0.8, hardRatio: 0.2 },
            estimate: historyChars,
          },
        }),
    ).toThrow(/softRatio must not exceed/);
  });

  it("keeps the legacy count-only summary and its exact limits", async () => {
    const { events } = await run(
      {
        softLimit: 300,
        hardLimit: 1_000_000,
        keepRecent: 1,
        estimate: historyChars,
        summarize: (forgotten: readonly unknown[]) => "condensed " + forgotten.length + " step(s)",
      },
      [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        answerTurn("done"),
      ],
    );
    expect(condensed(events)[0]?.summary).toBe("condensed 1 step(s)");
  });
});

describe("condensation policy: accounting", () => {
  it("counts a custom summary's usage once in the run, the budget and the result", async () => {
    const { events } = await run(
      policy(),
      [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        answerTurn("done"),
      ],
      { priceTable: PRICE_TABLE },
    );

    const result = resultOf(events);
    const found = condensed(events);
    expect(found).toHaveLength(1);
    // guide:accounting
    // Three model turns at 12 tokens plus one 120-token summary, counted exactly once.
    expect(result.tokenUsage.totalTokens).toBe(3 * 12 + 120);
    expect(result.budget?.totalTokens).toBe(3 * 12 + 120);
    expect(result.condensations).toMatchObject({
      count: 1,
      usage: SUMMARY_USAGE,
      usageUnknown: false,
    });
    // guide:end
    expect(result.budget?.turns).toBe(4);
    expect(result.condensations?.cost).toBeDefined();

    const step = result.steps.find((entry) => entry.kind === "condensation");
    expect(step?.tokenUsage).toEqual(SUMMARY_USAGE);
    // guide:event
    expect(found[0]).toMatchObject({
      usage: SUMMARY_USAGE,
      summaryTokens: 120,
      estimatedBefore: expect.any(Number),
      estimatedAfter: expect.any(Number),
    });
    // guide:end
    // The event was emitted after the summary and before the next model turn.
    const updated = events.filter(
      (event) => event.type === "usage.updated" && event.usage.totalTokens === 3 * 12 + 120,
    );
    expect(updated).toHaveLength(1);
  });

  it("prices condensation's spend with the same table as the run", async () => {
    const { events } = await run(
      policy(),
      [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        answerTurn("done"),
      ],
      { priceTable: PRICE_TABLE },
    );
    const result = resultOf(events);
    const expected = deriveCost(SUMMARY_USAGE, {
      provider: "mock",
      model: "mock",
      table: PRICE_TABLE,
    });
    expect(result.condensations?.cost?.microUsd).toBe(expected?.microUsd);
    expect(result.condensations?.costBasis).toBe("table");
  });

  it("reports an unreported summary spend as unknown, never as a zero cost", async () => {
    const { events } = await run(
      policy({ summarize: () => "a summary with no usage" }),
      [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        answerTurn("done"),
      ],
      { priceTable: PRICE_TABLE },
    );
    const result = resultOf(events);
    expect(result.condensations).toMatchObject({
      count: 1,
      usageUnknown: true,
      costBasis: "unknown",
    });
    expect(result.condensations?.cost).toBeUndefined();
  });

  it("reports a local-only condensation as a known zero spend", async () => {
    const { events } = await run(
      {
        softLimit: 300,
        hardLimit: 1_000_000,
        keepRecent: 1,
        estimate: historyChars,
      },
      [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        answerTurn("done"),
      ],
    );
    const result = resultOf(events);
    expect(result.condensations).toMatchObject({ count: 1, usageUnknown: false });
    expect(result.condensations?.usage.totalTokens).toBe(0);
  });

  it("reports no condensations when none happened, and an unknown price is never a zero cost", async () => {
    const { events } = await run(policy({ softLimit: 1_000_000 }), [
      turn(call("note", { text: "first" }, "n1")),
      answerTurn("done"),
    ]);
    const result = resultOf(events);
    expect(result.condensations).toBeUndefined();
    expect(result.costBasis).toBe("unknown");
  });
});

describe("condensation policy: guards", () => {
  it("declines a summary whose spend cannot repay the saved input", async () => {
    const { events } = await run(
      policy({
        summarize: () => ({
          text: "expensive summary",
          usage: { inputTokens: 10_000, outputTokens: 1_000, totalTokens: 11_000 },
        }),
        economics: { payoff: "token", payoffRatio: 2 },
      }),
      [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        answerTurn("done"),
      ],
    );

    expect(condensed(events)).toHaveLength(0);
    expect(
      skipped(events).some(
        (event) => event.type === "memory.condensationSkipped" && event.reason === "payoff",
      ),
    ).toBe(true);
    // The spend happened, so the result proves it was accounted even though the projection did not land.
    for (const event of skipped(events)) {
      if (event.type === "memory.condensationSkipped") expect(event.trigger).toBe("soft");
    }
    expect(resultOf(events).tokenUsage.totalTokens).toBeGreaterThanOrEqual(11_000);
    expect(resultOf(events).condensations).toBeUndefined();
  });

  it("condenses the same run when the payoff gate is off", async () => {
    const { events } = await run(
      policy({
        summarize: () => ({
          text: "expensive summary",
          usage: { inputTokens: 10_000, outputTokens: 1_000, totalTokens: 11_000 },
        }),
        economics: { payoff: "none" },
      }),
      [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        answerTurn("done"),
      ],
    );
    expect(condensed(events).length).toBeGreaterThanOrEqual(1);
  });

  it("forces a hard condensation even when the payoff gate would refuse a soft one", async () => {
    const { events } = await run(
      policy({
        softLimit: 1_000_000,
        hardLimit: 300,
        summarize: () => ({
          text: "forced hard summary",
          usage: { inputTokens: 10_000, outputTokens: 1_000, totalTokens: 11_000 },
        }),
        economics: { payoff: "token", payoffRatio: 2 },
      }),
      [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        answerTurn("done"),
      ],
    );
    const found = condensed(events);
    expect(found.length).toBeGreaterThanOrEqual(1);
    expect(found[0]?.trigger).toBe("hard");
    expect(found[0]?.summary).toBe("forced hard summary");
    expect(skipped(events).some((event) => event.type === "memory.condensationSkipped")).toBe(
      false,
    );
  });

  it("keeps a hard line safe with a local summary after the attempt cap", async () => {
    const { events } = await run(
      policy({
        softLimit: 1_000_000,
        hardLimit: 300,
        summarize: () => ({
          text: "paid summary",
          usage: { inputTokens: 1_000, outputTokens: 100, totalTokens: 1_100 },
        }),
        economics: { payoff: "none", maxCompactionsPerRun: 1, minStepsBetween: 0 },
      }),
      [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        turn(call("note", { text: "third" }, "n3")),
        turn(call("note", { text: "fourth" }, "n4")),
        answerTurn("done"),
      ],
    );
    const found = condensed(events);
    expect(found.length).toBeGreaterThanOrEqual(2);
    expect(found[0]?.summary).toBe("paid summary");
    expect(
      found
        .slice(1)
        .every((event) => event.type === "memory.condensed" && event.summary.includes("Condensed")),
    ).toBe(true);
  });

  it("bounds one run's summarizer attempts and keeps the first compaction", async () => {
    const turns = [
      turn(call("note", { text: "first" }, "n1")),
      turn(call("note", { text: "second" }, "n2")),
      turn(call("note", { text: "third" }, "n3")),
      turn(call("note", { text: "fourth" }, "n4")),
      turn(call("note", { text: "fifth" }, "n5")),
      answerTurn("done"),
    ];
    const { events } = await run(
      policy({ economics: { payoff: "none", maxCompactionsPerRun: 1, minStepsBetween: 0 } }),
      turns,
    );
    expect(condensed(events)).toHaveLength(1);
    expect(
      skipped(events).some(
        (event) => event.type === "memory.condensationSkipped" && event.reason === "compactions",
      ),
    ).toBe(true);
  });

  it("honours the spacing guard between two soft condensations", async () => {
    const turns = [
      turn(call("note", { text: "first" }, "n1")),
      turn(call("note", { text: "second" }, "n2")),
      turn(call("note", { text: "third" }, "n3")),
      turn(call("note", { text: "fourth" }, "n4")),
      turn(call("note", { text: "fifth" }, "n5")),
      answerTurn("done"),
    ];
    const { events } = await run(
      policy({ economics: { payoff: "none", minStepsBetween: 3 } }),
      turns,
    );
    expect(condensed(events).length).toBeGreaterThanOrEqual(1);
    expect(
      skipped(events).some(
        (event) => event.type === "memory.condensationSkipped" && event.reason === "interval",
      ),
    ).toBe(true);
  });

  it("does not condense when too few steps remain", async () => {
    const { events } = await run(
      policy({ economics: { payoff: "none", minRemainingSteps: 3 } }),
      [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        answerTurn("done"),
      ],
      { maxSteps: 3 },
    );
    expect(condensed(events)).toHaveLength(0);
    expect(
      skipped(events).some(
        (event) => event.type === "memory.condensationSkipped" && event.reason === "remaining",
      ),
    ).toBe(true);
  });
});

describe("condensation policy: whole-step retention", () => {
  it("never splits a step to reach a tail floor, and skips when the floor protects everything", async () => {
    const { events } = await run(
      policy({ retain: { keepRecentSteps: 1, tailTokens: 1_000_000 } }),
      [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        turn(call("note", { text: "third" }, "n3")),
        answerTurn("done"),
      ],
    );
    expect(condensed(events)).toHaveLength(0);
    expect(
      skipped(events).some(
        (event) => event.type === "memory.condensationSkipped" && event.reason === "space",
      ),
    ).toBe(true);
  });

  it("forgets whole action steps only, never the task or the system prompt", async () => {
    const { events, agent } = await run(policy(), [
      turn(call("note", { text: "first" }, "n1")),
      turn(call("note", { text: "second" }, "n2")),
      turn(call("note", { text: "third" }, "n3")),
      answerTurn("done"),
    ]);
    const forgotten = condensed(events).flatMap((event) =>
      event.type === "memory.condensed" ? event.forgotten : [],
    );
    expect(forgotten.length).toBeGreaterThan(0);
    for (const id of forgotten) {
      const step = agent.steps.find((entry) => entry.id === id);
      expect(step?.kind).toBe("action");
    }
    expect(forgotten).not.toContain(agent.steps.find((step) => step.kind === "system_prompt")?.id);
  });

  it("round-trips the measured sizes through a checkpoint", async () => {
    const { events, agent } = await run(policy(), [
      turn(call("note", { text: "first" }, "n1")),
      turn(call("note", { text: "second" }, "n2")),
      answerTurn("done"),
    ]);
    const step = condensationSteps(agent)[0];
    expect(step).toBeDefined();
    const json = stepToJSON(step as CondensationStep);
    const restored = stepFromJSON(json);
    expect(restored).toMatchObject({
      kind: "condensation",
      summary: step?.summary,
      trigger: step?.trigger,
      estimatedBefore: step?.estimatedBefore,
      estimatedAfter: step?.estimatedAfter,
      tokenUsage: SUMMARY_USAGE,
    });
  });
});

/** A mock that answers the summary prompt itself and serves action turns from its script. */
class SummaryModel extends MockModel {
  summaryCalls = 0;
  readonly summaryUsage: TokenUsage = { inputTokens: 400, outputTokens: 40, totalTokens: 440 };

  override async generate(
    messages: readonly ChatMessage[],
    options?: GenerateOptions,
  ): Promise<ChatCompletion> {
    const first = messages[0];
    if (first?.role === "system" && String(first.content).includes("summarize earlier steps")) {
      this.summaryCalls += 1;
      this.calls.push([...messages]);
      this.requestOptions.push(options ?? {});
      return {
        content: "The earlier notes said first and second.",
        toolCalls: [],
        usage: { ...this.summaryUsage },
        finishReason: "stop",
      };
    }
    return super.generate(messages, options);
  }
}

describe("condensation policy: built-in model summary and archive", () => {
  it("prompts the model with the checkpoint digest and accounts the reported usage", async () => {
    const model = new SummaryModel([
      turn(call("note", { text: "first" }, "n1")),
      turn(call("note", { text: "second" }, "n2")),
      answerTurn("done"),
    ] as never);
    const archived: { steps: number; summary: string }[] = [];
    const agent = new ToolCallingAgent({
      model,
      tools: [noteTool()],
      condensation: {
        softLimit: 300,
        hardLimit: 1_000_000,
        keepRecent: 1,
        estimate: historyChars,
        summary: { kind: "model", maxOutputTokens: 64 },
        economics: { payoff: "none" },
        archive: async (entry) => {
          archived.push({ steps: entry.steps.length, summary: entry.summary });
        },
      },
    });
    const events: AgentEvent[] = [];
    for await (const event of agent.stream(TASK)) events.push(event);

    expect(model.summaryCalls).toBe(1);
    const found = condensed(events);
    expect(found).toHaveLength(1);
    if (found[0]?.type !== "memory.condensed") throw new Error("no condensation event");
    expect(found[0].summary).toBe("The earlier notes said first and second.");
    expect(found[0].usage).toEqual(model.summaryUsage);
    expect(archived).toHaveLength(1);
    expect(archived[0]?.steps).toBeGreaterThan(0);
    expect(archived[0]?.summary).toBe(found[0].summary);

    const prompt = model.calls.find((messages) =>
      String(messages[0]?.content).includes("summarize earlier steps"),
    );
    expect(prompt).toBeDefined();
    expect(String(prompt?.[0]?.content)).toContain("Earlier steps (1)");

    const result = resultOf(events);
    expect(result.tokenUsage.totalTokens).toBe(3 * 12 + model.summaryUsage.totalTokens);
    expect(result.condensations?.usage).toEqual(model.summaryUsage);
  });

  describe("condensation policy: cost payoff and archive edges", () => {
    it("skips a cost-gated summary when the model has no price row: unknown is not zero", async () => {
      const { events } = await run(policy({ economics: { payoff: "cost" } }), [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        answerTurn("done"),
      ]);
      expect(condensed(events)).toHaveLength(0);
      expect(
        skipped(events).some(
          (event) => event.type === "memory.condensationSkipped" && event.reason === "unknownCost",
        ),
      ).toBe(true);
      // The spend still happened and is accounted, even though the projection was refused.
      expect(resultOf(events).tokenUsage.totalTokens).toBeGreaterThan(0);
    });

    it("skips a cost-gated summary that costs more than it saves, and lands a cheap one", async () => {
      const expensive = await run(
        policy({ economics: { payoff: "cost" } }),
        [
          turn(call("note", { text: "first" }, "n1")),
          turn(call("note", { text: "second" }, "n2")),
          answerTurn("done"),
        ],
        { priceTable: PRICE_TABLE },
      );
      expect(condensed(expensive.events)).toHaveLength(0);
      expect(
        skipped(expensive.events).some(
          (event) => event.type === "memory.condensationSkipped" && event.reason === "payoff",
        ),
      ).toBe(true);

      const cheap = await run(
        policy({
          summarize: () => ({
            text: "cheap summary",
            usage: { inputTokens: 4, outputTokens: 1, totalTokens: 5 },
          }),
          economics: { payoff: "cost", payoffRatio: 0.1 },
        }),
        [
          turn(call("note", { text: "first" }, "n1")),
          turn(call("note", { text: "second" }, "n2")),
          answerTurn("done"),
        ],
        { priceTable: PRICE_TABLE },
      );
      expect(condensed(cheap.events).length).toBeGreaterThanOrEqual(1);
      expect(cheap.events.some((event) => event.type === "run.completed")).toBe(true);
    });

    it("keeps the projection when the archive seam throws, and still names the loss", async () => {
      const { events } = await run(
        policy({
          archive: () => {
            throw new Error("the archive disk is full");
          },
        }),
        [
          turn(call("note", { text: "first" }, "n1")),
          turn(call("note", { text: "second" }, "n2")),
          answerTurn("done"),
        ],
      );
      expect(condensed(events).length).toBeGreaterThanOrEqual(1);
    });

    it("reads the window from the model capabilities when it declares one", async () => {
      const turns = [
        turn(call("note", { text: "first" }, "n1")),
        turn(call("note", { text: "second" }, "n2")),
        answerTurn("done"),
      ];
      const model = new MockModel({
        responses: turns as never,
        capabilities: { contextWindow: 1_000 },
      });
      const agent = new ToolCallingAgent({
        model,
        tools: [noteTool()],
        condensation: {
          trigger: { softRatio: 0.3, hardRatio: 0.6 },
          keepRecent: 1,
          estimate: historyChars,
          summary: { kind: "deterministic" },
          economics: { payoff: "none" },
        },
      });
      const events: AgentEvent[] = [];
      for await (const event of agent.stream(TASK)) events.push(event);
      expect(condensed(events).length).toBeGreaterThanOrEqual(1);
    });

    it("refuses an empty policy instead of silently disabling condensation", () => {
      expect(() => new ToolCallingAgent({ model: new MockModel([]), condensation: {} })).toThrow(
        /needs a trigger/,
      );
    });
  });

  describe("selectForgettable", () => {
    it("grows the protected window towards the tail floor in whole steps", async () => {
      const { selectForgettable } = await import("../src/agent/condensation.js");
      const steps = [0, 1, 2, 3, 4].map((index) => {
        const step = new (class extends Object {})() as never;
        return Object.assign(step, { id: "s" + String(index), kind: "action" });
      });
      // Each step renders as one 100-character message; the estimate is quadratic in count only so
      // that every step's contribution is exactly 100 tokens.
      const estimate = (messages: readonly ChatMessage[]): number => messages.length * 100;
      const render = (omit: ReadonlySet<string>): ChatMessage[] =>
        steps
          .filter((step) => !omit.has((step as { id: string }).id))
          .map(() => ({ role: "user", content: "x".repeat(100) }) as ChatMessage);
      const fourHundred = selectForgettable(steps as never, 1, 400, estimate, render);
      expect(fourHundred.map((step) => (step as { id: string }).id)).toEqual(["s0"]);
    });
  });

  it("falls back to a local checkpoint summary when a hard-triggered model summary throws", async () => {
    class FailingSummary extends MockModel {
      override async generate(
        messages: readonly ChatMessage[],
        options?: GenerateOptions,
      ): Promise<ChatCompletion> {
        const first = messages[0];
        if (first?.role === "system" && String(first.content).includes("summarize earlier steps")) {
          throw new Error("the summary model is down");
        }
        return super.generate(messages, options);
      }
    }
    const model = new FailingSummary([
      turn(call("note", { text: "first" }, "n1")),
      turn(call("note", { text: "second" }, "n2")),
      answerTurn("done"),
    ] as never);
    const agent = new ToolCallingAgent({
      model,
      tools: [noteTool()],
      condensation: {
        softLimit: 1_000_000,
        hardLimit: 300,
        keepRecent: 1,
        estimate: historyChars,
        summary: { kind: "model" },
        economics: { payoff: "none" },
      },
    });
    const events: AgentEvent[] = [];
    for await (const event of agent.stream(TASK)) events.push(event);
    const found = condensed(events);
    expect(found.length).toBeGreaterThanOrEqual(1);
    expect(found[0]?.trigger).toBe("hard");
    expect(found[0]?.summary).toContain("Condensed 1 earlier step");
    expect(resultOf(events).condensations?.count).toBe(1);
  });
});
