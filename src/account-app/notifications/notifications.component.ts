import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';

import { Observable } from 'rxjs/Observable';
import 'rxjs/add/operator/concat';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/operator/switchMap';

import moment from '../common/moment';
import * as qs from 'qs';
import { Router } from '@angular/router';
// import { NotificationService } from '../shared/notification.service';


// TODO: запрос данных по связанным броням
/*
export const notificationMessageFactoriesMap = {
	'Reservation:updateDate': (datetime: string, cabinet: number) => `Обновлена дата брони ${datetime}, кабинет ${cabinet}`,
	'Reservation:updatePrice': (datetime: string, cabinet: number, price: number) => `Обновлена стоимость брони ${datetime}, кабинет ${cabinet}`,
	'Reservation:activate': (datetime: string, cabinet: number) => `Активирована бронь ${datetime}, кабинет ${cabinet}`
};
*/
export const notificationMessageFactoriesMap = {
	'Reservation:updateDate': () => `Обновлена дата брони`,
	'Reservation:updatePrice': () => `Обновлена стоимость брони`,
	'Reservation:activate': () => `Активирована бронь`
};

export const notificationEntitiesMap = {
	'CustomerUser': 'customer-users',
	'Reservation': 'reservations'
}

@Component({
	// moduleId: module.id,
	selector: 'sr-notifications',
	templateUrl: './notifications.component.html',
	styles: [`
		.read {
				opacity: 0.5;
		}

		.read:hover {
				opacity: 1;
		}
	`]
})
export class NotificationsComponent implements OnInit {
	// TODO: 200, $limit
	readonly PER_PAGE = 100;

	notifications: any[];
	notificationsPages: number[] = [];
	notificationsPage: number = 1;

	constructor(
		private _httpClient: HttpClient,
		private _router: Router,
		// private _notificationService: NotificationService
	) {}

	ngOnInit() {
		this.fetchNotifications();
	}

	ngAfterViewInit() {}

	fetchNotifications(page = 1) {
		// TODO: экранирование, но с распознаванием query сервером
		// TODO: тип параметров HttpParams
		const params = <HttpParams><any>qs.stringify(Object.assign(
			{},
			{
				$skip: (page - 1) * this.PER_PAGE,
				$sort: '-createdAt',
				// read: { $ne: true }
			}
		), { encode: false, strictNullHandling: true });

		return this._httpClient.get<{ total: number, data: any[] }>('/api/notifications', { params })
		//.map(res => res.json()) // HttpClient generic type
		.subscribe(
			response => {
				console.log(response);

				const pagesCount = Math.ceil(response.total / this.PER_PAGE) || 0;

				this.notifications = response.data;
				this.notificationsPages = Array.from(new Array(pagesCount).keys(), i => ++i);

				this.notificationsPage = page;

				if (page < 1) {
					this.notificationsPage = 1;
				}

				if (page > this.notificationsPages.length) {
					this.notificationsPage = this.notificationsPages.length;
				}
			},
			err => {
				console.error(err);
				(<any>window).Materialize.toast('Ошибка запроса', 4000, 'materialize-red darken-1');
			}
		);
	}

	getMessage({ entity, action, customerUser }) {
		const messageId = `${entity}:${action}`;

		const messageFactory = notificationMessageFactoriesMap[messageId];
		if (messageFactory) {
			return messageFactory();
		} else {
			return messageId;
		}
	}

	toggleRead(notification) {
		const isRead = notification.read = !notification.read;

		return this._httpClient.patch<{ total: number, data: any[] }>('/api/notifications/' + notification._id, { read: isRead })
		.subscribe(
			response => {
/*
				if (isRead) {
					this._notificationService.removeUnread();
				} else {
					this._notificationService.addUnread();
				}
*/
				console.log(response);
			},
			err => {
				console.error(err);
				(<any>window).Materialize.toast('Ошибка запроса', 4000, 'materialize-red darken-1');
			}
		);
	}
}