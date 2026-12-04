import { NgTemplateOutlet } from "@angular/common";
import { Component, ContentChild, Input, TemplateRef } from "@angular/core";
import { MatGridList, MatGridTile } from "@angular/material/grid-list";
import type { RecipePreview } from "../../interfaces/recipe-preview";

@Component({
	selector: "app-recipes-preview-list",
	imports: [MatGridList, MatGridTile, NgTemplateOutlet],
	templateUrl: "./recipe-preview-list.html",
})
export class RecipePreviewList {
	@Input({ required: true })
	previews: RecipePreview[] = [];

	@ContentChild("previewCell", { read: TemplateRef })
	previewCell!: TemplateRef<{ $implicit: RecipePreview }>;
}
