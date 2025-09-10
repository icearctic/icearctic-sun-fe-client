import { AfterViewInit,Component, ElementRef, Injectable, ViewChild } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { FormBuilder, FormGroup } from '@angular/forms';

import { Observable } from 'rxjs/Observable';
import 'rxjs/add/observable/merge';
import 'rxjs/add/observable/timer';
// import 'rxjs/add/operator/timeout';
import 'rxjs/add/operator/delay';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/operator/mapTo';
import 'rxjs/add/operator/pairwise';
import 'rxjs/add/operator/zip';

import { MaterializeAction } from 'angular2-materialize';
import * as httpStatus from 'http-status-codes';
import moment from '../common/moment';

import calculateReservationPrices from './calculate-reservation-prices';
import { ActivatedRoute, ActivatedRouteSnapshot, Resolve, Router } from '@angular/router';
import { ReservationConfirmationModal } from './reservation-confirmation-modal.component';

// import { ToastService } from '../common/toast.service';



// TODO: константы из настроек
const CABINETS_COUNT = 8;
const MIN_DURATION = 0.5;
const MIN_HOUR = 10;
const MAX_HOUR = 22;
const MIN_REGULAR_HOUR = 10;
const MAX_REGULAR_HOUR = 22;

interface IReservation {
	cabinet: number,
	// claimed: boolean,
	customerUser: any,
	dates: { start: string, end: string },
	kind: string,
	paymentKind: string,
	// paymentState: string,
	price: number,
	state: string
}

interface IReservationTransaction {
	datetime: string,
	paymentKind: string,
	amount: number,
	description: string,
	customerUser: string,
	reservation: string
}

interface IReservationModel {
	cabinet?: number;
	cabinetLimit?: number[];
	date?: string;
	dateLimit?: string;
	timeStart?: string;
	timeEnd?: string;
	timeStartLimit?: string;
	timeEndLimit?: string;
}

@Injectable()
export class ReservationResolver implements Resolve<IReservation> {
	constructor(private _httpClient: HttpClient) {}

	resolve(route: ActivatedRouteSnapshot): Observable<IReservation> {
		const isEdit = route.data['edit'];

		if (isEdit) {
			const reservationId = route.params['id'];

			return Observable.throw('Редактирование запрещено');
			// return this._httpClient.get<IReservation>(`/api/reservations/${reservationId}`)
		}
	}
}

@Injectable()
export class ReservationTransactionsResolver implements Resolve<IReservationTransaction[]> {
	constructor(private _httpClient: HttpClient) {}

	resolve(route: ActivatedRouteSnapshot): Observable<IReservationTransaction[]> {
		const isEdit = route.data['edit'];

		if (isEdit) {
			const reservationId = route.params['id'];

			const params = new HttpParams().set('reservation', reservationId);
			return this._httpClient.get<{ data: IReservationTransaction[] }>(`/api/transactions`, { params })
			.map(({ data }) => data);
		}
	}
}


// TODO?: DRY CustomerUserEditorComponent
@Component({
	// moduleId: module.id,
	selector: 'sr-reservation-editor',
	// TODO: label for
	templateUrl: 'reservation-editor.component.html',
	styles: [``]
})
export class ReservationEditorComponent implements AfterViewInit {
	@ViewChild('confirmationModal')
	confirmationModal: ReservationConfirmationModal;

	backRouteUrl?: string;

	cabinets: number[] = Array.from(new Array(CABINETS_COUNT).keys(), i => ++i);

	FORM_DEFAULTS = {
		cabinet: '',
		kind: 'indie',
		state: 'inactive',
		paymentKind: 'cash',
		// paymentState: 'unpaid',
		paymentDebt: null,
		date: null, // new Date().toISOString().substring(0, 10),
		timeRange: [{ value: '', disabled: true }],
		timeStart: moment({ hours: MIN_REGULAR_HOUR }).format('HH:mm'),
		timeEnd: moment({ hours: MAX_REGULAR_HOUR }).format('HH:mm'),
		price: null,
		staffPrice: null,
/*
		pendingTransaction: {
			amount: null,
			paymentKind: 'cash',
			description: null,
			datetime: new Date().toISOString(),
			date: null,
			time: null
		},
*/
		customerUser: (<any>window).USER_ID,
		// claimed: false,
		note: '',
		staffNote: '',
	};

