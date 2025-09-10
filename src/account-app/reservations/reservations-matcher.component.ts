import { AfterViewInit, Component, Input, OnInit, Pipe, PipeTransform } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

import { Observable } from 'rxjs/Observable';
import 'rxjs/add/operator/concat';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/pairwise';
import 'rxjs/add/operator/switchMap';

import moment from '../common/moment';

import { formatHours, unformatHours } from '../shared/time-range/time-range';
import { Params } from '../common/params';



// TODO: константы из настроек
const CABINETS_COUNT = 8;
const MIN_DURATION = 0.5;
const MIN_TIME = '10:00';
const MAX_TIME = '22:00';

@Component({
	// moduleId: module.id,
	selector: 'sr-reservations-matcher',
	templateUrl: './reservations-matcher.component.html',
	styles: [`			
.condition-card .btn-floating {
		float: left;
		margin: 12px;
}

.condition-card .card-content {
	margin-left: 40px;
}


input#date-start,
input#date-end,
:host /deep/ .select-wrapper {
		width: 10em;
}
	`]
})
export class ReservationsMatcherComponent {
	maxConditions = 10;

	conditionForm: FormGroup;

	// TODO: директива formId
	formId = 'reservationMatch' + Math.floor(Math.random() * 10 ** 4);

	cabinets: number[] = Array.from(new Array(CABINETS_COUNT).keys(), i => ++i);
	durations: string[] = [];
	conditions = [];
	matches = null;

	// TODO: валидация формы условия
	isValidCondition = false;

	constructor(
		private _httpClient: HttpClient,
		private _formBuilder: FormBuilder,
		private _router: Router,
	) {
		const minHour = unformatHours(MIN_TIME);
		const maxHour = unformatHours(MAX_TIME);

		// значения длительности
		for (let hour = MIN_DURATION; hour <= maxHour - minHour; hour += 0.5) {
			this.durations.push(formatHours(hour));
		}
		this.conditionForm = this._formBuilder.group({
			// cabinets: [this.cabinets],
			cabinets: [[]],
			dateStart: new Date().toISOString().substring(0, 10),
			dateEnd: new Date().toISOString().substring(0, 10),
			// dateStart: null,
			// dateEnd: null,
			timeStart: MIN_TIME,
			timeEnd: MAX_TIME,
			duration: null
		});

		// TODO: валидация формы условия
		this.conditionForm.valueChanges.subscribe((dateStart: string) => {
			const areCabinets = this.conditionForm.controls['cabinets'].value.some(Boolean);
			const areTimes = this.conditionForm.controls['timeStart'].value && this.conditionForm.controls['timeStart'].value !== formatHours(minHour) &&
				this.conditionForm.controls['timeEnd'].value && this.conditionForm.controls['timeEnd'].value !== formatHours(maxHour);

			const dateStartMoment = moment(this.conditionForm.controls['dateStart'].value);
			const dateEndMoment = moment(this.conditionForm.controls['dateEnd'].value);
			const areDates = dateStartMoment || dateEndMoment;
			const areValidDates = (!dateStartMoment && dateEndMoment) ||
				(dateStartMoment && !dateEndMoment) ||
				(dateStartMoment && dateEndMoment && dateStartMoment.isSameOrBefore(dateEndMoment));

			this.isValidCondition = areCabinets || areTimes || (areDates && areValidDates);
		});

		// сортировка выбранных кабинетов
		this.conditionForm.controls['cabinets'].valueChanges.subscribe((cabinets: number[]) => cabinets.sort());

		// даты по возрастанию и не раньше сегодня
		this.conditionForm.controls['dateStart'].valueChanges.subscribe((dateStart: string) => {
			console.log('dateStart', dateStart);
			const dateEnd: string = this.conditionForm.controls['dateEnd'].value;

			const dateStartMoment = moment(dateStart).startOf('day');
			const dateEndMoment = moment(dateEnd).startOf('day');

			if (!dateStartMoment.isValid() || !dateEndMoment.isValid()) {
				return;
			}

			const todayMoment = moment().startOf('day');
			const today = todayMoment.format('YYYY-MM-DD');

			if (dateStartMoment.isBefore(todayMoment)) {
				this.conditionForm.controls['dateStart'].setValue(today);
			} else if (dateStartMoment.isAfter(dateEndMoment)) {
				this.conditionForm.controls['dateEnd'].setValue(dateStart);
			}
		});

		this.conditionForm.controls['dateEnd'].valueChanges.subscribe((dateEnd: string) => {
			console.log('dateEnd', dateEnd);
			const dateStart: string = this.conditionForm.controls['dateStart'].value;

			const dateStartMoment = moment(dateStart);
			const dateEndMoment = moment(dateEnd);

			if (!dateStartMoment || !dateEndMoment) {
				return;
			}

			const todayMoment = moment().startOf('day');
			const today = todayMoment.format('YYYY-MM-DD');

			if (dateEndMoment.isBefore(todayMoment)) {
				this.conditionForm.controls['dateEnd'].setValue(today);
			} else if (dateEndMoment.isBefore(dateStartMoment)) {
				this.conditionForm.controls['dateStart'].setValue(dateEnd);
			}
		});
	}

