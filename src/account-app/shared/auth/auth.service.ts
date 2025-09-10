import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

import { JwtHelperService } from "@auth0/angular-jwt";
import * as httpStatus from 'http-status-codes';
import { LocalStorageService } from 'ngx-webstorage';
import { Moment } from 'moment';

import moment from '../../common/moment';
import { Subject } from 'rxjs/Subject';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';



// TODO: общая конфигурация
export const ROLES = ['guest', 'user', 'admin', 'superadmin', 'root'];
/*
export const ROLE_PERMISSIONS = {
	guest: [],
	user: [],
	admin: [],
	superadmin: [],
	root: []
};

for (let i = 0; i < ROLES.length; i++) {
	const previousRole = ROLES[i - 1];
	const role = ROLES[i];

	ROLE_PERMISSIONS[role] = [
		...(ROLE_PERMISSIONS[previousRole] || []),
		...ROLE_PERMISSIONS[role]
	];
}
*/

interface ICredentials {
	login: string,
	password: string
}

interface IJwt {
	accessToken: string;
}

interface IJwtAccessToken {
	userId: string;
	iat: number;
	exp: number;
	aud: string;
	iss: string;
	sub: string;
}

@Injectable()
export class Auth {
	user: any;
	userId: string;
	expiresAt: Moment | undefined;
	permissions?: string[];
	protected _role: string;
	protected _roleSubject: Subject<string> = new BehaviorSubject('guest');
	role$ = this._roleSubject.asObservable();
	// TODO: isAuthenticated$

	constructor(
		private _httpClient: HttpClient,
		private _jwtHelper: JwtHelperService,
		private _router: Router,
		private _storage: LocalStorageService
	) {
		if (this.accessToken) {
			this.parseAccessToken(this.accessToken);
		}
	}

	async logIn(credentials: ICredentials, backRouteUrl: string = '/'): Promise<boolean> {
		const { _httpClient: httpClient, _jwtHelper } = this;
		let jwtData;

		try {
			const body = {
				strategy: 'local',
				...credentials,
			};
			jwtData = await httpClient.post<IJwt>('/api/authentication', body).toPromise();
		} catch (err) {
			if (err instanceof HttpErrorResponse && err.status === httpStatus.UNAUTHORIZED) {
				return false;
			} else {
				throw err;
			}
		}

		const { accessToken } = jwtData;

		if (!accessToken) {
			throw new Error('No access token');
		}

		this.parseAccessToken(accessToken);

		try {
			if (backRouteUrl) {
				await this._router.navigateByUrl(backRouteUrl);
			}
		} catch (err) {
			console.warn(err);
		}

		return true;
	}

	async logOut(backRouteUrl: string = '/'): Promise<void> {
		const { _storage: storage } = this;

		storage.clear('accessToken');
		this.accessToken = null;
		this.userId = null;
		this.expiresAt = null;
		this.user = null;
		this.role = null;
		this.permissions = null;

		try {
			if (backRouteUrl) {
				await this._router.navigateByUrl(backRouteUrl);
			}
		} catch (err) {
			console.warn(err);
		}
	}

	// TODO?: кеширование
	get accessToken() {
		const { _storage: storage } = this;

		const accessToken = storage.retrieve('accessToken');

		return accessToken;
	}

	set accessToken(accessToken) {
		const { _storage: storage } = this;

		storage.store('accessToken', accessToken);
	}

	get role(): string {
		return this._role || 'guest';
	}

	set role(role: string | undefined) {
		if (!role) {
			role = 'guest';
		}

		this._role = role;
		this._roleSubject.next(role);
	}

	isAuthenticated(): boolean {
		return !!(+this.expiresAt && this.expiresAt > moment());
	}

	isAuthorized(value, type: 'role' | 'permission' = 'role'): boolean {
		const { role, permissions } = this;

		if (type == 'role') {
			return (ROLES.indexOf(role) >= ROLES.indexOf(value));
		} else {
			// TODO: разрешения
			return false;
			/*
						const isRolePermission = ROLE_PERMISSIONS[role] && ROLE_PERMISSIONS[role].includes(action);
						const isUserPermission = permissions && permissions.includes(action);

						return !!(isRolePermission || isUserPermission);
			*/
		}
	}

// TODO?: сервис пользователей
	fetchUser() {
		const { _httpClient: httpClient, userId } = this;
//		return httpClient.get<any>(`/api/staff-users/${userId}`);
		return httpClient.get<any>(`/api/customer-users/${userId}`);
	}


	parseAccessToken(accessToken: string) {
		const { userId, exp: expiresAt } = <IJwtAccessToken>this._jwtHelper.decodeToken(accessToken);

		this.accessToken = accessToken;
		this.userId = userId;
		this.expiresAt = moment.unix(expiresAt);

		// TODO?: асинхронная авторизация сервиса; лучше передать role и permissions в jwt?
/*
		this.user = await this.fetchUser();
		this.role = this.user.role;
		this.permissions = this.user.permissions;
*/
	}
}