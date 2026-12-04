import {
	Component,
	computed,
	Inject,
	inject,
	type ModelSignal,
	type OnInit,
	type Signal,
	signal,
	type WritableSignal,
} from "@angular/core";
import {
	MAT_DIALOG_DATA,
	MatDialogContent,
	MatDialogRef,
	MatDialogTitle,
} from "@angular/material/dialog";
import { MatProgressSpinner } from "@angular/material/progress-spinner";
import { MenuCellDirective } from "../../../menus/components/menus-table/menus-table";
import { SelectMenuCheckbox } from "../../../menus/components/select-week-menu-checkbox/select-week-menu-checkbox";
import { HttpShoppingListRepository } from "../../../shopping-lists/repository/http-shopping-list-repository";
import type { RecipePreview } from "../../interfaces/recipe-preview";
import { HttpRecipeRepository } from "../../repositories/http-recipe-repository";
import type { IRecipeRepository } from "../../repositories/recipes-repository.interface";
import { RecipePreviewList } from "../recipe-preview-list/recipe-preview-list";

@Component({
	selector: "app-menus-select-recipe-id-dialog",
	imports: [
		MatDialogContent,
		MatDialogTitle,
		MatProgressSpinner,
		RecipePreviewList,
		SelectMenuCheckbox,
	],
	templateUrl: "./select-recipe-id-dialog.html",
})
export class SelectRecipeIdDialog implements OnInit {
	readonly dialogRef = inject<MatDialogRef<SelectRecipeIdDialog>>(MatDialogRef);
	readonly data = inject<{ value: ModelSignal<RecipePreview[]> }>(
		MAT_DIALOG_DATA,
	);

	constructor(
		@Inject(HttpRecipeRepository)
		private readonly repo: IRecipeRepository,
	) {}

	loading: WritableSignal<boolean> = signal(false);
	error: WritableSignal<string> = signal("");
	recipes: WritableSignal<RecipePreview[]> = signal([]);
	selectedRecipes: WritableSignal<Record<number, RecipePreview>> = signal({});

	ngOnInit(): void {
		this.loadData();
	}

	isChecked(preview: RecipePreview) {
		return this.data.value().some((p) => p.id === preview.id);
	}

	onCheckedChanged(preview: RecipePreview) {
		this.data.value.update((recipes) => {
			const filtered = recipes.filter((p) => p.id !== preview.id);
			if (filtered.length === recipes.length) {
				filtered.push(preview);
			}
			return filtered;
		});
	}

	async loadData() {
		this.loading.set(true);
		this.repo
			.find()
			.then((res) => {
				if (res.isErr()) {
					this.error.set(String(res.unwrapErr()));
				} else {
					this.recipes.set(res.unwrap());
				}
			})
			.catch(() => {
				this.error.set("Unexpected error");
			})
			.finally(() => {
				this.loading.set(false);
			});
	}
}
