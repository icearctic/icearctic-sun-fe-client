import moment from '../common/moment';

const CABINETS_COUNT = 8;

const PRICES_PER_HOUR = {
	indie: {
		'00:00': 500,
		'10:00': 250,
		'12:00': 300,
		'15:00': 350,
		'22:00': 700
	},
	group: {
		'00:00': 500,
		'10:00': 300,
		'12:00': 350,
		'15:00': 400,
		'22:00': 700
	}
};

const PRICES_PER_DAY = {
	indie: 3000,
	group: 3500
};


const DAY_HOURS = {
	start: '10:00',
	end: '22:00'
};

const ALLOWED_TIME = {
	start: '10:00',
	end: '22:00'
};

/*
const {
	PRICES_PER_HOUR,
	PRICES_PER_DAY,
	DAY_HOURS
} = require('./config');
/*

 */
const kindDescriptions = {
	indie: 'Индивидуальный тариф',
	group: 'Групповой тариф'
};

// TODO: ReservationCalculator
export default function calculateReservationPrices(timeStart, timeEnd, kind, bonusHours = null) {
	const TIME_FORMAT = 'H:mm';
	const TIME_REGEXP = /^(\d{1,2}):(\d{2})$/;
	const MINUTES_ACCURACY = 30;

	const today = moment().startOf('day');

	// исключение проблемы 2000 года для времени
	function getMomentTime(time) {
		// TODO: попробовать
		// const momentTimeDuration = moment(time, TIME_FORMAT); ...

		const momentTime = moment(time, TIME_FORMAT);

		const momentDate = today.clone()
		.hours(momentTime.hours())
		.minutes(momentTime.minutes());

		// TODO: обработка времени больше 24 часов
		if (TIME_REGEXP.test(time) && parseInt(time.match(TIME_REGEXP)[1], 10) >= 24) {
			momentDate.add(1, 'days');
		}

		return momentDate;

		// let [hours, minutes] = time.split(':').map(str => parseInt(str, 10));
		//
		// if (hours >=0 && minutes >= 0) {
		// 	return today.clone()
		// 	.hours(hours)
		// 	.minutes(minutes);
		// }

		// let hours;
		// let minutes;
		//
		// if (typeof time === 'string' && TIME_REGEXP.test(time)) {
		// 	[, hours, minutes] = time.match(TIME_REGEXP);
		// } else {
		// 	const timeMoment = moment(time);
		// 	hours = timeMoment.hours();
		// 	minutes = timeMoment.hours();
		// }
		//
		// return today.clone()
		// .add(hours, 'hours')
		// .add(minutes, 'minutes');
	}

	const dayZone = {
		price: PRICES_PER_DAY[kind],
		range: moment.range(getMomentTime(DAY_HOURS.start), getMomentTime(DAY_HOURS.end))
	};

	// [{ fare: ..., range: '00:00-10:00' }, ...]
	const hourZones = [];

	// '00:00', ..., '24:00'
	const zoneHours = Object.keys(PRICES_PER_HOUR[kind])
	.sort((timeA, timeB) => getMomentTime(timeA) - getMomentTime(timeB));

	if (!zoneHours.includes('24:00')) {
		zoneHours.push('24:00');
	}

	// преобразование границ тарифных зон в диапазоны
	for (let i = 0; i < zoneHours.length - 1; i++) {
		const zoneHourStart = zoneHours[i];
		const zoneHourEnd = zoneHours[i + 1];

		hourZones.push({
			fare: PRICES_PER_HOUR[kind][zoneHourStart],
			range: moment.range(getMomentTime(zoneHourStart), getMomentTime(zoneHourEnd))
		});
	}

	// диапазон, округленный до получаса в большую сторону
	const reservationRange = moment.range(
		getMomentTime(timeStart).floor(MINUTES_ACCURACY, 'minutes'),
		getMomentTime(timeEnd).ceil(MINUTES_ACCURACY, 'minutes')
	);

	const reservationHours = moment.duration(reservationRange.diff('minutes'), 'minutes').asHours();
	let reservationPrice;
	let reservationDiscountedHours = null;
	let reservationDiscountedPrice = null;

	let reservationDescription = kindDescriptions[kind] + ': ';

	if (dayZone.range.isSame(reservationRange)) {
		reservationPrice = dayZone.price;
		reservationDescription = reservationPrice +  ' × день';
	} else {
		// диапазон бронирования, разделенный по зонам
		let reservationZones = hourZones
		.filter(({ range }) => range.overlaps(reservationRange))
		.map(({ fare, range }) => ({
			fare,
			range: range.intersect(reservationRange)
		}));

		// первый час по максимальному тарифу
		if (reservationZones.length >= 2 && reservationZones[0].range.valueOf() === moment.duration(30, 'minutes').valueOf()) {
			const maxFare = Math.max(reservationZones[0].fare, reservationZones[1].fare);
			reservationZones[0].fare = maxFare;
			reservationZones[0].range.end.add(30, 'minutes');
			reservationZones[1].range.start.add(30, 'minutes');

			reservationZones =  reservationZones.filter(({ range }) => range.valueOf());
		}

		// подсчет по максимальному тарифу
		// const reservationMaxFare = Math.max(...reservationZones.map(({ fare }) => fare));
		//
		// reservationPrice = reservationHours * reservationMaxFare;

		reservationPrice = reservationZones
		.map(({ fare, range }) =>({ fare, hours: range.duration('minutes') / 60 }))
		.reduce(
			(price, { fare, hours }) => price + fare * hours,
			0
		);

		reservationDescription += reservationZones
		.map(({ fare, range }) =>({ fare, hours: range.duration('minutes') / 60 }))
		.map(({ fare, hours }) => {
			const humanizedHours = Math.trunc(hours) + ((hours - Math.trunc(hours)) === 0.5 ? '1/2' : '')
			return fare + ' × ' + hours + ' ч'
		})
		.join(' + ');

		if (bonusHours) {
			const usedBonusHours = Math.min(bonusHours, reservationHours);
			reservationDiscountedHours = (reservationHours - usedBonusHours);
			// TODO: вычет часов из конца?
			reservationDiscountedPrice = reservationDiscountedHours * 0;
			reservationDescription += ' - ' + reservationDiscountedPrice + ' × ' + reservationDiscountedHours + ' ч'
		}
	}

	reservationDescription += ' = ' +reservationPrice;

	if (reservationPrice <= 0) {
			// debugger;
	}

	const result = {
		hours: reservationHours,
		price: reservationPrice,
		description: reservationDescription,
		discountedHours: reservationDiscountedHours,
		discountedPrice: reservationDiscountedPrice
	};

	return result;
}
