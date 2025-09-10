import './vendor.browser';

import { platformBrowser } from '@angular/platform-browser';

import { AppModuleNgFactory } from '../aot/src/reservation-app/app.module.ngfactory';
/*
const ga = (<any>window).ga;
const gaCookieDomain = (ENV === 'production') ? 'auto' : 'none';

try {
	ga('create', 'UA-84482028-1', gaCookieDomain);
} catch (err) {
	console.error(err);
}

function windowErrorHandler(e) {
	const ieE: any = window.event || {};
	const errMsg = e.message || ieE.errorMessage;
	const errSrc = (e.filename || ieE.errorUrl) + ': ' + (e.lineno || ieE.errorLine);

	ga('send', 'exception', {
		exDescription: errSrc + ': ' + errMsg,
		exFatal: true
	});
}

window.addEventListener('error', windowErrorHandler, false);
*/

const BOOTSTRAP_DELAY = 0;

new Promise((resolve) => setTimeout(resolve, BOOTSTRAP_DELAY))
.then(() => {
	if (document.querySelector('[sunrise-reservation-app]')) {
		platformBrowser().bootstrapModuleFactory(AppModuleNgFactory)
	}
})
.catch((err) => {
	console.error('bootstrap error', err);

	// non-SPA fallback
	// ga('send', 'pageview');
})
.then(() => {
	// window.removeEventListener('error', windowErrorHandler, false);
});