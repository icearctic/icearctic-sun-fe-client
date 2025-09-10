import { Injectable, InjectionToken, Inject, Provider } from "@angular/core";

// import { toast } from 'angular2-materialize';

export const TOAST = new InjectionToken<Function>('toast');

export const toastNoop = () => {};

export const TOAST_PROVIDER: Provider = {
	provide: TOAST,
	// useValue: toast
	useValue: toastNoop
};

@Injectable()
export class ToastService {
	public DELAY: number = 4000;

	constructor(
		@Inject(TOAST) private _toast: Function
	) {}

	success(message: string) {
		this._toast(message, this.DELAY, 'green darken-1');
	}

	fail(message: string) {
		this._toast(message, this.DELAY, 'materialize-red darken-1');
	}
}

export const TOAST_PROVIDERS = [
	TOAST_PROVIDER,
	ToastService
];
