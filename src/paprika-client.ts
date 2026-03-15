import { gzipSync } from "node:zlib";
import { randomUUID } from "node:crypto";
import type {
  ApiResponse,
  Category,
  GroceryItem,
  Meal,
  Recipe,
  RecipeItem,
} from "./types.js";

const BASE_URL = "https://www.paprikaapp.com/api/v1/sync";

export class PaprikaClient {
  private authHeader: string;

  // Caches
  private recipeListCache: RecipeItem[] | null = null;
  private recipeCacheByUid = new Map<string, { hash: string; recipe: Recipe }>();
  private categoriesCache: Category[] | null = null;

  constructor(email: string, password: string) {
    this.authHeader =
      "Basic " + Buffer.from(`${email}:${password}`).toString("base64");
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: {
        Authorization: this.authHeader,
        ...init?.headers,
      },
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Paprika API ${res.status}: ${text}`);
    }

    const json = (await res.json()) as ApiResponse<T>;
    return json.result;
  }

  async listRecipes(): Promise<RecipeItem[]> {
    if (this.recipeListCache) return this.recipeListCache;
    const items = await this.request<RecipeItem[]>("/recipes/");
    this.recipeListCache = items;
    return items;
  }

  async getRecipe(uid: string): Promise<Recipe> {
    const items = await this.listRecipes();
    const item = items.find((r) => r.uid === uid);
    const currentHash = item?.hash;

    const cached = this.recipeCacheByUid.get(uid);
    if (cached && currentHash && cached.hash === currentHash) {
      return cached.recipe;
    }

    const recipe = await this.request<Recipe>(`/recipe/${uid}/`);
    this.recipeCacheByUid.set(uid, {
      hash: recipe.hash,
      recipe,
    });
    return recipe;
  }

  async getAllRecipes(): Promise<Recipe[]> {
    const items = await this.listRecipes();
    return Promise.all(items.map((item) => this.getRecipe(item.uid)));
  }

  async listCategories(): Promise<Category[]> {
    if (this.categoriesCache) return this.categoriesCache;
    const categories = await this.request<Category[]>("/categories/");
    this.categoriesCache = categories;
    return categories;
  }

  async listMeals(): Promise<Meal[]> {
    return this.request<Meal[]>("/meals/");
  }

  async listGroceries(): Promise<GroceryItem[]> {
    return this.request<GroceryItem[]>("/groceries/");
  }

  async createRecipe(
    fields: Partial<Recipe> & { name: string }
  ): Promise<Recipe> {
    const uid = randomUUID().toUpperCase();
    const now = new Date().toISOString().replace("T", " ").slice(0, 19);

    const recipe: Recipe = {
      uid,
      name: fields.name,
      ingredients: fields.ingredients ?? "",
      directions: fields.directions ?? "",
      notes: fields.notes ?? "",
      nutritional_info: fields.nutritional_info ?? "",
      description: fields.description ?? "",
      prep_time: fields.prep_time ?? "",
      cook_time: fields.cook_time ?? "",
      total_time: fields.total_time ?? "",
      servings: fields.servings ?? "",
      difficulty: fields.difficulty ?? "",
      scale: fields.scale ?? null,
      source: fields.source ?? "",
      source_url: fields.source_url ?? "",
      image_url: fields.image_url ?? "",
      photo: null,
      photo_hash: null,
      photo_url: null,
      photo_large: null,
      on_favorites: fields.on_favorites ?? false,
      on_grocery_list: fields.on_grocery_list ?? false,
      in_trash: false,
      is_pinned: fields.is_pinned ?? false,
      rating: fields.rating ?? 0,
      categories: fields.categories ?? [],
      created: now,
      hash: "",
    };

    await this.uploadRecipe(uid, recipe);
    this.invalidateRecipeListCache();
    return recipe;
  }

  async updateRecipe(
    uid: string,
    updates: Partial<Omit<Recipe, "uid" | "hash">>
  ): Promise<Recipe> {
    const existing = await this.getRecipe(uid);
    const updated: Recipe = { ...existing, ...updates, uid, hash: "" };
    await this.uploadRecipe(uid, updated);
    this.invalidateRecipeCache(uid);
    return updated;
  }

  async addGroceryItems(items: GroceryItem[]): Promise<void> {
    const gzipped = gzipSync(Buffer.from(JSON.stringify(items)));
    const formData = new FormData();
    formData.append("data", new Blob([gzipped]), "data.gz");
    await this.request("/groceries/", { method: "POST", body: formData });
  }

  async addMeals(meals: Meal[]): Promise<void> {
    const gzipped = gzipSync(Buffer.from(JSON.stringify(meals)));
    const formData = new FormData();
    formData.append("data", new Blob([gzipped]), "data.gz");
    await this.request("/meals/", { method: "POST", body: formData });
  }

  private async uploadRecipe(uid: string, recipe: Recipe): Promise<void> {
    const gzipped = gzipSync(Buffer.from(JSON.stringify(recipe)));
    const formData = new FormData();
    formData.append("data", new Blob([gzipped]), "data.gz");
    await this.request(`/recipe/${uid}/`, { method: "POST", body: formData });
  }

  private invalidateRecipeListCache(): void {
    this.recipeListCache = null;
  }

  private invalidateRecipeCache(uid: string): void {
    this.recipeCacheByUid.delete(uid);
    this.recipeListCache = null;
  }
}
