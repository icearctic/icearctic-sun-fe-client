import {
	Attribute, Directive, ElementRef, HostBinding, HostListener, Input, OnChanges, OnDestroy,
	Renderer2
} from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { LocationStrategy } from '@angular/common';
import { Subscription } from 'rxjs/Subscription';



@Directive({ selector: ':not(a)[routerUrlLink]' })
export class RouterUrlLink {
	@Input() skipLocationChange: boolean;
	@Input() replaceUrl: boolean;
	private url: string;

	constructor(
		private router: Router, private route: ActivatedRoute,
		@Attribute('tabindex') tabIndex: string, renderer: Renderer2, el: ElementRef) {
		if (tabIndex == null) {
			renderer.setAttribute(el.nativeElement, 'tabindex', '0');
		}
	}

	@Input()
	set routerUrlLink(url: string) {
		if (url != null) {
			this.url = url;
		} else {
			this.url = '#';
		}
	}

	@HostListener('click')
	onClick(): boolean {
		const extras = {
			skipLocationChange: attrBoolValue(this.skipLocationChange),
			replaceUrl: attrBoolValue(this.replaceUrl),
		};
		this.router.navigateByUrl(this.url, extras);
		return true;
	}
}

@Directive({ selector: 'a[routerUrlLink]' })
export class RouterUrlLinkWithHref implements OnChanges, OnDestroy {
	@HostBinding('attr.target') @Input() target: string;
	@Input() skipLocationChange: boolean;
	@Input() replaceUrl: boolean;
	private subscription: Subscription;
	private preserve: boolean;
	private url: string;

	// the url displayed on the anchor element.
	@HostBinding() href: string;

	constructor(
		private router: Router, private route: ActivatedRoute,
		private locationStrategy: LocationStrategy) {
		this.subscription = router.events.subscribe(s => {
			if (s instanceof NavigationEnd) {
				this.updateTargetUrlAndHref();
			}
		});
	}

	@Input()
	set routerUrlLink(url: string) {
		if (url != null) {
			this.url = url;
		} else {
			this.url = '#';
		}
	}

	ngOnChanges(changes: {}): any { this.updateTargetUrlAndHref(); }
	ngOnDestroy(): any { this.subscription.unsubscribe(); }

	@HostListener('click', ['$event.button', '$event.ctrlKey', '$event.metaKey', '$event.shiftKey'])
	onClick(button: number, ctrlKey: boolean, metaKey: boolean, shiftKey: boolean): boolean {
		if (button !== 0 || ctrlKey || metaKey || shiftKey) {
			return true;
		}

		if (typeof this.target === 'string' && this.target != '_self') {
			return true;
		}

		const extras = {
			skipLocationChange: attrBoolValue(this.skipLocationChange),
			replaceUrl: attrBoolValue(this.replaceUrl),
		};
		this.router.navigateByUrl(this.url, extras);
		return false;
	}

	private updateTargetUrlAndHref(): void {
		this.href = this.locationStrategy.prepareExternalUrl(this.url);
	}
}

function attrBoolValue(s: any): boolean {
	return s === '' || !!s;
}
