import { CommonModule } from "@angular/common";
import {
	Component,
	Inject,
	Input,
	input,
	model,
	type OnChanges,
	signal,
	type WritableSignal,
} from "@angular/core";
import { FormField, form } from "@angular/forms/signals";
import { MatAnchor } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatFormField, MatInput, MatLabel } from "@angular/material/input";
import { MatProgressSpinner } from "@angular/material/progress-spinner";
import { Router } from "@angular/router";
import {
	type DayMenu,
	isKeyOfDayMenu,
	isKeyOfWeekMenuData,
	type WeekMenu,
	type WeekMenuData,
} from "../interfaces/menu.interface";
import { HttpMenuRepository } from "../repositories/http-menu-repository";
import type { IMenuRepository } from "../repositories/menu-repository.interface";
import { MenuCellDirective, MenusTable } from "./menus-table/menus-table";
import { RecipeIdsInput } from "./recipe-ids-input/recipe-ids-input";
import { SelectMenuCheckbox } from "./select-week-menu-checkbox/select-week-menu-checkbox";

type DayTimeMealSelection = Record<keyof DayMenu, boolean>;

type EditMenuModel = {
	title: string;
	recipeIds: string[];
	selectedMeals: Record<keyof WeekMenuData, DayTimeMealSelection>;
};

@Component({
	selector: "app-menus-select-menus",
	imports: [
		CommonModule,
		FormField,
		MatIconModule,
		RecipeIdsInput,
		SelectMenuCheckbox,
		MatFormField,
		MatInput,
		MatLabel,
		MatAnchor,
		MenusTable,
		MenuCellDirective,
	],
	template: `
	<div>
		<mat-form-field>
			<mat-label>Titre</mat-label>
			<input matInput="text" [formField]="editMenuForm.title" />
		</mat-form-field>
		<app-menus-recipe-ids-input [formField]="editMenuForm.recipeIds" />
		<button matButton="elevated" (click)="this.onEditRecipes()">Edit</button>
		<button matButton="elevated" (click)="this.onSaveEdits()">Save</button>
		<app-menus-table>
			@for (day of this.tmpMenuData()|keyvalue; track day.key) {
				@for (time of day.value|keyvalue; track time.key) {
					<ng-template [menuCell]="day.key + '-' + time.key">
						<app-menus-select-week-menu-checkbox [formField]="getMealSelection(day.key, time.key)">
							<p>{{time.value.title}}</p>
						</app-menus-select-week-menu-checkbox>
					</ng-template>
				}
			}
		</app-menus-table>
	`,
	styles: ``,
})
export class SelectMenus implements OnChanges {
	WeekMenu = input.required<WeekMenu | null>();
	tmpMenuData: WritableSignal<WeekMenuData | null> = signal(null);
	@Input({ required: true }) menuId!: string;

	constructor(
		@Inject(HttpMenuRepository)
		private readonly repo: IMenuRepository,

		@Inject(Router)
		private readonly router: Router,
	) {}

	ngOnChanges(): void {
		this.tmpMenuData.set(this.WeekMenu()?.data || null);
	}

	private readonly dayInitState: Record<keyof DayMenu, boolean> = {
		breakfast: false,
		lunch: false,
		dinner: false,
	};
	private readonly selectedMealsInit: Record<
		keyof WeekMenuData,
		Record<keyof DayMenu, boolean>
	> = {
		mon: this.dayInitState,
		tue: this.dayInitState,
		wed: this.dayInitState,
		thu: this.dayInitState,
		fri: this.dayInitState,
		sat: this.dayInitState,
		sun: this.dayInitState,
	};
	private readonly editMenuFormInitState: EditMenuModel = {
		title: "",
		recipeIds: [],
		selectedMeals: this.selectedMealsInit,
	};

	getMealSelection(day: string, time: string) {
		return this.editMenuForm.selectedMeals[day as keyof WeekMenuData][
			time as keyof DayTimeMealSelection
		];
	}

	editMenuModel = model<EditMenuModel>(this.editMenuFormInitState);

	editMenuForm = form(this.editMenuModel);

	resetForm() {
		this.editMenuModel.set(this.editMenuFormInitState);
	}

	onEditRecipes() {
		console.log(this.editMenuModel());
		const menu = this.tmpMenuData();
		if (!menu) {
			return;
		}
		const selectedMeals = this.editMenuModel().selectedMeals;
		for (const [dayOfWeek, menuOfTheDay] of Object.entries(selectedMeals)) {
			if (!isKeyOfWeekMenuData(dayOfWeek)) continue;
			for (const [timeOfDay, value] of Object.entries(menuOfTheDay)) {
				if (!isKeyOfDayMenu(timeOfDay)) continue;
				if (value === true) {
					const { recipeIds, title } = this.editMenuModel();
					menu[dayOfWeek][timeOfDay].recipeIds = [...recipeIds];
					menu[dayOfWeek][timeOfDay].title = title;
				}
			}
		}

		this.tmpMenuData.set(menu);
		this.resetForm();
	}

	onSaveEdits() {
		const data = this.tmpMenuData();
		if (!data) {
			return;
		}
		this.repo
			.updateWeekMenu(this.menuId, data)
			.then(() => this.router.navigate([this.menuId]));
	}
}
