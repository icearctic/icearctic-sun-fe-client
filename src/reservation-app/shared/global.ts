import { Inject, InjectionToken, Provider } from '@angular/core';
import { DOCUMENT } from '@angular/platform-browser';

export const WINDOW = new InjectionToken('window');

export function windowFactory() {
  return window;
}

export function documentFactory(window) {
  return window.document;
}
 
export const GLOBAL_PROVIDERS: Provider[] = [
	{ provide: WINDOW, useFactory: windowFactory },
	{ provide: DOCUMENT, useFactory: documentFactory, deps: [WINDOW] }
];
