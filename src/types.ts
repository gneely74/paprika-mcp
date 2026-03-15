/** Lightweight reference returned by GET /sync/recipes/ */
export interface RecipeItem {
  uid: string;
  hash: string;
}

/** Full recipe from GET /sync/recipe/{uid}/ */
export interface Recipe {
  uid: string;
  name: string;
  ingredients: string;
  directions: string;
  notes: string;
  nutritional_info: string;
  description: string;
  prep_time: string;
  cook_time: string;
  total_time: string;
  servings: string;
  difficulty: string;
  scale: string | null;
  source: string;
  source_url: string;
  image_url: string;
  photo: string | null;
  photo_hash: string | null;
  photo_url: string | null;
  photo_large: string | null;
  on_favorites: boolean;
  on_grocery_list: boolean;
  in_trash: boolean;
  is_pinned: boolean;
  rating: number;
  categories: string[];
  created: string;
  hash: string;
}

export interface Category {
  uid: string;
  name: string;
  order_flag: number;
  parent_uid: string | null;
}

export interface Meal {
  uid: string;
  name: string;
  date: string;
  type: number;
  type_uid: string;
  recipe_uid: string | null;
  order_flag: number;
}

export interface GroceryItem {
  uid: string;
  name: string;
  ingredient: string;
  aisle: string;
  aisle_uid: string;
  list_uid: string;
  recipe: string | null;
  recipe_uid: string | null;
  quantity: string;
  instruction: string;
  purchased: boolean;
  separate: boolean;
  order_flag: number;
}

export interface ApiResponse<T> {
  result: T;
}
