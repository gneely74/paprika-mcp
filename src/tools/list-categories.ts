import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { PaprikaClient } from "../paprika-client.js";

export function registerListCategories(
  server: McpServer,
  client: PaprikaClient
) {
  server.tool(
    "list_categories",
    "List all recipe categories with hierarchy information",
    {},
    async () => {
      const categories = await client.listCategories();

      const topLevel = categories.filter((c) => !c.parent_uid);
      const children = categories.filter((c) => c.parent_uid);

      const tree = topLevel
        .sort((a, b) => a.order_flag - b.order_flag)
        .map((parent) => ({
          uid: parent.uid,
          name: parent.name,
          children: children
            .filter((c) => c.parent_uid === parent.uid)
            .sort((a, b) => a.order_flag - b.order_flag)
            .map((c) => ({ uid: c.uid, name: c.name })),
        }));

      // Include any orphaned children as top-level
      const parentUids = new Set(topLevel.map((p) => p.uid));
      const orphans = children
        .filter((c) => !parentUids.has(c.parent_uid!))
        .map((c) => ({ uid: c.uid, name: c.name, children: [] }));

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify([...tree, ...orphans], null, 2),
          },
        ],
      };
    }
  );
}
