import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { PaprikaClient } from "../paprika-client.js";

export function registerUpdateRecipe(
  server: McpServer,
  client: PaprikaClient
) {
  server.tool(
    "update_recipe",
    "Update specific fields of an existing recipe by uid. Only provided fields are changed; everything else is preserved.",
    {
      uid: z.string().describe("Recipe UID to update"),
      name: z.string().optional().describe("New recipe name"),
      ingredients: z.string().optional().describe("New ingredients list"),
      directions: z.string().optional().describe("New directions"),
      notes: z.string().optional().describe("New notes"),
      description: z.string().optional().describe("New description"),
      prep_time: z.string().optional().describe("New prep time"),
      cook_time: z.string().optional().describe("New cook time"),
      total_time: z.string().optional().describe("New total time"),
      servings: z.string().optional().describe("New servings"),
      difficulty: z.string().optional().describe("New difficulty"),
      source: z.string().optional().describe("New source"),
      source_url: z.string().optional().describe("New source URL"),
      nutritional_info: z
        .string()
        .optional()
        .describe("New nutritional info"),
      rating: z.number().min(0).max(5).optional().describe("New rating 0-5"),
      on_favorites: z.boolean().optional().describe("Set favorite status"),
      categories: z
        .array(z.string())
        .optional()
        .describe("New category UIDs (replaces existing)"),
    },
    async ({ uid, ...updates }) => {
      // Filter out undefined values
      const cleanUpdates = Object.fromEntries(
        Object.entries(updates).filter(([, v]) => v !== undefined)
      );

      if (Object.keys(cleanUpdates).length === 0) {
        return {
          content: [
            {
              type: "text" as const,
              text: "No fields provided to update",
            },
          ],
          isError: true,
        };
      }

      const recipe = await client.updateRecipe(uid, cleanUpdates);

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              {
                message: "Recipe updated",
                uid: recipe.uid,
                name: recipe.name,
                updated_fields: Object.keys(cleanUpdates),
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
