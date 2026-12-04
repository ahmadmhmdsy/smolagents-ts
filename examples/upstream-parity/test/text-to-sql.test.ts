import { afterEach, describe, expect, it } from "vitest";
import { CodeAgent, type AgentEvent } from "@smolagents-ts/core";
import { QuickJSExecutor } from "@smolagents-ts/exec-quickjs";
import { createReceiptsDatabase, sqlEngineTool } from "../src/text-to-sql.js";
import { directToolContext, scriptedCodeModel } from "../src/model-scripts.js";

/**
 * The upstream run asks which client had the most expensive receipt. The recreation builds the
 * same table, runs the same generated SQL through the tool, and asserts the name that answers
 * the question.
 */
describe("text_to_sql recreation", () => {
  const databases: Array<ReturnType<typeof createReceiptsDatabase>> = [];
  const open = () => {
    const db = createReceiptsDatabase();
    databases.push(db);
    return db;
  };
  afterEach(() => {
    for (const db of databases.splice(0)) db.close();
  });

  it("answers the question by executing SQL through the tool", async () => {
    const database = open();
    const agent = new CodeAgent({
      model: scriptedCodeModel([
        {
          thought:
            "I can query the receipts table directly for the customer with the highest price.",
          code: [
            'const rows = await sql_engine({ query: "SELECT customer_name FROM receipts ORDER BY price DESC LIMIT 1" });',
            "final_answer(rows);",
          ].join("\n"),
        },
      ]),
      tools: [sqlEngineTool(database)],
      executor: new QuickJSExecutor(),
    });

    const events: AgentEvent[] = [];
    let result;
    for await (const event of agent.stream(
      "Can you give me the name of the client who got the most expensive receipt?",
    )) {
      events.push(event);
      if (event.type === "run.completed") result = event.result;
    }
    if (result === undefined) throw new Error("the run did not complete");
    expect(String(result.output)).toContain("Woodrow Wilson");
  });

  it("returns one JSON object per row", async () => {
    const database = open();
    const sqlEngine = sqlEngineTool(database);
    const output = await sqlEngine.execute(
      { query: "SELECT customer_name, price FROM receipts ORDER BY receipt_id" },
      directToolContext(),
    );
    const lines = String(output).split("\n");
    expect(lines).toHaveLength(4);
    expect(JSON.parse(lines[0] ?? "{}")).toEqual({ customer_name: "Alan Payne", price: 12.06 });
  });
});
