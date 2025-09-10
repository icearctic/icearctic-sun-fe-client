import { LOCALE_ID, NgModule, /*ViewEncapsulation , ApplicationRef*/ } from '@angular/core';
import { HashLocationStrategy, LocationStrategy } from "@angular/common";
// import { CompilerConfig } from '@angular/compiler';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';

// import { MaterializeModule } from 'angular2-materialize';
// import { Angulartics2Module, Angulartics2GoogleAnalytics/*, Angulartics2GoogleTagManager*/ } from 'angulartics2';
// import { Ng2Webstorage } from 'ng2-webstorage';

import { ENVIRONMENT_PROVIDERS } from './environment';
import { AppComponent } from './app.component';

import { SharedModule } from './shared/shared.module';
// import { ToastModule } from './common/toast.module';
// import { LoadingService } from "./common/loading.service";
// import { Page } from "./common/page.service";
import { ReservationsScheduleComponent } from './reservations/reservations-schedule.component';


@NgModule({
	bootstrap: [AppComponent],
	declarations: [
		AppComponent,
		ReservationsScheduleComponent
	],
	imports: [
		BrowserModule.withServerTransition({ appId: 'sunrise-backend' }),
		HttpClientModule,
		SharedModule,

		// Angulartics2Module.forRoot([Angulartics2GoogleAnalytics]),
		// MaterializeModule,
		// Ng2Webstorage.forRoot({ prefix: 'SunriseSettings',  separator: '.' }),
		// RoutingModule,
		// ToastModule
	],
	exports: [
		BrowserModule,
		HttpClientModule,
		SharedModule,

		// MaterializeModule,

	],
	providers: [
		ENVIRONMENT_PROVIDERS,
		{ provide: LocationStrategy, useClass: HashLocationStrategy },
		{ provide: LOCALE_ID, useValue: 'ru' }
		// { provide: CompilerConfig, useValue: new CompilerConfig({ defaultEncapsulation: ViewEncapsulation.None }) }

		// Page,

		// LoadingService,
	]
})
export class AppModule {}
