import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';

import { Observable } from 'rxjs/Observable';
import 'rxjs/add/operator/concat';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/operator/switchMap';

import moment from '../common/moment';
import * as qs from 'qs';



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
	selector: 'sr-reservations-list-page',
	template: `
<div class="row">
	<div class="col s12">
		<h2 class="h4 heading primary-text">Брони</h2>
	</div>
	<!--<sr-reservation-modal (refresh)="fetchReservations(reservationsPage)"></sr-reservation-modal>-->
</div>

<div class="row">
	<sr-reservations-list></sr-reservations-list>
</div>
	`,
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
export class ReservationsListPageComponent implements OnInit {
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
		customerUser: null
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
				all: true,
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
}