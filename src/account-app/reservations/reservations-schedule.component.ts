import { Attribute, AfterViewInit, Component, EventEmitter, Inject, Input, HostListener, OnChanges, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { Subject } from 'rxjs/Subject';
import { Subscription } from 'rxjs/Subscription';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/delay';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/operator/skip';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/operator/timeout';

import '../common/fullcalendar';
import moment from '../common/moment';
import fullCalendar from '../common/fullcalendar';
import * as $ from 'jquery';
import * as qs from 'qs';

import { ReservationEditorComponent } from './reservation-editor.component';
import { WINDOW } from '../shared/global';
import bind from 'autobind-decorator';



// TODO: константы из настроек
const CABINETS_COUNT = 8;
const ZONE_HOURS = [
	'00:00',
	'10:00',
	'12:00',
	'15:00',
	'22:00'
];

const CALENDAR_VIEW_NAME_REGEXP = /^cabinet(?:Day|Week|ThreeDays)$/;



@Component({
	// moduleId: module.id,
	selector: 'sr-reservations-schedule',
	template: `
		<div class="hide-on-small-only">
			<div class="button-group">
				<button
					*ngFor="let cabinet of cabinets"
					type="button"
					(click)="toggleCabinetFilter(cabinet)"
					[disabled]="selectedCabinet"
					[ngClass]="isCabinetFiltered(cabinet) ? 'grey' : 'white'"
					class="waves-effect waves-grey btn"
				>
					<span ngClass="cabinet-legend cabinet-legend-{{ cabinet}}"><!--■--></span> {{ cabinet }}
				</button><button
					type="button"
					(click)="toggleCabinetsFilter()"
					[disabled]="selectedCabinet"
					[ngClass]="areCabinetsFiltered() ? 'grey' : 'white'"
					class="btn"
				>
					все
				</button>
			</div>
			<br>
		</div>
		
		<div
			[class.filtered-cabinet-1]="isCabinetFiltered(1)"
			[class.filtered-cabinet-2]="isCabinetFiltered(2)"
			[class.filtered-cabinet-3]="isCabinetFiltered(3)"
			[class.filtered-cabinet-4]="isCabinetFiltered(4)"
			[class.filtered-cabinet-5]="isCabinetFiltered(5)"
			[class.filtered-cabinet-6]="isCabinetFiltered(6)"
			[class.filtered-cabinet-7]="isCabinetFiltered(7)"
			[class.filtered-cabinet-8]="isCabinetFiltered(8)"
			#calendar id="calendar"
		></div>

		<input materialize="pickadate" [materializeParams]="[{ closeOnSelect: true }]" class="hide" #calendarDatePicker>
	`,
	styleUrls: ['reservations-schedule.component.css']
})
export class ReservationsScheduleComponent implements AfterViewInit, OnDestroy {
	@Input('cabinet') selectedCabinet: number | null;
	@Input('date') calendarDate: string;
	@Output('dateChange') calendarDateChange = new EventEmitter<string>();
	@Input('view') calendarView: string;
	@Output('viewChange') calendarViewChange = new EventEmitter<string>();
	@Output('reservationClick') reservationClick = new EventEmitter<{ reservation: any, date: string }>();

	cabinets: number[] = Array.from(new Array(CABINETS_COUNT).keys(), i => ++i);
	cabinetsFilter = new Set<number>();

	TIMEOUT = 30000;
	$calendar: any;
	reservations: any[];
	protected _cabinetOptions = {
		cabinetsCount: CABINETS_COUNT,
		zoneHours: ZONE_HOURS
	};

	protected _isMobile$: Observable<boolean>;
	protected _isMobile: boolean = false;
	protected _isMobileSubscription: Subscription;
	protected _resizeSubject = new Subject();

	protected _isTimeMark: boolean;
	protected _isExtendedTimeSpan: boolean;


	// TODO: нормальное кеширование
	protected _periodStartMoment;
	protected _periodEndMoment;

	@ViewChild('calendar')
	calendarRef;

	@ViewChild('calendarDatePicker')
	calendarDatePickerRef;

	@HostListener('window:resize', ['$event'])
	onResize(e) {
		this._resizeSubject.next({
			width: e.target.innerWidth,
			height: e.target.innerHeight,
		});
	}

	constructor(
		@Attribute('timeMark') timeMark,
		@Attribute('extendedTimeSpan') extendedTimeSpan,
		private _httpClient: HttpClient,
		@Inject(WINDOW) private _window: any
	) {
		this._isTimeMark = (timeMark != null);
		this._isExtendedTimeSpan = (extendedTimeSpan != null);
	}

	ngOnInit() {
		const { _window: window } = this;

		this._isMobile = this.getIsMobile();

		this._isMobile$ = this._resizeSubject.asObservable()
		.debounceTime(50)
		.filter(Boolean)
		.map(({ width }) => width)
		.distinctUntilChanged()
		.map(width => {
			return this.getIsMobile();
			// return (width <= 600);
		})
		.startWith(this._isMobile)
		.distinctUntilChanged()
		.delay(0); // ExpressionChangedAfterItHasBeenCheckedError: Expression has changed after it was checked
	}

	ngAfterViewInit() {
		// this.initCalendar();

		this._isMobileSubscription = this._isMobile$.subscribe(isMobile => {
			this._isMobile = isMobile;

			this.destroyCalendar();
			this.initCalendar();
		});
	}

	ngOnDestroy() {
		this._isMobileSubscription.unsubscribe();
		this.destroyCalendar();
	}

	toggleCabinetFilter(cabinet: number) {
		if (this.selectedCabinet) {
			return;
		}

		if (this.cabinetsFilter.has(cabinet)) {
			this.cabinetsFilter.delete(cabinet);
		} else {
			this.cabinetsFilter.add(cabinet);
		}
	}

	toggleCabinetsFilter() {
		if (this.selectedCabinet) {
			return;
		}

		if (this.cabinetsFilter.size) {
			this.cabinetsFilter.clear();
		} else {
			this.cabinetsFilter = new Set(this.cabinets);
		}
	}

	isCabinetFiltered(cabinet: number) {
		if (this.selectedCabinet) {
			return (this.selectedCabinet !== cabinet);
		} else {
			return this.cabinetsFilter.has(cabinet);
		}	
	}

	areCabinetsFiltered() {
		if (this.selectedCabinet) {
			return true;
		} else {
			return (this.cabinetsFilter.size > 0);
		}	
	}

	getIsMobile(): boolean {
		const { _window: window } = this;

		// TODO?: интеграция с брейкпоинтами Materialize
		return window.matchMedia('only screen and (max-width : 600px)').matches;
	}
/*
	updateEvent(event) {
		return this.calendar.fullCalendar('updateEvent', event);
	}
*/

	onEditorRefresh() {
		this.fetchReservations(true)
		.then(() => this.$calendar.fullCalendar('refetchEvents'));
	}

	fetchReservations(force = false, dateStart?: Date, dateEnd?: Date) {
		if (!this.reservations || force) {
/*
			const params = new SearchParams({
				// $skip: ,
				$limit: '',
			});
*/
			// TODO: тип параметров HttpParams
			// TODO: общий долг по брони
			const paramsObj: any = { $limit: null };

			
			if (this.selectedCabinet) {
				// Только  фильтр на графике
				// paramsObj.cabinet = this.selectedCabinet;
			}

			if (dateStart) {
				paramsObj['dates.start'] = { $gte: dateStart };
			}

			if (dateEnd) {
				paramsObj['dates.end'] = { $lte: dateEnd };
			}

			const params = <HttpParams><any>qs.stringify(
				paramsObj,
				{ encode: false, strictNullHandling: true }
			);

			this.reservations = [];

			return this._httpClient.get<{ data: any[] }>('/api/reservations', { params })
			.timeout(this.TIMEOUT)
			//.map(res => res.json()) // HttpClient generic type
			.map(({ data }) => data)
			.toPromise()
			.then(reservations => {
				return this.reservations = reservations;
			})
			.catch(err => {
				this.reservations = null;
				throw err;
			});
		} else {
			return Promise.resolve(this.reservations);
		}
	}

	async getEvents(dateStartMoment, dateEndMoment) {
		// TODO: нормальное кеширование
		let isCache;

		if (
			this._periodStartMoment && this._periodEndMoment &&
			this._periodStartMoment.isSameOrBefore(dateStartMoment) &&
			this._periodEndMoment.isSameOrAfter(dateEndMoment)
		) {
			isCache = true;
			// this._periodStartMoment = currentPeriodStartMoment;
			// this.currentPeriodEndMoment = currentPeriodStartMoment;
		} else {
			isCache = false;
			this._periodStartMoment = dateStartMoment.subtract(1, 'week').startOf('isoweek');
			this._periodEndMoment = dateEndMoment.add(3, 'week').endOf('isoweek');
		}

		const dateStart = this._periodStartMoment.toDate();
		const dateEnd = this._periodEndMoment.toDate();

		const reservations = await this.fetchReservations(!isCache, dateStart, dateEnd);

		const events = reservations.map(reservation => {
			const { cabinet, claimed, paymentDebt, paymentState, customerUser, staffNote } = reservation;

			let fullName = '';
			let totalDebt;
			let fullStaffNote = staffNote || '';

			if (customerUser) {
				fullName = [customerUser.lastName, customerUser.firstName, customerUser.middleName].join(' ');
				totalDebt = customerUser.totalDebt;

				fullStaffNote += (fullStaffNote ? '\n' : '') + (customerUser.staffNote || '');
			}

			let customerNote = '';

			if (reservation.note) {
				customerNote = `[ПРИМЕЧАНИЕ КЛИЕНТА] ${reservation.note}`;
			}

			const note = [fullStaffNote, customerNote].filter(Boolean).join('\n') || null;

			const { start, end } = reservation.dates;
			return {
				reservation,
				cabinet,
				claimed,
				paymentDebt,
				paymentState,
				totalDebt,
				note,
				start,
				end,
				title: fullName,
				className: `fc-event-cabinet-${cabinet}`
			};
		});

		// console.log('events', events);

		return events;
	}

	initCalendar() {
		const { _cabinetOptions: cabinetOptions, _isMobile: isMobile, _isTimeMark: isTimeMark, _isExtendedTimeSpan: isExtendedTimeSpan } = this;
		const { calendarDate, calendarView } = this;

		// текущая дата
		let calendarDateMoment;

		if (calendarDate) {
			calendarDateMoment = moment(calendarDate, 'YYYY-MM-DD');
			if (!calendarDateMoment.isValid()) {
				calendarDateMoment = moment();
			}
		} else {
				calendarDateMoment = moment();
		}

		calendarDateMoment.startOf('day');

		let calendarDefaultView;

		if (CALENDAR_VIEW_NAME_REGEXP.test(calendarView) && !(isMobile && calendarView === 'cabinetWeek')) {
			calendarDefaultView = calendarView;
		} else {
			calendarDefaultView = isMobile
				? 'cabinetThreeDays'
				: 'cabinetWeek';
		}


		const calendarHeaderViews = isMobile
			? 'cabinetThreeDays,cabinetDay'
			: 'cabinetWeek,cabinetThreeDays,cabinetDay';

		const minTime = isExtendedTimeSpan
			? '08:00:00'
			: '10:00:00';

		const maxTime = isExtendedTimeSpan
			? '24:00:00'
			: '22:00:00';

		const calendar = this.calendarRef.nativeElement;
		this.$calendar = (<any>$(calendar)).fullCalendar({
			cabinetOptions,

			firstDay: 1, // понедельник
			locale: 'ru',
			timezone: 'local', // TODO: твердо забить +03:00
			contentHeight: 600,
			dragOpacity: 0.66,
			nowIndicator: isTimeMark,
			defaultView: calendarDefaultView,
			header: {
				left: 'prev title next',
				center: calendarHeaderViews,
				right: 'today datePicker'
				// left: 'prev,next today',
				// center: 'title',
			},
			views: {
				cabinetDay: {
					titleFormat: 'DD/MM/YYYY',
					// slotLabelInterval: '03:00',
					scrollTime: '10:00:00',
					minTime,
					maxTime,
					slotEventOverlap: false
				},
				cabinetWeek: {
					titleFormat: 'DD/MM/YYYY',
					// slotLabelInterval: '03:00',
					scrollTime: '10:00:00',
					minTime,
					maxTime,
					slotEventOverlap: false
				},
				cabinetThreeDays: {
					titleFormat: 'DD/MM/YYYY',
					// slotLabelInterval: '03:00',
					scrollTime: '10:00:00',
					minTime,
					maxTime,
					slotEventOverlap: false
				}
			},
			/*		businessHours: {
			 dow: [0, 1, 2, 3, 4, 5, 6],
			 start: '10:00',
			 end: '22:00'
			 },*/
			timeFormat: 'H:mm',
			smallTimeFormat: 'H:mm',
			columnFormat: 'D/M, ddd',
			defaultTimedEventDuration: '01:00:00',
			customButtons: {
				datePicker: {
					text: 'Выбор',
					click: () => {
						// TODO: рефакторинг выбора даты
						const $datePicker: any = $(this.calendarDatePickerRef.nativeElement);
						const datePicker = $datePicker.pickadate('picker');

						datePicker.on('set', selectedDateObj => {
							datePicker.off();
							const selectedDateTimestamp = selectedDateObj.select;
							const selectedDateMoment = moment(selectedDateTimestamp);

							if (selectedDateMoment.isValid()) {
								this.$calendar.fullCalendar('gotoDate', selectedDateMoment);
							}
						});

						datePicker.on('close', () => {
							datePicker.off();
						});

						// вне зоны
						setTimeout(() => {
							datePicker.open();
						});
					}
				}
			},
			/*
			 eventRender: function(event, element, view) {
			 console.log(event, element);

			 element.find('.fc-content').text(event.cabinet);

			 // var timeText = this.getEventTimeText(event);
			 // event.attr('title', timeText);
			 },
			 */
			defaultDate: calendarDateMoment.format(),

			editable: false,
			// eventLimit: true,

			// eventClick: (event, _nativeEvent, _view) => {
			// 	console.log('click', event);
			// },

			eventRender: (event, element) => {
				const { reservation } = event;

				element.on('dblclick', _nativeEvent => {
					// const dateMoment = this.$calendar.fullCalendar('getDate');
					// const date = dateMoment.format('YYYY-MM-DD');

					const { calendarDate } = this;
					this.reservationClick.emit({ reservation, date: calendarDate })
				});
			},

			eventDestroy: (_event, element, _view) => {
				element.off('dblclick');
			},

			// eventOverlap: false,
			eventOverlap: function (obstacleEvent, event) {
				// console.log('eventOverlap', obstacleEvent, event);

				return !obstacleEvent.cabinet || !event.cabinet || obstacleEvent.cabinet !== event.cabinet;
			},
			eventAllow: function (destination, _event) {
				const isSameDay = !!destination.start.isSame(destination.end, 'day');

				return isSameDay;
			},
			events: (start, end, timezone, cb) => {
				console.log('events', start, end, timezone);
				// TODO: запрос промежутков
				this.getEvents(start, end)
				.then(cb)
				.catch(err => console.error(err));
			},
			viewRender: (view, _element) => {
				const calendarDateMoment = view.intervalStart;
				const calendarDate = calendarDateMoment.format('YYYY-MM-DD');

				// this.calendarDate обновится после CD
				this.calendarDateChange.emit(calendarDate);

				if (CALENDAR_VIEW_NAME_REGEXP.test(view.name)) {
					this.calendarViewChange.emit(view.name);
				}
			}
		});
	}

	destroyCalendar() {
		// TODO: рефакторинг выбора даты
		// неизвестно, будут ли утечки без закрытия окна
		const $datePicker: any = $(this.calendarDatePickerRef.nativeElement);
		const datePicker = $datePicker.pickadate('picker');
		datePicker.close();

		if (this.$calendar) {
			this.$calendar.fullCalendar('destroy');
			return true;
		} else {
			return false;
		}
	}
}