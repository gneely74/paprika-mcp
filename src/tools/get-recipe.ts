import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { PaprikaClient } from "../paprika-client.js";

export function registerGetRecipe(server: McpServer, client: PaprikaClient) {
  server.tool(
    "get_recipe",
    "Get full recipe details by uid or by title (case-insensitive). Optionally select specific fields.",
    {
      uid: z.string().optional().describe("Recipe UID"),
      title: z.string().optional().describe("Recipe title (case-insensitive)"),
      fields: z
        .array(z.string())
        .optional()
        .describe("Specific fields to return (e.g. ['ingredients', 'directions'])"),
    },
    async ({ uid, title, fields }) => {
      if (!uid && !title) {
        return {
          content: [
            {
              type: "text" as const,
              text: "Either uid or title must be provided",
            },
          ],
          isError: true,
        };
      }

      let recipeUid = uid;

      if (!recipeUid && title) {
        const recipes = await client.getAllRecipes();
        const lowerTitle = title.toLowerCase();
        const match = recipes.find(
          (r) => r.name.toLowerCase() === lowerTitle
        );
        if (!match) {
          const fuzzy = recipes.filter((r) =>
            r.name.toLowerCase().includes(lowerTitle)
          );
          if (fuzzy.length === 1) {
            recipeUid = fuzzy[0].uid;
          } else if (fuzzy.length > 1) {
            return {
              content: [
                {
                  type: "text" as const,
                  text: `Multiple recipes match "${title}": ${fuzzy.map((r) => `${r.name} (${r.uid})`).join(", ")}`,
                },
              ],
            };
          } else {
            return {
              content: [
                {
                  type: "text" as const,
                  text: `No recipe found matching "${title}"`,
                },
              ],
            };
          }
        } else {
          recipeUid = match.uid;
        }
      }

      const recipe = await client.getRecipe(recipeUid!);

      let result: Record<string, unknown>;
      if (fields && fields.length > 0) {
        result = { uid: recipe.uid, name: recipe.name };
        for (const f of fields) {
          if (f in recipe) {
            result[f] = (recipe as unknown as Record<string, unknown>)[f];
          }
        }
      } else {
        result = { ...recipe };
      }

      // Resolve category names
      if (result.categories && Array.isArray(result.categories)) {
        const cats = await client.listCategories();
        const catMap = new Map(cats.map((c) => [c.uid, c.name]));
        result.category_names = (result.categories as string[])
          .map((cuid) => catMap.get(cuid))
          .filter(Boolean);
      }

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }
  );
}
