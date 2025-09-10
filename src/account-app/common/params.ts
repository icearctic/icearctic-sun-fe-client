import { HttpParams, HttpParameterCodec } from '@angular/common/http';

export class Params extends HttpParams {
	constructor(options: {
		fromObject?: { [s: string]: any },
		fromString?: string,
		encoder?: HttpParameterCodec,
	} = {}) {
		super(options);
		
		if (options.fromObject) {
			const map = new Map<string, string[]>();

			// TODO: массивы
			for (const paramName of Object.keys(options.fromObject)) {
				const param = options.fromObject[paramName];
				map.set(paramName, ['' + ((param != null) ? param : '')]);
			}

			this['map'] = map;
		}
	}
}