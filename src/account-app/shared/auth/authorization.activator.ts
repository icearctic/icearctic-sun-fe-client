import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot } from '@angular/router';

import { Auth } from './auth.service';

@Injectable()
export class AuthorizationActivator implements CanActivate {
	constructor(
		private _auth: Auth,
		private _router: Router
	) {}

	canActivate(route: ActivatedRouteSnapshot): boolean {
		const { _auth: auth } = this;
		const role = route.data['role'];

		return !role || auth.isAuthorized(role);
	}
}
