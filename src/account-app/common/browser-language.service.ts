import { Injectable, Inject } from "@angular/core";

import { WINDOW } from '../shared/global';

@Injectable()
export class BrowserLanguageService {
	DEFAULT = 'en';

	PREFERRED = ['ru', 'en'];

	NAVIGATOR_KEYS = [
		'languages',
		'language',
		'browserLanguage',
		'userLanguage',
		'systemLanguage'
	];

	_language: string;

	constructor(@Inject(WINDOW) window) {
		const languages = this.NAVIGATOR_KEYS
		.map((key) => window.navigator[key])
		.reduce((languages, language = []) => languages.concat(language), [])
		.map((language) => language.split('-')[0].toLowerCase())
		.filter((language, i, languages) => languages.indexOf(language) === i);

		// TODO: опция для сортировки по приоритету пользователя
		// const preferredLanguages = languages
		// .filter((language) => this.PREFERRED.includes(language));

		// сортировка по приоритету сайта
		const preferredLanguages = this.PREFERRED
		.filter((language) => languages.includes(language));

		const [language = this.DEFAULT] = preferredLanguages;

		this._language = language;
	}

	get language() {
		return this._language;
	}

	getPreferred(language: string): string {
		if (this.PREFERRED.indexOf(language) < 0) {
			language = this.language;
		}

		return language;
	}
}
