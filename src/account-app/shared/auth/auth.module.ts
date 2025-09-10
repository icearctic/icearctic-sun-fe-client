import { ModuleWithProviders, NgModule, Optional, SkipSelf } from '@angular/core';

import { JwtModule, JWT_OPTIONS } from '@auth0/angular-jwt';
import { Ng2Webstorage, LocalStorageService, WEBSTORAGE_CONFIG } from 'ngx-webstorage';

import { Auth } from './auth.service';
import { AuthenticationActivator } from './authentication.activator';
import { AuthorizationActivator } from './authorization.activator';
import { AuthorizedRoleDirective } from './authorized.directive';



export function jwtOptionsFactory(storage: LocalStorageService) {
	return {
		tokenGetter: () => [storage.retrieve('accessToken')].join(''),
		whitelistedDomains: [
			// необязательны для относительных запросов без домена
			// 'sr-admin.rentcabinet.ru',
			// 'sr-admin-test.rentcabinet.ru'
		]
	}
}

@NgModule({
	imports: [
		Ng2Webstorage.forRoot({ prefix: 'SunriseAccountSettings',  separator: '.' }),
		JwtModule.forRoot({
			jwtOptionsProvider: {
				provide: JWT_OPTIONS,
				deps: [LocalStorageService],
				useFactory: jwtOptionsFactory
			}
		})
	],
	exports: [
		Ng2Webstorage,
		JwtModule
	],
	declarations: [AuthorizedRoleDirective],
	providers: [
		Auth,
		AuthenticationActivator,
		AuthorizationActivator
	]
})
export class AuthModule {
	static forRoot(config: { namespace: string }): ModuleWithProviders {
		return {
			ngModule: AuthModule,
			providers: [
				{
					provide: WEBSTORAGE_CONFIG,
					useValue: {
						prefix: config.namespace,
						separator: '.'
					}
				}
			]
		};
	}

	constructor(@Optional() @SkipSelf() authModule: AuthModule) {
		if (authModule) {
			throw new Error('Auth module should be imported in main module');
		}
	}

}
