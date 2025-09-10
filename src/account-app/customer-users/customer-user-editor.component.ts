import { AfterViewInit, Component, EventEmitter, Injectable, OnDestroy, OnInit } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { FormBuilder, FormGroup } from '@angular/forms';

import { Observable } from 'rxjs/Observable';
// import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/timer';
import 'rxjs/add/operator/switchMap';
// import 'rxjs/add/operator/timeout';
import 'rxjs/add/operator/zip';

import * as httpStatus from 'http-status-codes';
import * as qs from 'qs';

import { MaterializeAction } from 'angular2-materialize';
import { ActivatedRoute, ActivatedRouteSnapshot, Resolve, Router } from '@angular/router';



export interface ICustomerUser {
	_id: string;
	email: string,
	firstName: string,
	middleName: string,
	lastName: string,
	local: { email: string },
	phone: string,
	balance: number,
	bonusHours: number,
	state: string,
	deleted: boolean,
	updatedAt: string
	createdAt: string,
	deletedAt: string | null,

	reservations?: any
}

@Injectable()
export class CustomerUserResolver implements Resolve<ICustomerUser> {
	constructor(private _httpClient: HttpClient) {}

	resolve(route: ActivatedRouteSnapshot): Observable<ICustomerUser> {
		const isEdit = route.data['edit'];

		if (isEdit) {
			// const customerUserId = route.params['id'];
			const customerUserId = (<any>window).USER_ID;

			return this._httpClient.get<ICustomerUser>(`/api/customer-users/${customerUserId}`)
			//.map(res => <ICustomerUser>res.json()) // HttpClient generic type
			.switchMap(customerUser => {
				// TODO: экранирование, но с распознаванием query сервером
				// TODO: тип параметров HttpParams
				const params = <HttpParams><any>qs.stringify({
					customerUser: customerUserId,
					all: true
				}, { encode: false, strictNullHandling: true });

				// TODO?: reservations в модели CustomerUser
				// TODO: без лимита
				return this._httpClient.get<any>(`/api/reservations`, { params })
				.map(({ data }) => data)
				.map(reservations => {
					customerUser.reservations = reservations;
					console.log('customerUser', customerUser)

					return customerUser;
				});
			});
		}
	}
}

// TODO?: DRY ReservationEditorComponent
@Component({
	// moduleId: module.id,
	selector: 'sr-customer-user-editor',
	// TODO: label for
	templateUrl: 'customer-user-editor.component.html',
	styles: [``]
})
export class CustomerUserEditorComponent implements OnInit, AfterViewInit, OnDestroy {
	backRouteUrl?: string;
	// TIMEOUT = 30000;
	FORM_DEFAULTS = {
		lastName: '',
		firstName: '',
		middleName: '',
		email: '',
		phone: '',
		phoneAdditional: '',
//		state: 'active',
//		balance: 0,
//		pendingTransaction: undefined,
//		bonusHours: 0,
		'local.password': '',
		passwordAgain: ''
	};

	formModel: { [s: string]: string } = {};
	formErrors: { [s: string]: string } = {};

	customerUserForm: FormGroup;
	isEdit: boolean;
	customerUserId: string | null;
	customerUser: ICustomerUser | undefined;

	constructor(
		private _httpClient: HttpClient,
		private _formBuilder: FormBuilder,
		private _router: Router,
		private _activatedRoute: ActivatedRoute
	) {
		const { _formBuilder: formBuilder, FORM_DEFAULTS } = this;
/*
		FORM_DEFAULTS.pendingTransaction = formBuilder.group({
			amount: null,
			paymentKind: 'cash',
			description: null
		});
*/
		this.customerUserForm = formBuilder.group(FORM_DEFAULTS);

		this.backRouteUrl = this._activatedRoute.snapshot.queryParams['backRoute'];
		this.isEdit = !!this._activatedRoute.snapshot.data['edit'];

		if (this.isEdit ) {
			// this.customerUserId = this._activatedRoute.snapshot.params['id'];
			this.customerUserId = (<any>window).USER_ID;
			this.customerUser = {
				...(<ICustomerUser>this._activatedRoute.snapshot.data['customerUser']),
			}
		}

/*
		// TODO: ngOnDestroy unsubscribe
		this._activatedRoute.queryParams
		.subscribe(({ backRoute }) => {
			this.backRouteUrl = backRoute;
		});
*/
	}

	ngOnInit() {
		this.formErrors = {};

		// TODO: сервис модели
		this.customerUserForm.reset({ ...this.FORM_DEFAULTS, ...this.customerUser });
	}

	ngAfterViewInit() {}

	ngOnDestroy() {}

	async onSubmit() {
		console.log('submit', this.customerUserForm.value);
		this.formModel = this.customerUserForm.value;

		this.customerUserForm.reset(this.formModel);

		const { isEdit, customerUserId } = this;
console.log('customerUserId', customerUserId );
		try {
			let request$;

			if (isEdit) {
				request$ = this._httpClient.patch(`/api/customer-users/${customerUserId}`, this._processForm(this.formModel));
				//.map(res => res.json()) // HttpClient generic type
			} else {
				eval(`throw 'Cannot register'`);
				request$ = this._httpClient.post('/api/customer-users', this._processForm(this.formModel))
				//.map(res => res.json()) // HttpClient generic type
			}

			const res = await request$.toPromise();

			this.formErrors = {};


			const successMessage = isEdit ? 'Пользователь обновлен' : 'Пользователь добавлен';
			(<any>window).Materialize.toast(successMessage, 4000, 'green darken-1');

			if (this.backRouteUrl) {
				await this._router.navigateByUrl(this.backRouteUrl);
			}
		} catch (_res) {
			const res = <HttpErrorResponse>_res;
			const result: { errors: object } = res.error;
			if (res.status === httpStatus.BAD_REQUEST && result && result.errors) {
				// TODO: тип Object.entries
				this.formErrors = (<any>Object.entries(result.errors))
				.reduce((errors, [errorName, error]) => {
					errors[errorName] = error.message;
					return errors;
				}, {});


				Observable.from(Array.from(Object.entries(this.formErrors)))
				.zip(Observable.timer(0, 250), errorEntry => errorEntry)
				.subscribe(([, error]) => {
					// TODO: ToastService
					(<any>window).Materialize.toast(error, 7000, 'materialize-red darken-1');
				});

				console.log(this.formErrors)
			} else {
				// TODO: обработка ошибок
				console.error(new Error, result);
				(<any>window).Materialize.toast('Ошибка запроса', 4000, 'materialize-red darken-1');
			}

		}
	}

	protected _processForm(formModel) {
		const { email } = formModel;

		// TODO: omit timeStart, timeEnd, date
		const processedFormModel: any = Object.assign({}, formModel, {
			'local.email': email
		});

		delete processedFormModel.passwordAgain;

		if (!processedFormModel['local.password']) {
			delete processedFormModel['local.password'];
		}

		return processedFormModel;
	}

	isInvalidControl(controlName) {
		return !!(this.customerUserForm.controls[controlName].pristine && this.formErrors[controlName]);
	}

	isActiveControl(controlName) {
		return (this.customerUserForm.controls[controlName].value != null && this.customerUserForm.controls[controlName].value !== '') || this.isInvalidControl(controlName);
	}

	// TODO: компонент возврата
	// routerLink кодирует заново закодированные параметры запроса
	onBackClick(e) {
		e.stopPropagation();

		return this._router.navigateByUrl(this.backRouteUrl);
	}
}

