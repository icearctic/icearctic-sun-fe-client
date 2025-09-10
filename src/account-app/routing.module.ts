import { Injectable, NgModule, APP_INITIALIZER, Component } from '@angular/core';
import { HashLocationStrategy, LocationStrategy } from "@angular/common";
import {
	ActivatedRouteSnapshot, DetachedRouteHandle,
	Routes, RouterModule, Router, NavigationEnd, RouteReuseStrategy,
} from "@angular/router";

import { MaterializeModule } from 'angular2-materialize';

import { AuthenticationActivator } from './shared/auth/authentication.activator';

import { ReservationsScheduleComponent } from './reservations/reservations-schedule.component';
import { HomePageComponent } from './home/home-page.component';
import { NotificationsComponent } from './notifications/notifications.component';
import { CustomerUserEditorComponent, CustomerUserResolver } from './customer-users/customer-user-editor.component';
import {
	ReservationEditorComponent, ReservationResolver,
	ReservationTransactionsResolver
} from './reservations/reservation-editor.component';
import { ReservationCancellationModal } from './reservations/reservation-cancellation-modal.component';
import { ReservationConfirmationModal } from './reservations/reservation-confirmation-modal.component';
import { ReservationsListComponent } from './reservations/reservations-list.component';
import { ReservationsListPageComponent } from './reservations/reservations-list-page.component';
import { ReservationsMatcherComponent } from './reservations/reservations-matcher.component';
import { SharedModule } from './shared/shared.module';
import { LoginComponent } from './login/login.component';


export const APP_ROUTES: Routes = [
	{
		path: 'login',
		data: {},
		component: LoginComponent
	},
	{
		path: '',
		data: {},
		component: HomePageComponent,
		canActivate: [AuthenticationActivator]
	},
	{
		path: 'profile',
		data: { edit: true },
		resolve: { customerUser: CustomerUserResolver },
		component: CustomerUserEditorComponent,
		canActivate: [AuthenticationActivator]
	},
	{
		path: 'reservations',
		component: ReservationsListPageComponent,
		resolve: {},
		canActivate: [AuthenticationActivator]
	},
	{
		path: 'reservations/add',
		component: ReservationEditorComponent,
		resolve: {},
		canActivate: [AuthenticationActivator]
	},
	{
		path: 'reservations/edit/:id',
		data: { edit: true },
		resolve: {
			reservation: ReservationResolver,
			transactions: ReservationTransactionsResolver
		},
		component: ReservationEditorComponent,
		canActivate: [AuthenticationActivator]
	},
	{
		path: 'reservations/matcher',
		component: ReservationsMatcherComponent,
		canActivate: [AuthenticationActivator]
	},
	{
		path: 'reservations/schedule',
		component: ReservationsScheduleComponent,
		canActivate: [AuthenticationActivator]
	},
	{
		path: 'reservations/schedule/:date',
		component: ReservationsScheduleComponent,
		canActivate: [AuthenticationActivator]
	},
	{
		path: 'reservations/schedule/:date/:view',
		component: ReservationsScheduleComponent,
		canActivate: [AuthenticationActivator]
	},
	{
		path: 'notifications',
		component: NotificationsComponent,
		canActivate: [AuthenticationActivator]
	},
	{
		path: '**',
		redirectTo: '/'
	}
];

class DefaultRouteReuseStrategy implements RouteReuseStrategy {
	shouldDetach(route: ActivatedRouteSnapshot): boolean {
		return false;
	}
	store(route: ActivatedRouteSnapshot, detachedTree: DetachedRouteHandle): void {}
	shouldAttach(route: ActivatedRouteSnapshot): boolean {
		return false;
	}
	retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle|null {
		return null;
	}
	shouldReuseRoute(future: ActivatedRouteSnapshot, curr: ActivatedRouteSnapshot): boolean {
		return future.routeConfig === curr.routeConfig;
	}
}
/*

export class StickyRouteReuseStrategy extends DefaultRouteReuseStrategy {
	shouldReuseRoute(futureRoute: ActivatedRouteSnapshot, currentRoute: ActivatedRouteSnapshot): boolean {
		 return (futureRoute.routeConfig === currentRoute.routeConfig) || !!futureRoute.data['sticky'];
	}
}
*/

export class StickyRouteReuseStrategy implements RouteReuseStrategy {
	protected routeHandles: { [url: string]: DetachedRouteHandle } = {};
	protected readonly refreshComponents: Component[] = [];
	protected readonly nonstickyComponents: Component[] = [];
	protected readonly nonstickyUrls: RegExp[] = [];

	shouldDetach(route: ActivatedRouteSnapshot): boolean {
		console.log('StickyRouteReuseStrategy shouldDetach', route);
		return true;
	}

