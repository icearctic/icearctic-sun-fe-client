import { AfterViewInit, Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';

import moment from '../../common/moment';



// TODO: константы из настроек
const CABINETS_COUNT = 8;
const MIN_DURATION = 0.5;
const MIN_TIME = '10:00';
const MAX_TIME = '22:00';

// TODO: настройки диапазона часов
const MIN_HOUR = 10;
const MAX_HOUR = 22;

export function formatHours(val) {
	return Math.floor(val) + ':' + ((val - Math.floor(val)) * 6) + '0';
	// двузначные часы для сравнения строк
	// return String(Math.floor(val)).padStart(2, '0') + ':' + ((val - Math.floor(val)) * 6) + '0';
}

export function unformatHours(val) {
	if (/^\d{2}:\d{2}/.test(val)) {
		const [hours, minutes] = val.split(':');
		return +hours + minutes / 60;
		// почему-то вызывается в ui slider с численными значениями, но преобразованными в строку
	} else {
		return parseFloat(val);
	}
}

@Component({
	selector: 'sr-time-range',
	template: `
<ng-container *ngIf="grid; then grid else noGrid"></ng-container>

<ng-template #grid>
	<div class="row">
		<div class="input-field col s12 l6">
			<br>
			<div #timeRangeSlider></div>
		</div>

		<div class="time-range input-field col s12 l6">
			<i *ngIf="icon" class="material-icons prefix">schedule</i>

			<select materialize="material_select" [materializeSelectOptions]="timeStartOptions" [formControl]="startControl" [attr.id]="getFormId('time-start')" [class.invalid]="startControl.pristine && endControl.pristine && formError">
				<option *ngFor="let timeStartOption of timeStartOptions" [disabled]="timeStartOption.isDisabled" [ngValue]="timeStartOption.value">{{ timeStartOption.value }}</option>
			</select>
			–
			<select materialize="material_select" [materializeSelectOptions]="timeEndOptions" [formControl]="endControl" [class.invalid]="startControl.pristine && endControl.pristine && formError">
				<option *ngFor="let timeEndOption of timeEndOptions"[disabled]="timeEndOption.isDisabled" [ngValue]="timeEndOption.value">{{ timeEndOption.value }}</option>
			</select>
			<!--<label attr.data-error="{{ formError }}" [attr.for]="getFormId('time-start')">Временной промежуток</label>-->
		</div>
		
		<div class="input-field col s12">
			<!--<label attr.data-error="{{ formError }}" [attr.for]="getFormId('time-start')" class="active">Временной промежуток</label>-->
		</div>
	</div>
	
</ng-template>

<ng-template #noGrid>
	<div class="time-range">
		<i *ngIf="icon !== undefined" class="material-icons prefix">schedule</i>

		<select materialize="material_select" [materializeSelectOptions]="timeStartOptions" [formControl]="startControl" [attr.id]="getFormId('time-start')" [class.invalid]="startControl.pristine && endControl.pristine && formError">
			<option *ngFor="let timeStartOption of timeStartOptions" [disabled]="timeStartOption.isDisabled" [ngValue]="timeStartOption.value">{{ timeStartOption.value }}</option>
			<!--<option *ngFor="let timeStartOption of timeStartOptions" [ngValue]="timeStartOption">{{ timeStartOption }}</option>-->
		</select>
		–
		<select materialize="material_select" [materializeSelectOptions]="timeEndOptions" [formControl]="endControl" [class.invalid]="startControl.pristine && endControl.pristine && formError">
			<option *ngFor="let timeEndOption of timeEndOptions"[disabled]="timeEndOption.isDisabled" [ngValue]="timeEndOption.value">{{ timeEndOption.value }}</option>
			<!--<option *ngFor="let timeEndOption of timeEndOptions" [ngValue]="timeEndOption">{{ timeEndOption }}</option>-->
		</select>

		<br>
		<label [class.active]="startControl.pristine && endControl.pristine && formError" attr.data-error="{{ formError }}" [attr.for]="getFormId('time-start')">Временной промежуток</label>
	</div>

	<br>
	<div #timeRangeSlider></div>
	<p></p>
</ng-template>
	`,
	// TODO: без :host /deep/
	styles: [`		
:host /deep/ .time-range select {
	width: 50px !important;
}

:host /deep/ .time-range .select-wrapper {
	width: 50px !important;
	display: inline-block !important;
}

:host /deep/ .time-range .prefix ~ .select-wrapper {
		/*margin-left: 1rem;*/
		margin-left: 0;
		
}
:host /deep/ .time-range .prefix+.select-wrapper {
	margin-left: 3rem;
}

:host /deep/ .time-range .select-wrapper+label,
:host /deep/ .time-range .select-wrapper+br+label {
		position: static !important; 
}

/*
:host /deep/ .noUi-target {
	margin-left: 8px;
	margin-right: 8px;
}
*/

:host /deep/ .noUi-tooltip span {
	font-size: 10px;
	cursor: pointer;
}
	`]
})
export class TimeRangeComponent implements OnInit, AfterViewInit {
	@Input('icon') icon?;
	@Input('grid') grid?;
	@Input('formError') formError?;
	@Input('startControl') startControl: FormControl;
	@Input('endControl') endControl: FormControl;
	@Input('startLimit') startLimit?: string;
	@Input('endLimit') endLimit?: string;

	@ViewChild('timeRangeSlider')
	timeRangeSliderRef;

	// TODO: директива formId
	formId = 'reservation' + Math.floor(Math.random() * 10 ** 4);

	timeStartOptions: { value: string, hours: number, isDisabled: boolean }[] = [];
	timeEndOptions: { value: string, hours: number, isDisabled: boolean }[] = [];

	constructor() {
		const minHour = unformatHours(MIN_TIME);
		const maxHour = unformatHours(MAX_TIME);

		// значения времени
		for (let hour = minHour; hour <= maxHour - MIN_DURATION ; hour += 0.5) {
			this.timeStartOptions.push({
				value: formatHours(hour),
				hours: hour,
				isDisabled: false
			});
		}

		for (let hour = minHour + MIN_DURATION; hour <= maxHour ; hour += 0.5) {
			this.timeEndOptions.push({
				value: formatHours(hour),
				hours: hour,
				isDisabled: false
			});
		}
	}

	ngOnInit() {
		// TODO: unsubscribe
		this.startControl.valueChanges
		.filter(Boolean)
		.subscribe(timeStart => {
			console.log('timeStart', timeStart);
			const hoursStart = unformatHours(timeStart);

			let hoursEndLimit;

			if (this.endLimit) {
				hoursEndLimit = unformatHours(this.endLimit);
			}

			// иммутабль
			this.timeEndOptions = this.timeEndOptions.map(timeEndOption => {
				const hoursEnd = timeEndOption.hours;
				const isDisabled = (hoursEndLimit && hoursEnd > hoursEndLimit) ||
					(hoursStart + MIN_DURATION > hoursEnd);

				timeEndOption.isDisabled = isDisabled;

				return timeEndOption;
			});
		});

		// TODO: unsubscribe
		this.endControl.valueChanges
		.filter(Boolean)
		// .subscribe(timeEnd => {
		// 	const hoursEnd = unformatHours(timeEnd);
		//
		// 	for (const timeStartOption of this.timeStartOptions) {
		// 		const hoursStart = unformatHours(timeStartOption.value);
		// 		timeStartOption.isDisabled = (hoursStart + MIN_DURATION > hoursEnd);
		// 	}
		// });
		.subscribe(timeEnd => {
			console.log('timeEnd', timeEnd);
			const hoursEnd = unformatHours(timeEnd);

			let hoursStartLimit;

			if (this.startLimit) {
				hoursStartLimit = unformatHours(this.startLimit);
			}

			// иммутабль
			this.timeStartOptions = this.timeStartOptions.map(timeStartOption => {
				const hoursStart = timeStartOption.hours;
				const isDisabled = (hoursStartLimit && hoursStart < hoursStartLimit) ||
					(hoursStart + MIN_DURATION > hoursEnd);

				timeStartOption.isDisabled = isDisabled;

				return timeStartOption;
			});
		});
/*
		this.startControl.valueChanges.pairwise()
		.subscribe(([previousTimeStart, timeStart]) => {
			const timeEnd = this.endControl.value;
			console.log(0, timeStart, previousTimeStart, timeEnd)

			if (!timeStart || !previousTimeStart || !timeEnd) {
				return;
			}

			const hoursStart = unformatHours(timeStart);
			const hoursEnd = unformatHours(timeEnd);
			console.log(1, timeStart, previousTimeStart, timeEnd, [hoursStart, MIN_DURATION, hoursEnd, hoursEnd + MIN_DURATION <= hoursEnd])

			if (!(hoursStart + MIN_DURATION <= hoursEnd)) {
				const previousHoursStart = unformatHours(previousTimeStart);
				console.log(2, timeStart, previousTimeStart, timeEnd)

				if (previousHoursStart + MIN_DURATION <= hoursEnd) {
					console.log(3, timeStart, previousTimeStart, timeEnd)

					this.startControl.setValue(previousTimeStart);
					this.startControl.markAsDirty();
				}
			}
		});

		this.endControl.valueChanges.pairwise()
		.subscribe(([previousTimeEnd, timeEnd]) => {
			const timeStart = this.startControl.value;

			if (!timeStart || !timeEnd || !previousTimeEnd) {
				return;
			}

			const hoursStart = unformatHours(timeStart);
			const hoursEnd = unformatHours(timeEnd);

			if (!(hoursStart + MIN_DURATION <= hoursEnd)) {
				const previousHoursEnd = unformatHours(previousTimeEnd);

				if (hoursStart + MIN_DURATION <= previousHoursEnd) {
					this.endControl.setValue(previousTimeEnd);
					this.endControl.markAsDirty();
				}
			}
		});
*/

	}

	ngAfterViewInit() {
		this.initTimeRange();
	}

	initTimeRange() {
		const { timeRangeSliderRef } = this;
		const timeRangeSlider = timeRangeSliderRef.nativeElement;

		function formatHours(val) {
			return Math.floor(val) + ':' + ((val - Math.floor(val)) * 6) + '0';
		}

		(<any>window).noUiSlider.create(timeRangeSlider, {
			start: [MIN_HOUR, MAX_HOUR], // начальное всегда минимальное и максимальное для формы подбора
			connect: true,
			behaviour: 'drag',
			step: 0.5,
			range: {
				'min': MIN_HOUR,
				'max': MAX_HOUR
			},
			format: {
				to: formatHours,
				from: val => {
					return unformatHours(val);
				}
			}
		});

		// console.log('timeRangeSlider.noUiSlider', timeRangeSlider.noUiSlider);
		timeRangeSlider.noUiSlider.on('change', ([start, end], _handle, _unformattedRange) => {
			// console.log('noUiSlider change', start, end, this.startControl.value, this.endControl.value);
			this.startControl.setValue(start);
			this.startControl.markAsDirty();
			this.endControl.setValue(end);
			this.endControl.markAsDirty();
		});

		timeRangeSlider.noUiSlider.on('slide', (_formattedRange, handle, [unformattedStart, unformattedEnd]) => {
			// console.log('noUiSlider slide', this.startControl.value, this.endControl.value);
			const minHour = (this.startLimit && unformatHours(this.startLimit)) || MIN_HOUR;
			const maxHour = (this.endLimit && unformatHours(this.endLimit)) || MAX_HOUR;

			if (unformattedStart < minHour) {
				timeRangeSlider.noUiSlider.set([minHour, unformattedEnd]);
			}

			if (unformattedEnd > maxHour) {
				timeRangeSlider.noUiSlider.set([unformattedStart, maxHour]);
			}

			if (unformattedEnd - unformattedStart < MIN_DURATION) {
				if (handle === 0 && unformattedEnd >= minHour + MIN_DURATION) {
					timeRangeSlider.noUiSlider.set([unformattedEnd - MIN_DURATION, unformattedEnd]);
				} else if (handle === 1 && unformattedStart <= maxHour - MIN_DURATION) {
					timeRangeSlider.noUiSlider.set([unformattedStart, unformattedStart + MIN_DURATION]);
				}
			}
		});


		// TODO: unsubscribe
		this.startControl.valueChanges.subscribe((start) => {
			// console.log('timeStart valueChanges', start, timeRangeSlider.noUiSlider.get())

			const [sliderStart] = timeRangeSlider.noUiSlider.get();

			if (sliderStart !== start) {
				timeRangeSlider.noUiSlider.set(
					[unformatHours(start), null],
					false // не создает событие set, но все равно создает update
				);
			}
		});

		this.endControl.valueChanges.subscribe((end) => {
			// console.log('timeEnd valueChanges', end, timeRangeSlider.noUiSlider.get());

			const [, sliderEnd] = timeRangeSlider.noUiSlider.get();

			if (sliderEnd !== end) {
				timeRangeSlider.noUiSlider.set(
					[null, unformatHours(end)],
					false // не создает событие set, но все равно создает update
				);
			}
		});
	}

	ngOnDestroy() {
		const { timeRangeSliderRef } = this;
		const timeRangeSlider = timeRangeSliderRef.nativeElement;

		timeRangeSlider.noUiSlider.destroy();
	}

	getFormId(id) {
		return this.formId + '-' + id;
	}

	isValidtimeStartOption(timeStart) {
		const timeEnd = this.endControl.value;

		if (!timeEnd)
			return true;

		const timeStartMoment = moment(timeStart, 'H:mm');
		const timeEndMoment = moment(timeEnd, 'H:mm');
		return timeEndMoment.diff(timeStartMoment, 'hours') >= MIN_DURATION;
	}

	isValidtimeEndOption(timeEnd) {
		const timeStart = this.startControl.value;

		if (!timeStart)
			return true;

		const timeStartMoment = moment(timeStart, 'H:mm');
		const timeEndMoment = moment(timeEnd, 'H:mm');

		return timeEndMoment.diff(timeStartMoment, 'hours') >= MIN_DURATION;
	}

}
