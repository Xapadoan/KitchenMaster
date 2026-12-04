import { Result } from "../../../toolBox/result/implementations/result";
import {
	type IValidate,
	type ValidationError,
	ValidationErrorCode,
} from "../../../toolBox/validation/validation.interface";
import type { RecipePreview } from "../../interfaces/recipe-preview";

export type ShpLsPrsrRecipePreview = {
	Id: number;
	Name: string;
};

export function ShpLsPrsrRecipePreviewAdapter(
	shplsprsr: ShpLsPrsrRecipePreview,
): RecipePreview {
	return {
		id: shplsprsr.Id,
		name: shplsprsr.Name,
	};
}

export class ShpLsPrsrRecipePreviewValidator
	implements IValidate<ShpLsPrsrRecipePreview>
{
	validate(item: unknown): Result<ShpLsPrsrRecipePreview, ValidationError> {
		if (!item || typeof item !== "object") {
			return Result.err({ code: ValidationErrorCode.NOT_AN_OBJECT, path: "." });
		}

		const asRecipePreview = item as ShpLsPrsrRecipePreview;
		if (typeof asRecipePreview.Id !== "number") {
			return Result.err({ code: ValidationErrorCode.NOT_A_NUMBER, path: "Id" });
		}

		if (typeof asRecipePreview.Name !== "string") {
			return Result.err({
				code: ValidationErrorCode.NOT_A_STRING,
				path: "Name",
			});
		}

		return Result.ok(asRecipePreview);
	}
}

export type ShpLsPrsrFindRecipeResponse = {
	Recipes: ShpLsPrsrRecipePreview[];
};

export class ShpLsPrsrFindRecipeResponseValidator
	implements IValidate<ShpLsPrsrFindRecipeResponse>
{
	constructor(
		private readonly previewValidator: IValidate<ShpLsPrsrRecipePreview>,
	) {}

	validate(
		item: unknown,
	): Result<ShpLsPrsrFindRecipeResponse, ValidationError> {
		if (!item || typeof item !== "object") {
			return Result.err({ code: ValidationErrorCode.NOT_AN_OBJECT, path: "." });
		}

		const asResponse = item as ShpLsPrsrFindRecipeResponse;
		if (!Array.isArray(asResponse.Recipes)) {
			return Result.err({ code: ValidationErrorCode.NOT_AN_ARRAY, path: "." });
		}

		let recipePreviewError: ValidationError | null = null;
		const hasInvalidRecipePreview = asResponse.Recipes.some((recipe) => {
			const previewValidation = this.previewValidator.validate(recipe);

			if (previewValidation.isErr()) {
				recipePreviewError = previewValidation.unwrapErr();
				return true;
			}

			return false;
		});
		if (hasInvalidRecipePreview && recipePreviewError) {
			return Result.err({
				code: ValidationErrorCode.INTERNAL_VALIDATION_FAILED,
				path: "Recipes",
				error: recipePreviewError,
			});
		}

		return Result.ok(asResponse);
	}
}
