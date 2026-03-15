import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { PaprikaClient } from "../paprika-client.js";

export function registerCreateRecipe(
  server: McpServer,
  client: PaprikaClient
) {
  server.tool(
    "create_recipe",
    "Create a new recipe. Only name is required; all other fields are optional.",
    {
      name: z.string().describe("Recipe name"),
      ingredients: z
        .string()
        .optional()
        .describe("Ingredients, one per line"),
      directions: z.string().optional().describe("Step-by-step directions"),
      notes: z.string().optional().describe("Recipe notes"),
      description: z
        .string()
        .optional()
        .describe("Short recipe description"),
      prep_time: z.string().optional().describe('Prep time (e.g. "30 mins")'),
      cook_time: z.string().optional().describe('Cook time (e.g. "1 hour")'),
      total_time: z
        .string()
        .optional()
        .describe('Total time (e.g. "1 hour 30 mins")'),
      servings: z.string().optional().describe('Servings (e.g. "4")'),
      difficulty: z
        .string()
        .optional()
        .describe("Difficulty (Easy, Medium, Hard)"),
      source: z.string().optional().describe("Recipe source/attribution"),
      source_url: z.string().optional().describe("Source URL"),
      nutritional_info: z
        .string()
        .optional()
        .describe("Nutritional information"),
      rating: z.number().min(0).max(5).optional().describe("Rating 0-5"),
      categories: z
        .array(z.string())
        .optional()
        .describe("Category UIDs to assign"),
    },
    async (params) => {
      const recipe = await client.createRecipe(params);

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              { message: "Recipe created", uid: recipe.uid, name: recipe.name },
              null,
              2
            ),
          },
        ],
      };
    }
  );
}