	store(route: ActivatedRouteSnapshot, detachedTree: DetachedRouteHandle): void {
		console.log('StickyRouteReuseStrategy store', route, detachedTree);

		// TODO?: нет методов массива в IDE
		// TODO?: рекурсивный parent для ленивых модулей
		const routeUrl = (<any[]>route.url).join('/') || (<any[]>route.parent.url).join('/');
		this.routeHandles[routeUrl] = detachedTree;
	}

	shouldAttach(route: ActivatedRouteSnapshot): boolean {
		console.log('StickyRouteReuseStrategy shouldAttach', route, this);

		/*
		if (this.refreshComponents.includes(route.component)) {
			this.routeHandles = {};
			return false;
		}

		 const routeUrl = (<any[]>route.url).join('/') || (<any[]>route.parent.url).join('/');
		 const isNonstickyUrl = this.nonstickyUrls.some(urlRegexp => urlRegexp.test(routeUrl));
		 const isNonstickyComponent = this.nonstickyComponents.includes(route.component);

		if (isNonstickyUrl || isNonstickyComponent) {
			return false;
		} else {
			return !!this.routeHandles[routeUrl];
		}
	*/

		return false;
	}

	retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle {
		console.log('StickyRouteReuseStrategy retrieve', route);

		// Cannot reattach ActivatedRouteSnapshot created from a different route
		// с/на главную
		// TODO: полноценный фикс reattach ActivatedRouteSnapshot
		if (!route.routeConfig || route.routeConfig.loadChildren) {
			return null;
		}

		// const routeUrl = (route.routeConfig || { path: null }).path;
		// TODO?: нет методов массива в IDE
		// TODO?: рекурсивная обработка parent для ленивых модулей

		// let routeUrl = (<any[]>route.url).join('/') || (<any[]>route.parent.url).join('/');

	 let routeUrl = null;

		if (route.url) {
			routeUrl = (<any[]>route.url).join('/');
		}

		if (!routeUrl && route.parent && route.parent.url) {
			routeUrl = (<any[]>route.parent.url).join('/');
		}

		if (routeUrl != null) {
			return this.routeHandles[routeUrl];
		}
	}

	shouldReuseRoute(futureRoute: ActivatedRouteSnapshot, currentRoute: ActivatedRouteSnapshot): boolean {
		console.log('StickyRouteReuseStrategy shouldReuseRoute, future/current', futureRoute, currentRoute);
		// return (futureRoute.routeConfig === currentRoute.routeConfig) /*|| !!futureRoute.routeConfig.data['sticky']*/;

		return false;
	}
}


export class FreshRouteReuseStrategy extends DefaultRouteReuseStrategy {
	shouldReuseRoute(_futureRoute: ActivatedRouteSnapshot, _currentRoute: ActivatedRouteSnapshot): boolean {
		return false;
	}
}
// export const routingModule = RouterModule.forRoot(APP_ROUTES);

@Injectable()
export class RelativeHashLocationStrategy extends HashLocationStrategy {
	prepareExternalUrl(internal: string): string {
		const url = this.getBaseHref() + 'lichnyj-kabinet' + '#' + internal;
		return url;
	}
}

@NgModule({
	declarations: [
		LoginComponent,

		HomePageComponent,

		ReservationEditorComponent,
		ReservationConfirmationModal,

		ReservationCancellationModal,
		ReservationsListComponent,
		ReservationsListPageComponent,

		ReservationsMatcherComponent,

		ReservationsScheduleComponent,

		CustomerUserEditorComponent,

		NotificationsComponent
	],
	providers: [
		{ provide: LocationStrategy, useClass: RelativeHashLocationStrategy },
		{ provide: RouteReuseStrategy, useClass: StickyRouteReuseStrategy },
		CustomerUserResolver,
		ReservationResolver,
		ReservationTransactionsResolver
	],
	imports: [
		SharedModule,

		RouterModule.forRoot(APP_ROUTES),
	],
	exports: [RouterModule],
	// providers: [{
	// 	provide: APP_INITIALIZER,
	// 	useFactory: (router: Router) => () => {
	// 		router.events.subscribe(e => {
	// 			if (e instanceof NavigationEnd) {
	// 				const tree = router.parseUrl(router.url);
	//
	// 				// you can use DomAdapter
	// 				if (tree.fragment) {
	// 					const POS_STEP = 20;
	// 					const FPS_DELAY = 1000 / 60;
	//
	// 					let scrollToTop = window.setInterval(() => {
	// 						const pos = window.pageYOffset;
	//
	// 						if (pos > 0) {
	// 							window.scrollTo(0, pos - POS_STEP);
	// 						} else {
	// 							window.clearInterval(scrollToTop);
	// 						}
	// 					}, FPS_DELAY);
	//
	// 					// const element = document.querySelector("#" + tree.fragment);
	// 					// if (element) { element.scrollIntoView(element); }
	// 				}
	// 			}
	// 		});
	// 	},
	// 	deps: [Router],
	// 	multi: true
	// }]

})
export class RoutingModule {}