// Angular 2
// rc2 workaround
import { enableDebugTools, disableDebugTools } from '@angular/platform-browser';
import { enableProdMode, ApplicationRef } from '@angular/core';



declare var ENV: string;

// Environment Providers
export let ENVIRONMENT_PROVIDERS = [
	// common env directives
];

// Angular debug tools in the dev console
// https://github.com/angular/angular/blob/86405345b781a9dc2438c0fbe3e9409245647019/TOOLS_JS.md

export let decorateModuleRef;

function decorateDevModuleRef(moduleRef: any) {
	var applicationRef = moduleRef.injector.get(ApplicationRef);
	var componentRef = applicationRef.components[0];

	const ng = (<any>window).ng;

	enableDebugTools(componentRef);

	(<any>window).ng.probe = ng.probe;
	(<any>window).ng.coreTokens = ng.coreTokens;

	return moduleRef;
};

function decorateProdModuleRef(moduleRef: any) {
	return moduleRef;
};

// Production
if (typeof <any>ENV !== 'undefined' && (ENV === 'prod' || ENV === 'production')) {
	disableDebugTools();
	enableProdMode();

	ENVIRONMENT_PROVIDERS = [
		...ENVIRONMENT_PROVIDERS,
		// custom providers in production
	];

	decorateModuleRef = decorateProdModuleRef;

// Development
} else {
	ENVIRONMENT_PROVIDERS = [
		...ENVIRONMENT_PROVIDERS,
		// custom providers in development
	];

	// TODO: server
	decorateModuleRef = decorateDevModuleRef;
}

// console.log('environment', typeof ENV !== 'undefined' ? ENV : undefined);