	onMatchingSubmit() {
		this.onReset();
		this.onConditionSubmit();

		// TODO: тип параметров HttpParams
		const params = new Params({ fromObject: {
			conditions: JSON.stringify(this.conditions)
		} });

		return this._httpClient.get<any[]>('/api/reservations/matches', { params })
		//.map(res => res.json()) // HttpClient generic type
		.subscribe(
			matches => {
				for (const match of matches) {
					// TODO: форматированные даты на стороне сервера
					match.date = moment(match.dates.start).format('YYYY-MM-DD');
					match.timeStart = moment(match.dates.start).format('H:mm');
					match.timeEnd = moment(match.dates.end).format('H:mm');
				}
				this.matches = matches
			},
			err => {
				console.error(err);
				(<any>window).Materialize.toast('Ошибка запроса', 4000, 'materialize-red darken-1');
			}
		)
	}

	onReset() {
		this.conditions = [];
		this.matches = null;
	}

	getFormId(id) {
		return this.formId + '-' + id;
	}

	onConditionSubmit() {
		if (this.conditions.length > this.maxConditions) {
			return;
		}

		const condition: any = {};
		const { cabinets, timeStart, timeEnd } = this.conditionForm.value;

		if (cabinets.length && cabinets.length < this.cabinets.length) {
			condition.cabinets = [...cabinets];
		}

		// кабинеты указаны частично
		// TODO?: показывать "все"
		if (cabinets.length && cabinets.length < this.cabinets.length) {
			condition.cabinets = [...cabinets];
		}

		// промежуток времени
		// TODO?: показывать "любое"
		if ((timeStart && timeStart !== MIN_TIME) || (timeEnd && timeEnd !== MAX_TIME)) {
			condition.timeStart = this.conditionForm.value.timeStart;
			condition.timeEnd = this.conditionForm.value.timeEnd;
		}

		for (const prop of ['dateStart', 'dateEnd', 'duration']) {
			if (this.conditionForm.value[prop]) {
				condition[prop] = this.conditionForm.value[prop];
			}
		}

		if (Object.keys(condition).length) {
			this.conditions.push(condition);
		}
	}

	removeCondition(removedCondition) {
		this.conditions = this.conditions.filter(condition => condition !== removedCondition);
	}


	addReservation(match) {
		const { cabinet, date, timeStart, timeEnd } = match;

		const queryParams: any = {
			date,
			dateLimit: date,
			timeStart,
			timeStartLimit: timeStart,
			timeEnd,
			timeEndLimit: timeEnd
		};

		if (cabinet) {
			queryParams.cabinet = cabinet;
			queryParams.cabinetLimit = cabinet;
		}


		queryParams.backRoute = '/reservations';

		return this._router.navigate(['/reservations/add'], { queryParams });
	}
}