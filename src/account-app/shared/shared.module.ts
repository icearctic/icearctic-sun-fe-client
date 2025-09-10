import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { MaterializeModule } from 'angular2-materialize';
// import { NgPipesModule } from 'ngx-pipes';

import { GLOBAL_PROVIDERS } from './global';
import './materialize'; // TODO: перенести патчи Materialize в common

import { EntriesPipe } from './entries.pipe';
import { KeysPipe } from './keys.pipe';
import { SafePipe } from './safe.pipe';
import { RouterUrlLink, RouterUrlLinkWithHref } from './router-url-link.directive';
import { TimeRangeComponent } from './time-range/time-range';
import { AuthModule } from './auth/auth.module';

@NgModule({
	declarations: [
		EntriesPipe,
		KeysPipe,
		SafePipe,

		RouterUrlLink,
		RouterUrlLinkWithHref,
		TimeRangeComponent
	],
	providers: [
		GLOBAL_PROVIDERS
	],
	imports: [
		CommonModule,
		ReactiveFormsModule,

		MaterializeModule,

		AuthModule.forRoot({ namespace: 'Sunrise' })
	],
	exports: [
		CommonModule,
		ReactiveFormsModule,

		MaterializeModule,
		// NgPipesModule,

		// LoadingModule,

		RouterUrlLink,
		RouterUrlLinkWithHref,
		TimeRangeComponent
	]

})
export class SharedModule {}