import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { PaprikaClient } from "../paprika-client.js";

export function registerListMeals(server: McpServer, client: PaprikaClient) {
  server.tool(
    "list_meals",
    "List meal plan entries. Optionally filter by date range (YYYY-MM-DD).",
    {
      start_date: z
        .string()
        .optional()
        .describe("Start date filter (YYYY-MM-DD)"),
      end_date: z
        .string()
        .optional()
        .describe("End date filter (YYYY-MM-DD)"),
    },
    async ({ start_date, end_date }) => {
      let meals = await client.listMeals();

      if (start_date) {
        meals = meals.filter((m) => m.date >= start_date);
      }
      if (end_date) {
        meals = meals.filter((m) => m.date <= end_date);
      }

      meals.sort((a, b) => a.date.localeCompare(b.date));

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(meals, null, 2),
          },
        ],
      };
    }
  );
}
