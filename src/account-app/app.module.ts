import { LOCALE_ID, NgModule, /*ViewEncapsulation , ApplicationRef*/ } from '@angular/core';
// import { CompilerConfig } from '@angular/compiler';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';

// import { MaterializeModule } from 'angular2-materialize';
// import { Angulartics2Module, Angulartics2GoogleAnalytics/*, Angulartics2GoogleTagManager*/ } from 'angulartics2';
// import { Ng2Webstorage } from 'ng2-webstorage';

import { ENVIRONMENT_PROVIDERS } from './environment';
import { AppComponent } from './app.component';
import { RoutingModule } from "./routing.module";

import { SharedModule } from './shared/shared.module';
import { ToastModule } from './common/toast.module';
// import { LoadingService } from "./common/loading.service";
// import { Page } from "./common/page.service";

@NgModule({
	bootstrap: [AppComponent],
	declarations: [
		AppComponent
	],
	imports: [
		BrowserModule.withServerTransition({ appId: 'sunrise-account-app' }),
		HttpClientModule,
		SharedModule,

		// Angulartics2Module.forRoot([Angulartics2GoogleAnalytics]),
		// MaterializeModule,
		// Ng2Webstorage.forRoot({ prefix: 'SunriseSettings',  separator: '.' }),
		RoutingModule,
		ToastModule
	],
	exports: [
		BrowserModule,
		HttpClientModule,
		SharedModule,

		// MaterializeModule,

	],
	providers: [
		ENVIRONMENT_PROVIDERS,
		{ provide: LOCALE_ID, useValue: 'ru' }
		// { provide: CompilerConfig, useValue: new CompilerConfig({ defaultEncapsulation: ViewEncapsulation.None }) }

		// Page,

		// LoadingService,
	]
})
export class AppModule {}