	formModel: { [s: string]: string } = {};
	formErrors: { [s: string]: string } = {};

	priceDescription: string = '';
	reservationForm : FormGroup;
	isEdit: boolean;
	reservationId?: string;
	reservation: (IReservation & IReservationModel) | IReservationModel;
	transactions: IReservationTransaction[];
	formId = 'reservation' + Math.floor(Math.random() * 10 ** 4);
	isAutoTransaction = false;

	constructor(
		private _httpClient: HttpClient,
		private _formBuilder: FormBuilder,
		private _elementRef: ElementRef,
		private _router: Router,
		private _activatedRoute: ActivatedRoute
		// private _toast: ToastService
	) {
		const { _formBuilder: formBuilder, FORM_DEFAULTS } = this;

		this.reservationForm = formBuilder.group({
			...FORM_DEFAULTS,
/*
			pendingTransaction: formBuilder.group({
				amount: null,
				paymentKind: null,
				description: null,
				datetime: null,
				date: null,
				time: null
			})
*/
		});

		this.backRouteUrl = this._activatedRoute.snapshot.queryParams['backRoute'];
		this.isEdit = !!this._activatedRoute.snapshot.data['edit'];

		if (this.isEdit) {
			this.reservationId = this._activatedRoute.snapshot.params['id'];
			const { dates } = this._activatedRoute.snapshot.data['reservation'];

			this.transactions = this._activatedRoute.snapshot.data['transactions'];

				this.reservation = {
				...(<IReservation>this._activatedRoute.snapshot.data['reservation']),
				date: moment(dates.start).format('YYYY-MM-DD'),
				timeStart: moment(dates.start).format('H:mm'),
				timeEnd: moment(dates.end).format('H:mm')
			};
		} else {
			// TODO: cabinetLimit
			let { cabinet, cabinetLimit, date, dateLimit, timeStart, timeStartLimit, timeEnd, timeEndLimit } = this._activatedRoute.snapshot.queryParams;

			if (date) {
				date = moment(date).format('YYYY-MM-DD');
			}

			// timeStart = moment(timeStart).format('H:mm'); // не требуется
			// timeEnd = moment(timeEnd).format('H:mm'); // не требуется

			// TODO: тип Object.entries в IDE
			this.reservation = (<any[]>Object.entries({ cabinet, cabinetLimit, date, dateLimit, timeStart, timeStartLimit, timeEnd, timeEndLimit }))
			.filter(([, param]) => param !== undefined)
			.reduce(
				(obj, [paramName, param]) => Object.assign(obj, { [paramName]: param }),
				{}
			);
		}
	}

