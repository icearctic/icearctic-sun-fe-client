import * as jQuery from 'jquery';

(<any>jQuery.fn).pickadate.defaults = Object.assign((<any>jQuery.fn).pickadate.defaults, {
	// The title label to use for the month nav buttons
	labelMonthNext: 'Следующий месяц',
	labelMonthPrev: 'Предыдущий месяц',

	// The title label to use for the dropdown selectors
	labelMonthSelect: 'Выбор месяца',
	labelYearSelect: 'Вабор года',

	// Months and weekdays
	monthsFull: [ 'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь' ],
	monthsShort: [ 'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек' ],
	weekdaysFull: [ 'Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота' ],
	weekdaysShort: [ 'Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб' ],

	// Materialize modified
	weekdaysLetter: [ 'В', 'П', 'В', 'С', 'Ч', 'П', 'С' ],

	// Today and clear
	today: 'Сегодня',
	clear: 'Сброс',
	close: 'Ок',

	// Picker close behavior (Prevent a change in behaviour for backwards compatibility)
	closeOnSelect: false,

	// The format to show on the `input` element
	// format: 'd mmmm, yyyy',
	format: 'yyyy-mm-dd',

	firstDay: true,
	// formatSubmit: 'yyyy-mm-dd' // не учитывается в контролах

    selectMonths: true,
    selectYears: 3,
});

// перезаписывается при ready
Object.defineProperty((<any>jQuery.fn), 'pickadate', {
	value: (<any>jQuery.fn).pickadate,
	enumerable: true,
	configurable: true,
	writable: false
});
