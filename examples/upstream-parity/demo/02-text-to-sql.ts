import { CodeAgent } from "@smolagents-ts/core";
import { QuickJSExecutor } from "@smolagents-ts/exec-quickjs";
import { createReceiptsDatabase, sqlEngineTool } from "../src/text-to-sql.js";
import { scriptedCodeModel } from "../src/model-scripts.js";
import {
  printDivider,
  printFacts,
  printHeader,
  printResult,
  printTask,
  runAsScript,
  streamRun,
} from "./transcript.js";

/**
 * Upstream: examples/text_to_sql.py
 *
 * The model writes SQL, the program runs it through a tool, and the answer is a row. What to
 * watch: the question names no column, so the tool description is what tells the model the
 * schema; the SQL is really executed against a real database.
 */

const TASK = "Can you give me the name of the client who got the most expensive receipt?";

export async function main(): Promise<void> {
  printHeader({
    index: 2,
    total: 9,
    slug: "text-to-sql",
    upstream: "examples/text_to_sql.py",
    shows:
      "A CodeAgent turns a question into a SQL query and runs it through the sql_engine tool. " +
      "The table, the four seed rows and the answer are upstream's; only the SQL dialect's " +
      "driver changed.",
    substitutes:
      "Upstream builds the in-memory table with SQLAlchemy; this runs on Node's built-in " +
      "node:sqlite driver, so no dependency is involved. The generated SQL is scripted because " +
      "there is no live model.",
  });

  printTask(TASK);

  const database = createReceiptsDatabase();
  try {
    const agent = new CodeAgent({
      model: scriptedCodeModel([
        {
          thought:
            "I can query the receipts table directly for the customer with the highest price.",
          code: [
            "const rows = await sql_engine({",
            '  query: "SELECT customer_name FROM receipts ORDER BY price DESC LIMIT 1"',
            "});",
            "final_answer(rows);",
          ].join("\n"),
        },
      ]),
      tools: [sqlEngineTool(database)],
      executor: new QuickJSExecutor(),
    });

    const { result } = await streamRun(agent, TASK);

    printResult(result);
    printFacts(result);
    console.log("");
    console.log(
      "  The answer is a row read back from the database, not a sentence the model wrote.",
    );
  } finally {
    database.close();
  }

  printDivider();
}

runAsScript(import.meta.url, main);
