import * as fullCalendar from "fullcalendar";
import 'fullcalendar/dist/locale/ru';
import * as moment from 'moment';



interface ExtendedOptions extends fullCalendar.Options {
	cabinetOptions: any;
	changeView(...args);
}

declare class IGrid {
	constructor(view: IView);
	view?: any;
	assignFgSegHorizontals?(...args);
	computeFgSegHorizontals?(...args);
	renderSlatRowHtml?();
	renderHeadDateCellHtml?(...args);
	fgSegHtml?(...args);
	prepareHits?();
	releaseHits?()
	queryHit?(...args);
	getEventTimeText?(...args);
}

declare class IView {
	constructor(calendar: ExtendedOptions, viewSpec);
	calendar: ExtendedOptions;
	name: string;
	timeGridClass: any;
	headContainerEl?: any;
	renderHead();
	unrenderDates();
}

declare class ExtendedFC {
	TimeGrid: typeof IGrid;
	DayGrid: typeof IGrid;
	CabinetView: typeof IView;
	AgendaView: typeof IView;
	views: any; // { [s: string]: any };
}

const extendedFullCalendar = <typeof fullCalendar & ExtendedFC><any>fullCalendar;
export default extendedFullCalendar;

const { /*DayGrid, */ TimeGrid, views, AgendaView, /*, htmlEscape*/  } = extendedFullCalendar;



function inherit(dest, src, { flat = undefined, overwrite = false, descriptors = false } = {}) {
	// non-flat copy has zero depth, prototypically inherits the rest
	let depth = 0;

	if (flat && typeof flat === 'object') {
		depth = flat.depth;

		if (depth === null) {
			depth = Infinity;
		}
	}

	// prop names from entire proto chain
	let propNames = [];

	let i = 0;
	let srcProto = src;

	do {
		let protoPropNames = Object.getOwnPropertyNames(srcProto);

		protoPropNames.forEach((propName) => {
			const isShadowed = (propNames.indexOf(propName) > 0);
			const isExisting = (propName in dest);

			if (!isShadowed && (overwrite || !isExisting)) {
				if (descriptors) {
					const srcDescriptor = Object.getOwnPropertyDescriptor(srcProto, propName);
					Object.defineProperty(dest, propName, srcDescriptor);
				} else {
					dest[propName] = srcProto[propName];
				}
			}
		});

		propNames = propNames.concat(protoPropNames);

		i++;
	} while (i <= depth && (srcProto = Object.getPrototypeOf(srcProto)));

	if (!flat) {
		Object.setPrototypeOf(dest, Object.getPrototypeOf(src));
	}

	return dest;
}

function denew(target) {
	const Wrapper = function (...args) {
		const instance = new target(...args);

		Object.assign(this, instance);
		// Object.setPrototypeOf(this, Object.getPrototypeOf(instance)); // дает undefined

		// inherit(this, instance, { overwrite: true, descriptors: true });
	};

	inherit(Wrapper, target, { overwrite: true, descriptors: true });
	// или
	// Wrapper.extend = target.extend;
	// Wrapper.prototype = target.prototype;

	return Wrapper;
}
/*

 class CabinetGridMixin implements IGrid {
 computeFgSegHorizontals(this: IGrid, segs) {
 // super.computeFgSegHorizontals(segs);
 this.constructor.prototype.computeFgSegHorizontals.call(this, segs);

 for (let i = 0; i < segs.length; i++) {
 const seg = segs[i];
 const cabinet = seg.event.cabinet;

 if (cabinet) {
 seg.backwardCoord = (cabinet - 1) / CABINETS_COUNT;
 seg.forwardCoord = cabinet / CABINETS_COUNT;
 } else {
 seg.backwardCoord = 0;
 seg.forwardCoord = 1;
 }
 }

 // console.log('segs', segs, segs.map(seg => ({ backward: seg.backwardCoord, forward: seg.forwardCoord })));
 }

 prepareHits() {
 // Cannot read property 'build' of null
 try {
 // super.prepareHits();
 this.constructor.prototype.prepareHits.call(this);
 } catch (err) {/!**!/}
 }


 releaseHits() {
 // Cannot read property 'clear' of null
 try {
 // super.releaseHits();
 this.constructor.prototype.releaseHits.call(this);
 } catch (err) {/!**!/}
 }

 queryHit(...args) {
 // Cannot read property 'isLeftInBounds' of null
 try {
 // return super.queryHit(...args);
 return this.constructor.prototype.queryHit.call(this, ...args);
 } catch (err) {/!**!/}
 }
 }
 */

class CabinetTimeGrid extends TimeGrid {
	protected _cabinetOptions = this.view.calendar.option('cabinetOptions');
	protected _cabinetsCount = this._cabinetOptions.cabinetsCount;
	protected _zoneMillisecondHours = this._cabinetOptions.zoneHours.map(hour => moment.duration(hour).valueOf());

	constructor(view) {
		super(view);
	}
	/*
	 generateFgSegHorizontalCss(seg) {
	 const css = super.generateFgSegHorizontalCss(seg);

	 const cabinet = seg.event.cabinet;

	 if (cabinet) {
	 css.backgroundColor = CABINET_COLORS[cabinet - 1];
	 }

	 // console.log(seg, css);
	 return css;
	 }

	 assignFgSegHorizontals(segs) {
	 super.assignFgSegHorizontals(segs);

	 for (let i = 0; i < segs.length; i++) {
	 const seg = segs[i];
	 const cabinet = seg.event.cabinet;

	 if (cabinet) {
	 // const color = CABINET_COLORS[cabinet - 1];

	 // seg.el.css({ backgroundColor: color });

	 seg.el.addClass('fc-event-cabinet-' + cabinet);
	 }
	 }
	 }
	 getSegCustomClasses(seg) {}
	 */

