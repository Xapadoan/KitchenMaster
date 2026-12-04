import { CommonModule } from "@angular/common";
import { Component, Inject, model } from "@angular/core";
import type { FormValueControl } from "@angular/forms/signals";
import { MatButtonModule } from "@angular/material/button";
import { MatChipsModule } from "@angular/material/chips";
import { MatDialog } from "@angular/material/dialog";
import { MatIconModule } from "@angular/material/icon";

import { SelectRecipeIdDialog } from "../../../recipes/components/select-recipe-id-dialog/select-recipe-id-dialog";
import type { RecipePreview } from "../../../recipes/interfaces/recipe-preview";

@Component({
	selector: "app-menus-recipe-ids-input",
	imports: [
		CommonModule,
		MatIconModule,
		MatChipsModule,
		MatButtonModule,
		MatIconModule,
	],
	standalone: true,
	templateUrl: "./recipe-ids-input.html",
	styleUrl: "./recipe-ids-input.scss",
})
export class RecipeIdsInput implements FormValueControl<number[]> {
	readonly internalModel = model<RecipePreview[]>([]);
	readonly value = model<number[]>([]);

	constructor(
		@Inject(MatDialog)
		private readonly dialog: MatDialog,
	) {
		this.internalModel.subscribe((previews) => {
			this.value.set(previews.map(({ id }) => id));
		});
	}

	removeRecipe(preview: RecipePreview) {
		this.internalModel.update((model) =>
			model.filter((r) => r.id !== preview.id),
		);
	}

	openDialog() {
		this.dialog.open(SelectRecipeIdDialog, {
			width: "90%",
			enterAnimationDuration: 500,
			exitAnimationDuration: 500,
			data: {
				value: this.internalModel,
			},
		});
	}
}
