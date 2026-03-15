import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { PaprikaClient } from "../paprika-client.js";

export function registerListRecipes(server: McpServer, client: PaprikaClient) {
  server.tool(
    "list_recipes",
    "List all recipes with name, uid, and categories. Optionally filter by category name.",
    { category: z.string().optional().describe("Filter by category name") },
    async ({ category }) => {
      const [recipes, categories] = await Promise.all([
        client.getAllRecipes(),
        client.listCategories(),
      ]);

      const categoryMap = new Map(categories.map((c) => [c.uid, c.name]));

      let filtered = recipes.filter((r) => !r.in_trash);
      if (category) {
        const lowerCat = category.toLowerCase();
        filtered = filtered.filter((r) =>
          r.categories.some(
            (cuid) => categoryMap.get(cuid)?.toLowerCase() === lowerCat
          )
        );
      }

      const items = filtered.map((r) => ({
        uid: r.uid,
        name: r.name,
        categories: r.categories
          .map((cuid) => categoryMap.get(cuid))
          .filter(Boolean),
        on_favorites: r.on_favorites,
        rating: r.rating,
      }));

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(items, null, 2),
          },
        ],
      };
    }
  );
}