	ngAfterViewInit() {
		// после инициализации sr-time-range

		this.formErrors = {};

		// автоматическая транзакция
		// const isPaid$ = this.reservationForm.controls['paymentState'].valueChanges
		// .filter(Boolean)
		// .distinctUntilChanged()
		// .pairwise()
		// .filter(([previousPaymentState, currentPaymentState]) => previousPaymentState === 'unpaid' && (currentPaymentState === 'paid' || currentPaymentState === 'checkout'))
		// .mapTo(true);

		// isPaid$.subscribe(() => {
		// 	this.isAutoTransaction = true;
		// });

		const finalPrice$ = Observable.merge(
			this.reservationForm.controls['price'].valueChanges,
			this.reservationForm.controls['staffPrice'].valueChanges,
			// isPaid$ // первоначальная стоимость
		)
		.map(() => {
			const price = this.reservationForm.get('price').value;
			const staffPrice = this.reservationForm.get('staffPrice').value;

			return (staffPrice != null) ? staffPrice : price;
		});
		// не реагирует, если статус оплаты изменился
		// .distinctUntilChanged();

		// TODO?: объединение isPaid$ и finalPrice$?
/*
		finalPrice$
		// ExpressionChangedAfterItHasBeenCheckedError
		.delay(0)
		.subscribe(price => {
			const transactionAmountControl = this.reservationForm.get('pendingTransaction.amount');

			if (this.isAutoTransaction && transactionAmountControl.pristine && !this.reservationForm.controls['paymentDebt'].value) {
				transactionAmountControl.setValue(price);
			}
		});
*/

/*
		// автоматический долг при поздней отмене
		const isLateCancellation$ = Observable.merge(
			this.reservationForm.controls['state'].valueChanges,
			this.reservationForm.controls['date'].valueChanges,
			this.reservationForm.controls['timeStart'].valueChanges
		)
		.map(() => {
			const state = this.reservationForm.get('state').value;
			const date = this.reservationForm.get('date').value;
			const timeStart = this.reservationForm.get('timeStart').value;
			// const paymentState = this.reservationForm.get('paymentState').value;

			const datetimeMoment = moment(`${date} ${timeStart}`);
			const currentMoment = moment();
			const isLessThanADay = datetimeMoment.diff(currentMoment) >= 0 && datetimeMoment.diff(currentMoment) < moment.duration(1, 'day').asMilliseconds();

			return (state === 'cancelled' && paymentState === 'unpaid' && isLessThanADay);
		})
		.distinctUntilChanged()
		.filter(Boolean)
		.subscribe(() => {
			const isLateCancellationDebt = window.confirm('Поздняя отмена. Добавить долг?');

			if (isLateCancellationDebt) {
				const paymentDebt = +this.reservationForm.get('paymentDebt').value;

				const price = this.reservationForm.get('price').value;
				const staffPrice = this.reservationForm.get('staffPrice').value;
				const totalDebt = paymentDebt + ((staffPrice != null) ? staffPrice : price);

				this.reservationForm.controls['paymentDebt'].setValue(totalDebt);
				this.reservationForm.controls['paymentDebt'].markAsDirty();
			}
		});
*/

		// цена
		Observable.merge(
			this.reservationForm.controls['kind'].valueChanges,
			this.reservationForm.controls['timeStart'].valueChanges,
			this.reservationForm.controls['timeEnd'].valueChanges
		)
		// ExpressionChangedAfterItHasBeenCheckedError: Expression has changed after it was checked.
		// Previous value: ''. Current value: 'Индивидуальный тариф: ...'
		.delay(0)
		.subscribe(() => {
			const kind = this.reservationForm.controls['kind'].value;
			const timeStart = this.reservationForm.controls['timeStart'].value;
			const timeEnd = this.reservationForm.controls['timeEnd'].value;
			let price;
			let priceDescription;

			if (kind === 'indie' || kind === 'group') {
				const priceResult = calculateReservationPrices(timeStart, timeEnd, kind);
				// console.log('priceResult', priceResult )
				if (priceResult) {
					price = priceResult.price;
					priceDescription = priceResult.description;
				} else {
					price = null;
					priceDescription = '';
				}
			} else {
				price = null;
			}
			console.log('price', price);

			price = price || null;

			this.reservationForm.controls['price'].setValue(price);
			this.priceDescription = priceDescription;
		});

/*
		this.reservationForm.get('pendingTransaction.datetime').valueChanges
		// ExpressionChangedAfterItHasBeenCheckedError: Expression has changed after it was checked.
		.delay(0)
		.subscribe(datetime => {
			let date = null;
			let time = null;

			if (datetime) {
				date = moment(datetime).format('YYYY-MM-DD');
				time = moment(datetime).format('HH:mm');
			}

			this.reservationForm.get('pendingTransaction.date').setValue(date);
			this.reservationForm.get('pendingTransaction.time').setValue(time);
		});

		Observable.merge(
			this.reservationForm.get('pendingTransaction.date').valueChanges,
			this.reservationForm.get('pendingTransaction.time').valueChanges
		)
		// ExpressionChangedAfterItHasBeenCheckedError: Expression has changed after it was checked.
		.delay(0)
		.subscribe(() => {
			const date = this.reservationForm.get('pendingTransaction.date').value;
			const time = this.reservationForm.get('pendingTransaction.time').value;

			if (date && time) {
				const datetimeMoment = moment(`${date}T${time}`);
				const previousDatetimeMoment = moment(this.reservationForm.get('pendingTransaction.datetime').value);

				if (datetimeMoment.isValid() && previousDatetimeMoment.isValid() && !datetimeMoment.isSame(previousDatetimeMoment)) {
					const datetime = datetimeMoment.format();
					this.reservationForm.get('pendingTransaction.datetime').setValue(datetime);
					this.reservationForm.get('pendingTransaction.datetime').markAsDirty();
				}
			}
			// TODO: рекурсия
//			else {
//				this.reservationForm.get('pendingTransaction.datetime').setValue(null);
//				this.reservationForm.get('pendingTransaction.datetime').markAsDirty();
//			}
		});
*/
		this.reservationForm.reset({ ...this.FORM_DEFAULTS, ...this.reservation });
		console.log('reservation', this.reservation);
		/*
		 // TODO: ngOnDestroy unsubscribe
		this._activatedRoute.params
		.pluck('dates')
		.filter(Boolean)
		.subscribe((dates) => {
			const model = {
				...this.FORM_DEFAULTS,
				date: moment(dates.start).format('YYYY-MM-DD'),
				timeStart: moment(dates.start).format('H:mm'),
				timeEnd: moment(dates.end).format('H:mm')
			};

			this.reservationForm.reset(model);

		});
*/
	}

