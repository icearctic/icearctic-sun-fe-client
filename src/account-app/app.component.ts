import { Component, ElementRef, AfterViewInit, Inject, OnInit, OnDestroy } from '@angular/core';
import { Location } from '@angular/common';
import { DOCUMENT } from '@angular/platform-browser';
import { Router, NavigationEnd, ActivatedRoute, PRIMARY_OUTLET } from '@angular/router';

import { Observable } from 'rxjs/Observable';
// import { Subscription } from 'rxjs/Subscription';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/operator/first';
import 'rxjs/add/operator/mergeMap';
import 'rxjs/add/operator/mergeMapTo';
import 'rxjs/add/operator/retry';
import 'rxjs/add/observable/combineLatest';
import 'rxjs/add/observable/interval';

import { Angulartics2GoogleAnalytics/*, Angulartics2GoogleTagManager*/ } from 'angulartics2';

// import { Page } from './common/page.service';
import { SettingsService } from './common/settings.service';
import { Auth } from './shared/auth/auth.service';
import { WINDOW } from './shared/global';

@Component({
	// moduleId: module.id,
	selector: '[sunrise-account-app]',
	templateUrl: './app.component.html',
	styles: [/*`

		.sticky {
			position: fixed;
			z-index: 100;
			right: 10px;
			top: 79px;
			padding: 5px;
		}

	`*/]
})
export class AppComponent {
	isProperTimezone = (new Date().getTimezoneOffset() === -180);
	isAlertClosed = false;

	constructor(
		private _auth: Auth,
		@Inject(WINDOW) private _window
	) {}

	// TODO: перенести выход в компонент?
	logOut() {
		// TODO: '/' backRoute
		this._auth.logOut();
		this._window.location.href = '/';
	}
}
