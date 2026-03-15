#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { PaprikaClient } from "./paprika-client.js";
import { registerListRecipes } from "./tools/list-recipes.js";
import { registerSearchRecipes } from "./tools/search-recipes.js";
import { registerGetRecipe } from "./tools/get-recipe.js";
import { registerListCategories } from "./tools/list-categories.js";
import { registerListMeals } from "./tools/list-meals.js";
import { registerListGroceries } from "./tools/list-groceries.js";
import { registerCreateRecipe } from "./tools/create-recipe.js";
import { registerUpdateRecipe } from "./tools/update-recipe.js";
import { registerAddGroceryItem } from "./tools/add-grocery-item.js";
import { registerAddMeal } from "./tools/add-meal.js";

const email = process.env.PAPRIKA_EMAIL;
const password = process.env.PAPRIKA_PASSWORD;

if (!email || !password) {
  console.error(
    "PAPRIKA_EMAIL and PAPRIKA_PASSWORD environment variables are required"
  );
  process.exit(1);
}

const client = new PaprikaClient(email, password);

const server = new McpServer({
  name: "paprika-mcp",
  version: "1.0.0",
});

// Read tools
registerListRecipes(server, client);
registerSearchRecipes(server, client);
registerGetRecipe(server, client);
registerListCategories(server, client);
registerListMeals(server, client);
registerListGroceries(server, client);

// Write tools (no delete)
registerCreateRecipe(server, client);
registerUpdateRecipe(server, client);
registerAddGroceryItem(server, client);
registerAddMeal(server, client);

const transport = new StdioServerTransport();
await server.connect(transport);
