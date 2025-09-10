import { Injectable, Inject } from "@angular/core";
import { DOCUMENT, Title } from '@angular/platform-browser';

import { Subject } from 'rxjs/subject';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { Observable } from 'rxjs/Observable';
import 'rxjs/add/operator/distinctUntilChanged';


@Injectable()
export class Page {
	canonicalUrl$: Observable<string>;
	title$: Observable<string>;

	// AoT
	// protected _canonicalElement: HTMLLinkElement;
	protected _canonicalElement: any;
	protected _canonicalUrlSubject: Subject<string>;
	protected _titleSubject: Subject<string>;

	constructor(
		// AoT compatibility
		// @Inject(DOCUMENT) protected _document: Document,
		@Inject(DOCUMENT) protected _document: any,
		protected _title: Title
	) {
		// канонический адрес
		this._canonicalElement = Array.from(_document.head.getElementsByTagName('link'))
		.find((link: HTMLLinkElement) => link.rel === 'canonical');

		let canonicalUrl;


		this._canonicalUrlSubject = new BehaviorSubject(canonicalUrl);
		this.canonicalUrl$ = this._canonicalUrlSubject
		.asObservable()
		.distinctUntilChanged();

		// тайтл
		this._titleSubject = new BehaviorSubject(this.title);
		this.title$ = this._titleSubject
		.asObservable()
		.distinctUntilChanged();
	}

	get canonicalUrl(): string {
		if (this._canonicalElement) {
			return this._canonicalElement.href;
		} else {
			return undefined;
		}
	}

	set canonicalUrl(canonicalUrl: string) {
		if (this._canonicalElement) {
			this._canonicalUrlSubject.next(canonicalUrl);
			this._canonicalElement.href = canonicalUrl;
		}
	}

	get title(): string {
		return this._title.getTitle();
	}

	set title(title: string) {
		this._titleSubject.next(title);
		this._title.setTitle(title);
	}
}
