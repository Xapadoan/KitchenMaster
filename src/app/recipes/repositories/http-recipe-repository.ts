import { HttpClient } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Result } from "../../toolBox/result/implementations/result";
import type { ValidationError } from "../../toolBox/validation/validation.interface";
import { ShpLsPrsrIngredientValidator } from "../external-apis/shplsprsr/shplsprsr-ingredient";
import {
	ShpLsPrsrRecipeAdapter,
	ShpLsPrsrRecipeValidator,
} from "../external-apis/shplsprsr/shplsprsr-recipe";
import {
	ShpLsPrsrFindRecipeResponseValidator,
	ShpLsPrsrRecipePreviewAdapter,
	ShpLsPrsrRecipePreviewValidator,
} from "../external-apis/shplsprsr/shplsprsr-recipe-preview";
import type { IRecipeRepository } from "./recipes-repository.interface";

@Injectable({ providedIn: "root" })
export class HttpRecipeRepository implements IRecipeRepository {
	constructor(
		@Inject(HttpClient)
		private readonly httpClient: HttpClient,
	) {}

	async get(id: string) {
		const fileContent: string = await new Promise((resolve) => {
			this.httpClient
				.get(`http://localhost:8040/recipe/${id}`, { responseType: "text" })
				.subscribe((text) => {
					resolve(text);
				});
		});
		const rawJSON = JSON.parse(fileContent);

		const ingredientValidator = new ShpLsPrsrIngredientValidator();
		const recipeValidator = new ShpLsPrsrRecipeValidator(ingredientValidator);
		const result = recipeValidator.validate(rawJSON);
		if (result.isErr()) {
			return Result.err({
				code: HttpRecipeRepositoryErrorCode.VALIDATION_ERROR,
				error: result.unwrapErr(),
			});
		}

		const recipe = ShpLsPrsrRecipeAdapter(result.unwrap());
		return Result.ok(recipe);
	}

	async find() {
		const responseBody: string = await new Promise((resolve) => {
			this.httpClient
				.get("http://localhost:8040/recipe", { responseType: "text" })
				.subscribe(resolve);
		});
		const previewValidator = new ShpLsPrsrRecipePreviewValidator();
		const responseValidator = new ShpLsPrsrFindRecipeResponseValidator(
			previewValidator,
		);
		const validationResult = responseValidator.validate(
			JSON.parse(responseBody),
		);
		if (validationResult.isErr()) {
			return Result.err({
				code: HttpRecipeRepositoryErrorCode.VALIDATION_ERROR,
				error: validationResult.unwrapErr(),
			});
		}

		const recipePreviews = validationResult
			.unwrap()
			.Recipes.map((p) => ShpLsPrsrRecipePreviewAdapter(p));
		return Result.ok(recipePreviews);
	}
}

export type HttpRecipeRepositoryError = HttpRecipeRepositoryValidationError;

export type HttpRecipeRepositoryValidationError = {
	code: HttpRecipeRepositoryErrorCode.VALIDATION_ERROR;
	error: ValidationError;
};

enum HttpRecipeRepositoryErrorCode {
	VALIDATION_ERROR,
}
