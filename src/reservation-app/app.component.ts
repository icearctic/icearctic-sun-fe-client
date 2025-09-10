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

@Component({
	// moduleId: module.id,
	selector: '[sunrise-reservation-app]',
	template: `
<p>Забронированные кабинеты</p>
<sr-reservations-schedule timeMark [cabinet]="cabinet"></sr-reservations-schedule>
	`,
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
	cabinet: number | null = null;

	constructor(elementRef: ElementRef) {
    	const cabinet = +elementRef.nativeElement.getAttribute('cabinet');

		if (cabinet) {
			this.cabinet = cabinet;
		}
	}
}
