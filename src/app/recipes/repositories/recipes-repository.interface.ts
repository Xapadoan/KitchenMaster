import type { Result } from "../../toolBox/result/implementations/result";
import type { Recipe } from "../interfaces/recipe.interface";
import type { RecipePreview } from "../interfaces/recipe-preview";

export interface IRecipeRepository<E = unknown> {
	get(id: string): Promise<Result<Recipe, E>>;
	find(): Promise<Result<RecipePreview[], E>>;
}
