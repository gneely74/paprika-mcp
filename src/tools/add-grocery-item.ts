import { z } from "zod";
import { randomUUID } from "node:crypto";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { PaprikaClient } from "../paprika-client.js";
import type { GroceryItem } from "../types.js";

export function registerAddGroceryItem(
  server: McpServer,
  client: PaprikaClient
) {
  server.tool(
    "add_grocery_item",
    "Add an item to the grocery list",
    {
      name: z.string().describe("Item name"),
      quantity: z.string().optional().describe('Quantity (e.g. "2 lbs")'),
      aisle: z.string().optional().describe("Aisle name"),
      instruction: z
        .string()
        .optional()
        .describe("Preparation instruction"),
    },
    async ({ name, quantity, aisle, instruction }) => {
      const item: GroceryItem = {
        uid: randomUUID().toUpperCase(),
        name,
        ingredient: name,
        aisle: aisle ?? "",
        aisle_uid: "",
        list_uid: "",
        recipe: null,
        recipe_uid: null,
        quantity: quantity ?? "",
        instruction: instruction ?? "",
        purchased: false,
        separate: false,
        order_flag: 0,
      };

      await client.addGroceryItems([item]);

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              { message: "Grocery item added", uid: item.uid, name: item.name },
              null,
              2
            ),
          },
        ],
      };
    }
  );
}
