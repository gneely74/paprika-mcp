import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { PaprikaClient } from "../paprika-client.js";

export function registerListGroceries(
  server: McpServer,
  client: PaprikaClient
) {
  server.tool(
    "list_groceries",
    "List current grocery list items with aisle, quantity, and purchase status",
    {},
    async () => {
      const groceries = await client.listGroceries();

      const items = groceries.map((g) => ({
        uid: g.uid,
        name: g.name,
        quantity: g.quantity,
        aisle: g.aisle,
        recipe: g.recipe,
        purchased: g.purchased,
        instruction: g.instruction,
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
