import { Component, EventEmitter } from '@angular/core';
import { Subject } from 'rxjs/Subject';
import 'rxjs/add/operator/last';
import 'rxjs/add/operator/toPromise';

import { MaterializeAction } from 'angular2-materialize';

import moment from '../common/moment';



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
	selector: 'sr-reservation-cancellation-modal',
	// TODO: label for
	templateUrl: 'reservation-cancellation-modal.component.html',
	styles: [``]
})
export class ReservationCancellationModal {
	modalActions = new EventEmitter<string|MaterializeAction>();
	model: any;

	_confirmationSubject: Subject<boolean>;

	constructor() {}

	ngOnDestroy() {
		this._confirmationSubject.unsubscribe();
	}

	async confirm(model: object = {}): Promise<boolean> {
		this._confirmationSubject = new Subject<boolean>();
		console.log('model', model);
		this.model = model;

		this.openModal();

		const confirmation = await this._confirmationSubject.asObservable().last().toPromise();
		this.model = null;

		return confirmation;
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

	getTransaction(transaction) {
		if (!transaction || transaction.amount == null) {
			return '-';
		} else {

			return [
				moment(transaction.datetime).format('YYYY/MM/DD'),
				transaction.amount,
				this.getPaymentKind(transaction.paymentKind),
				transaction.description
			].join(', ');
		}
	}

	isLateCancellation() {
		return true;
	}

	closeModal(confirmation: boolean) {
		this.modalActions.emit({ action: 'modal', params: ['close'] });
		this._confirmationSubject.next(confirmation);
		this._confirmationSubject.complete();
	}

	openModal() {
		this.modalActions.emit({ action: 'modal', params: ['open'] });
	}
}

