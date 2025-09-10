import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
// import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { MaterializeModule } from 'angular2-materialize';

import { GLOBAL_PROVIDERS } from './global';
// import { UserAutocompleteComponent } from './user-autocomplete/user-autocomplete.component';

import { EntriesPipe } from './entries.pipe';
import { KeysPipe } from './keys.pipe';
// import { RouterUrlLink, RouterUrlLinkWithHref } from './router-url-link.directive';
// import { TimeRangeComponent } from './time-range/time-range';

@NgModule({
	declarations: [
		EntriesPipe,
		KeysPipe,

		// RouterUrlLink,
		// RouterUrlLinkWithHref,
		// TimeRangeComponent,
		// UserAutocompleteComponent
	],
	providers: [
		GLOBAL_PROVIDERS
	],
	imports: [
		CommonModule,
		// ReactiveFormsModule,

		// MaterializeModule
	],
	exports: [
		CommonModule,
		// ReactiveFormsModule,
		MaterializeModule,

		// RouterUrlLink,
		// RouterUrlLinkWithHref,
		// TimeRangeComponent,
		// UserAutocompleteComponent
	]

})
export class SharedModule {}