	getFormId(id) {
		return this.formId + '-' + id;
	}

	async onSubmit() {
		console.log('submit', this.reservationForm.value);

		this.formModel = this.reservationForm.value;
		this.reservationForm.reset(this.formModel);

		const { isEdit, reservationId } = this;

		try {
			let request$;

			if (isEdit) {
				request$ = this._httpClient.patch(`/api/reservations/${reservationId}`, this._processForm(this.formModel))
			} else {
				const isConfirmed = await this.confirmationModal.confirm(this.formModel);
				if (isConfirmed) {
					request$ = this._httpClient.post('/api/reservations', this._processForm(this.formModel))
				} else {
					return false;
				}
			}

			const res = await request$.toPromise();

			this.formErrors = {};

			const successMessage = isEdit ? 'Бронь обновлена' : 'Бронь добавлена';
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

	isInvalidControl(controlNames) {
		if (Array.isArray(controlNames)) {
			const haveErrors = controlNames.some(controlName => controlName in this.formErrors);
			const arePristine = controlNames
			.map(controlName => this.reservationForm.controls[controlName])
			.every(control => control.pristine);

			return arePristine && haveErrors;
		} else {
			const controlName = controlNames;
			return this.reservationForm.controls[controlName].pristine && (controlName in this.formErrors);
		}
	}

	isInvalidDatetimeControl() {
		return (
			this.reservationForm.controls['date'].pristine &&
			this.reservationForm.controls['timeStart'].pristine &&
			this.reservationForm.controls['timeEnd'].pristine &&
			('dates.start' in this.formErrors) &&
			('dates.end' in this.formErrors)
		);
	}

	isActiveControl(controlName) {
		return (this.reservationForm.controls[controlName].value != null && this.reservationForm.controls[controlName].value !== '') || this.isInvalidControl(controlName);
	}

	isActiveDatetimeControl() {
		return (
			this.reservationForm.controls['date'].value ||
			this.reservationForm.controls['timeStart'].value ||
			this.reservationForm.controls['timeEnd'].value ||
			this.isInvalidDatetimeControl()
		);
	}

/*
	addCustomerUser() {
		if (this.reservationForm.dirty) {
			// TODO: модальное окно через гарды пути
			const isNavigationAllowed = window.confirm('Данные формы не были сохранены. Продолжить?');

			if (!isNavigationAllowed) {
				return false;
			}
		}

		return this._router.navigate(['/customer-users/add'], {
			queryParams: { backRoute: this._router.url }
		});
	}

	editCustomerUser() {
		const customerUser = this.reservationForm.get('customerUser').value;

		// TODO: customerUser не должен заполняться и всегда должен быть id
		const customerUserId = (customerUser && typeof customerUser === 'object')
			? customerUser._id
			: customerUser;

		if (!customerUserId) {
			return false;
		}

		if (this.reservationForm.dirty) {
			// TODO: модальное окно через гарды пути
			const isNavigationAllowed = window.confirm('Данные формы не были сохранены. Продолжить?');

			if (!isNavigationAllowed) {
				return false;
			}
		}

		return this._router.navigate(['/customer-users/edit', customerUserId], {
			queryParams: { backRoute: this._router.url }
		});
	}
*/

	protected _processForm(formModel) {
		const { timeStart, timeEnd, date } = formModel;

		let dateStart;
		let dateEnd;

		if (date && timeStart) {
			dateStart = moment(`${date} ${timeStart}`).toISOString();
		}

		if (date && timeEnd) {
			dateEnd = moment(`${date} ${timeEnd}`).toISOString();
		}

		// TODO: omit timeStart, timeEnd, date
		const processedFormModel: any = {
			...formModel,
			'dates.start': dateStart,
			'dates.end': dateEnd,
		};

		delete processedFormModel.date;

		return processedFormModel;
	}
}

