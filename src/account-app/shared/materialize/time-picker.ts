import * as jQuery from 'jquery';

// опции по умолчанию не перезначаются
const pickatime = (<any>jQuery.fn).pickatime;

(<any>jQuery.fn).pickatime = function(options) {
	options = Object.assign({}, {
		donetext: 'Ок',
		canceltext: 'Отмена',
		cleartext: 'Сброс',
		twelvehour: false
	}, options);

	return pickatime.call(this, options);
}

// перезаписывается при ready
Object.defineProperty((<any>jQuery.fn), 'pickatime', {
	value: (<any>jQuery.fn).pickatime,
	enumerable: true,
	configurable: true,
	writable: false
});