	fgSegHtml(seg, disableResizing) {
		const html = super.fgSegHtml(seg, disableResizing);

		const $element = $(html);
		const $eventHeader = $element.find('.fc-content');
		const { event } = seg;
		const { cabinet, title, paymentState, paymentDebt, claimed } = event;

		const time = this.getEventTimeText(event);
		const descriptionText = `${title}\n${time}`;

		if (this.view.name !== 'cabinetDay') {
			$eventHeader.text(cabinet);
		} else {
			let paymentStateIconHtml = '';
			if (paymentState === 'paid') {
				paymentStateIconHtml = '<i class="material-icons tiny right" title="Оплачено">attach_money</i>';
			} else if (paymentState === 'checkout') {
				paymentStateIconHtml = '<i class="material-icons tiny right" title="По кассе">receipt</i>';
			}

			const debtHtml = paymentDebt ? '<i class="material-icons tiny right" title="Долг">money_off</i>' : '';
			const claimedHtml = claimed ? '<i class="material-icons tiny right" title="Пришел">event_seat</i>' : '';

			const headerHtml = `
${cabinet}
<span class="hide-on-small-only">${paymentStateIconHtml}${debtHtml}${claimedHtml}</span>
		`;

			const $eventDescription = $('<div class="fc-description">')

			if (title) {
				$eventDescription
				.append($('<span>').text(title))
				.append('<br>')
			};

			$eventDescription.append($('<span>').text(time));

			$eventHeader.html(headerHtml);
			$eventHeader.after($eventDescription);

		}

		$element.attr('title', descriptionText);

		return $element[0].outerHTML;
	}

	// границы зон
	renderSlatRowHtml() {
		const zoneMillisecondHours = this._zoneMillisecondHours;
		const html = super.renderSlatRowHtml();
		const $rowsContainer = $('<div>').html(html);

		$rowsContainer.find('tr').each(function () {
			const $row = $(this);
			const labelTime = $row.data('time');

			if (labelTime) {
				const labelMillisecondTime = moment.duration(labelTime).valueOf();

				if (zoneMillisecondHours.includes(labelMillisecondTime)) {
					$row.addClass('fc-zone');
				}
			}
		});

		return $rowsContainer.html();
	}
	/*
	 renderHeadDateCellHtml(date, colspan, otherAttrs) {
	 let html = super.renderHeadDateCellHtml(date, colspan, otherAttrs);


	 return html;
	 }
	 */

	computeFgSegHorizontals(segs) {
		const cabinetsCount = this._cabinetsCount;

		super.computeFgSegHorizontals(segs);
		// this.constructor.prototype.computeFgSegHorizontals.call(this, segs);

		for (let i = 0; i < segs.length; i++) {
			const seg = segs[i];
			const cabinet = seg.event.cabinet;

			if (cabinet) {
				seg.backwardCoord = (cabinet - 1) / cabinetsCount;
				seg.forwardCoord = cabinet / cabinetsCount;
			} else {
				seg.backwardCoord = 0;
				seg.forwardCoord = 1;
			}
		}

		// console.log('segs', segs, segs.map(seg => ({ backward: seg.backwardCoord, forward: seg.forwardCoord })));
	}

	prepareHits() {
		// Cannot read property 'build' of null
		try {
			super.prepareHits();
			// this.constructor.prototype.prepareHits.call(this);
		} catch (err) {/**/}
	}


	releaseHits() {
		// Cannot read property 'clear' of null
		try {
			super.releaseHits();
			// this.constructor.prototype.releaseHits.call(this);
		} catch (err) {/**/}
	}

	queryHit(...args) {
		// Cannot read property 'isLeftInBounds' of null
		try {
			return super.queryHit(...args);
			// return this.constructor.prototype.queryHit.call(this, ...args);
		} catch (err) {/**/}
	}
}

// Object.assign(CabinetTimeGrid.prototype, CabinetGridMixin.prototype);

/*
 const CabinetView = AgendaView.extend({
 // timeGridClass: CabinetTimeGrid
 timeGridClass: denew(CabinetTimeGrid),
 });
 */


class CabinetView extends AgendaView {
	constructor(calendar, viewSpec) {
		super(calendar, viewSpec);
	}

	// timeGridClass: CabinetTimeGrid

	// свойства должны быть определены на прототипе
	get timeGridClass () {
		// denew не требуется для TypeScript
		// return denew(CabinetTimeGrid);
		return CabinetTimeGrid;
	}

	renderHead() {
		super.renderHead();

		const view = this;

		if (view.name !== 'cabinetDay') {
			this.headContainerEl.find('th').each(function () {
				const $date = $(this);
				const date = $date.data('date');

				const $dateButton = $('<button>').on('click', (_e) => {
					view.calendar.changeView('cabinetDay', date);
				});


				$date.wrapInner($dateButton);
			})
		}
	}

	unrenderDates() {
		// возможно, не требуется
		this.headContainerEl.find('button').off('click');
		super.unrenderDates();
	}
}

extendedFullCalendar.CabinetView = CabinetView;

extendedFullCalendar.views.cabinet = {
	'class': CabinetView,
	defaults: {
		allDaySlot: false,
		slotDuration: '00:30:00', // обязательно
		minTime: '00:00:00',
		maxTime: '24:00:00',
		slotEventOverlap: true
	}
};

extendedFullCalendar.views.cabinetDay = {
	type: 'cabinet',
	duration: { days: 1 }
};

extendedFullCalendar.views.cabinetWeek = {
	type: 'cabinet',
	duration: { weeks: 1 }
};

extendedFullCalendar.views.cabinetThreeDays = {
	type: 'cabinet',
	duration: { days: 3 },
	buttonText: '3 дня'
};
