import { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import { tool, type Tool } from "@smolagents-ts/core";

/**
 * A recreation of examples/text_to_sql.py: the same in-memory receipts table, the same seed
 * rows and the same single `sql_engine` tool. Upstream builds the table through SQLAlchemy;
 * Node's built-in SQLite driver does the same job here without a dependency.
 */

const ROWS = [
  { receipt_id: 1, customer_name: "Alan Payne", price: 12.06, tip: 1.2 },
  { receipt_id: 2, customer_name: "Alex Mason", price: 23.86, tip: 0.24 },
  { receipt_id: 3, customer_name: "Woodrow Wilson", price: 53.43, tip: 5.43 },
  { receipt_id: 4, customer_name: "Margaret James", price: 21.11, tip: 1.0 },
] as const;

/** Builds the table the example queries, seeded with the upstream rows. */
export function createReceiptsDatabase(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(
    "CREATE TABLE receipts (receipt_id INTEGER PRIMARY KEY, customer_name VARCHAR(16), price FLOAT, tip FLOAT)",
  );
  const insert = db.prepare(
    "INSERT INTO receipts (receipt_id, customer_name, price, tip) VALUES (?, ?, ?, ?)",
  );
  for (const row of ROWS) insert.run(row.receipt_id, row.customer_name, row.price, row.tip);
  return db;
}

/**
 * The example's tool: run one SQL query and return the rows as text. The schema is described
 * in the description because, as upstream puts it, the model reads the description, not the
 * database.
 */
export function sqlEngineTool(db: DatabaseSync): Tool {
  return tool({
    name: "sql_engine",
    description:
      "Allows you to perform SQL queries on the table. Returns a string representation of the result. " +
      "The table is named 'receipts'. Its description is as follows: Columns: receipt_id: INTEGER, " +
      "customer_name: VARCHAR(16), price: FLOAT, tip: FLOAT",
    inputSchema: z.object({
      query: z.string().describe("The query to perform. This should be correct SQL."),
    }),
    execute: ({ query }) => {
      const rows = db.prepare(query).all() as ReadonlyArray<Record<string, unknown>>;
      return rows.map((row) => JSON.stringify(row)).join("\n");
    },
  });
}
