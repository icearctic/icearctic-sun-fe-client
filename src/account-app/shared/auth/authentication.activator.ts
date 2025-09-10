import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';

import { Auth } from './auth.service';

@Injectable()
export class AuthenticationActivator implements CanActivate {
	constructor(
		private _auth: Auth,
		private _router: Router
	) {}

	async canActivate(_route: ActivatedRouteSnapshot): Promise<boolean> {
		const { _auth: auth, _router: router } = this;
console.log('activator', auth, auth.isAuthenticated())
		if (!auth.isAuthenticated()) {
			router.navigate(['/login'], {
				queryParams: { backRoute: this._router.url }
			});

			return false;
		}
		return true;
	}
}
