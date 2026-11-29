import { NgTemplateOutlet } from "@angular/common";
// biome-ignore lint/style/useImportType: Type import for TemplateRef makes angular unable to resolve injection token
import {
	Component,
	ContentChildren,
	Directive,
	Input,
	QueryList,
	TemplateRef,
} from "@angular/core";
import type { DayMenu, WeekMenuData } from "../../interfaces/menu.interface";

@Directive({
	selector: "ng-template[menuCell]",
	standalone: true,
})
export class MenuCellDirective<T> {
	@Input("menuCell") id!: string;

	constructor(public template: TemplateRef<T>) {}
}

@Component({
	selector: "app-menus-table",
	imports: [NgTemplateOutlet],
	templateUrl: "./menus-table.html",
	styleUrl: "./menus-table.scss",
})
export class MenusTable<T> {
	readonly daysOfTheWeek: (keyof WeekMenuData)[] = [
		"mon",
		"tue",
		"wed",
		"thu",
		"fri",
		"sat",
		"sun",
	];
	readonly timesOfDay: (keyof DayMenu)[] = ["breakfast", "lunch", "dinner"];

	@ContentChildren(MenuCellDirective)
	cells!: QueryList<MenuCellDirective<T>>;

	getCell(id: string) {
		return this.cells?.find((cell) => cell.id === id)?.template;
	}
}
