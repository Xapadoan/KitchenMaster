import { Component, model } from "@angular/core";
import type { FormCheckboxControl } from "@angular/forms/signals";

@Component({
	selector: "app-menus-select-week-menu-checkbox",
	imports: [],
	templateUrl: "./select-week-menu-checkbox.html",
	styleUrl: "./select-week-menu-checkbox.scss",
})
export class SelectMenuCheckbox implements FormCheckboxControl {
	readonly checked = model<boolean>(false);

	toggle() {
		this.checked.update((c) => !c);
	}
}
