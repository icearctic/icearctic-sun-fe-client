import { Attribute, Input, Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';

import { Observable } from 'rxjs/Observable';
import 'rxjs/add/operator/concat';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/operator/switchMap';

import * as httpStatus from 'http-status-codes';
import moment from '../common/moment';
import * as qs from 'qs';

import { ReservationCancellationModal } from './reservation-cancellation-modal.component';


const stateDescriptions = {
	inactive: 'Неактивна',
	active: 'Активна',
	cancelled: 'Отменена'
};

const kindDescriptions = {
	indie: 'Индивид',
	group: 'Группа'
};

const paymentKindDescriptions = {
	cash: 'Наличные',
	transfer: 'Перевод'
};

const paymentStateDescriptions = {
	unpaid: 'Не оплачено',
	paid: 'Оплачено',
	checkout: 'По кассе'
};

@Component({
	// moduleId: module.id,
	selector: 'sr-reservations-list',
	templateUrl: './reservations-list.component.html',
	styles: [`
.reservation.cancelled {
	opacity: 0.5;
	transition: opacity 0.5s;
}

.reservation.cancelled:hover {
	opacity: 1;
}

.reservation.debt {
	background-color: rgba(185, 41, 27, 0.2);
}
	`]
})
export class ReservationsListComponent implements OnInit {
	@ViewChild('cancellationModal')
	cancellationModal: ReservationCancellationModal;

	// TODO: 200, $limit
	readonly PER_PAGE = 100;

	FORM_DEFAULTS = {
		// cabinet: '',
		// kind: '',
		// paymentKind: 'cash',
		state: null,
		paymentState: null,
		dateStart: null,
		dateEnd: null,
		customerUser: null,
		claimed: null,
		noTransactions: null,
		debt: null
	};

	reservations: any[];
	reservationsPages: number[] = [];
	reservationsPage: number = 1;

	constructor(
		private _httpClient: HttpClient,
		private _formBuilder: FormBuilder
	) {}

	ngOnInit() {
		this.fetchReservations();
	}

	ngAfterViewInit() {}

	fetchReservations(page = 1) {

/*
		const params = new SearchParams(qs.stringify(Object.assign(
			this.filters,
			{
				foo: 'foo&bar&',
				$skip: (<string><any>((page - 1) * this.PER_PAGE)),
				$sort: 'dates.start cabinet',
			}
		), { encode: false }));
*/

		// TODO: экранирование, но с распознаванием query сервером
		// TODO: тип параметров HttpParams
		const params = <HttpParams><any>qs.stringify(Object.assign(
			{},
			{
				own: true,
				$skip: (page - 1) * this.PER_PAGE,
				$sort: 'dates.start cabinet',
			}
		), { encode: false, strictNullHandling: true });

		// params.set('$skip', <string><any>((page - 1) * this.PER_PAGE));
		// params.set('$sort', 'dates.start cabinet');
		// params.set('filters', JSON.stringify(this.filters));

		return this._httpClient.get<{ total: number, data: any[] }>('/api/reservations', { params })
		//.map(res => res.json()) // HttpClient generic type
		.subscribe(
			response => {
				console.log(response);

				const pagesCount = Math.ceil(response.total / this.PER_PAGE) || 0;

				this.reservations = response.data;
				this.reservationsPages = Array.from(new Array(pagesCount).keys(), i => ++i);

				this.reservationsPage = page;

				if (page < 1) {
					this.reservationsPage = 1;
				}

				if (page > this.reservationsPages.length) {
					this.reservationsPage = this.reservationsPages.length;
				}
			},
			err => {
				console.error(err);
				(<any>window).Materialize.toast('Ошибка запроса', 4000, 'materialize-red darken-1');
			}
		);
	}

	// TODO: virtual fullName
	getFullName(user) {
		return [
			user.lastName || '',
			user.firstName || '',
			user.middleName || ''
		].join(' ');
	}

	getState(state) {
		return stateDescriptions[state] || '';
	}

	getKind(kind) {
		return kindDescriptions[kind] || '';
	}

	getPaymentKind(paymentKind) {
		return paymentKindDescriptions[paymentKind] || '';
	}

	getPaymentState(paymentState) {
		return paymentStateDescriptions[paymentState] || '';
	}

	getClaimed(claimed) {
		return claimed ? 'да' : 'нет';
	}


	getPricesTotal(): number {
		if (!this.reservations)
			return;

		return this.reservations
		.filter(({ state }) => state !== 'cancelled')
		.map(({ price, staffPrice }) => (staffPrice != null) ? staffPrice : price)
		.reduce((pricesTotal, prices) => pricesTotal += prices, 0);
	}

	isCancellableReservation(reservation) {
		return reservation.state !== 'cancelled' && moment(reservation.dates.end).isAfter(moment());
	}

	async onCancel(reservation) {
		const reservationId = reservation._id;

		try {
			const isConfirmed = await this.cancellationModal.confirm(reservation);
			let request$;
			let successMessage;

			if (isConfirmed) {
				if (moment(reservation.dates.end).subtract(1, 'day').isAfter(moment())) {
					const debt = reservation.staffPrice || reservation.price;

					request$ = this._httpClient.patch(`/api/reservations/${reservationId}`, {
						state: 'cancelled',
						debt
					});
					successMessage = 'Бронь отменена с долгом';
				} else {
					request$ = this._httpClient.patch(`/api/reservations/${reservationId}`, { state: 'cancelled' });
					successMessage = 'Бронь отменена';
				}


				const res = await request$.toPromise();

				(<any>window).Materialize.toast(successMessage, 4000, 'green darken-1');

				// TODO: улучшить управление моделями или подгружать измененные с сервера
				// TODO: долг
				reservation.state = 'cancelled';
			} else {
				return false;
			}
		} catch (_res) {
			const res = <HttpErrorResponse>_res;
			const result: { errors: object } = res.error;
			// if (res.status === httpStatus.BAD_REQUEST && result && result.errors) {}

			console.error(res);
			(<any>window).Materialize.toast('Ошибка запроса', 4000, 'materialize-red darken-1');
		}
	}
}