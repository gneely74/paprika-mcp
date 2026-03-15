import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { PaprikaClient } from "../paprika-client.js";

export function registerSearchRecipes(
  server: McpServer,
  client: PaprikaClient
) {
  server.tool(
    "search_recipes",
    "Full-text search across recipe name, ingredients, directions, notes, source, and description. Returns matching recipes with context snippets.",
    { query: z.string().describe("Search query") },
    async ({ query }) => {
      const recipes = await client.getAllRecipes();
      const lowerQuery = query.toLowerCase();

      const searchFields = [
        "name",
        "ingredients",
        "directions",
        "notes",
        "source",
        "description",
      ] as const;

      const results = recipes
        .filter((r) => !r.in_trash)
        .map((recipe) => {
          const matches: { field: string; snippet: string }[] = [];
          for (const field of searchFields) {
            const value = recipe[field];
            if (!value) continue;
            const idx = value.toLowerCase().indexOf(lowerQuery);
            if (idx === -1) continue;
            const start = Math.max(0, idx - 40);
            const end = Math.min(value.length, idx + query.length + 40);
            const snippet =
              (start > 0 ? "..." : "") +
              value.slice(start, end).trim() +
              (end < value.length ? "..." : "");
            matches.push({ field, snippet });
          }
          if (matches.length === 0) return null;
          return {
            uid: recipe.uid,
            name: recipe.name,
            matches,
          };
        })
        .filter(Boolean);

      return {
        content: [
          {
            type: "text" as const,
            text:
              results.length > 0
                ? JSON.stringify(results, null, 2)
                : `No recipes found matching "${query}"`,
          },
        ],
      };
    }
  );
}
