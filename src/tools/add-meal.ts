import { z } from "zod";
import { randomUUID } from "node:crypto";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { PaprikaClient } from "../paprika-client.js";
import type { Meal } from "../types.js";

export function registerAddMeal(server: McpServer, client: PaprikaClient) {
  server.tool(
    "add_meal",
    "Add a recipe to the meal plan for a specific date",
    {
      recipe_uid: z.string().describe("Recipe UID to add to meal plan"),
      name: z.string().describe("Meal name (usually recipe name)"),
      date: z.string().describe("Date for the meal (YYYY-MM-DD)"),
      type: z
        .number()
        .optional()
        .describe("Meal type index (0=breakfast, 1=lunch, 2=dinner)"),
    },
    async ({ recipe_uid, name, date, type: mealType }) => {
      const meal: Meal = {
        uid: randomUUID().toUpperCase(),
        name,
        date,
        type: mealType ?? 2,
        type_uid: "",
        recipe_uid,
        order_flag: 0,
      };

      await client.addMeals([meal]);

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              {
                message: "Meal added to plan",
                uid: meal.uid,
                name: meal.name,
                date: meal.date,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );
}
