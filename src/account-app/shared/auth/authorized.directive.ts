import { Directive, Input, OnDestroy, OnInit, TemplateRef, ViewContainerRef } from '@angular/core';
import { Auth } from './auth.service';
import { Subscription } from 'rxjs/Subscription';

@Directive({
	selector: '[authorizedRole]'
})
export class AuthorizedRoleDirective implements OnInit, OnDestroy {
	@Input() authorizedRole: string;
	private _roleSubscription: Subscription;

	constructor(
		private _viewContainerRef: ViewContainerRef,
		private _templateRef: TemplateRef<any>,
		private _auth: Auth
	) {}

	ngOnInit() {
		const { _viewContainerRef: viewContainerRef, _templateRef: templateRef, _auth: auth } = this;
		const role = this.authorizedRole;

		this._roleSubscription = auth.role$.subscribe(() => {
			viewContainerRef.clear();

			if (auth.isAuthorized(role)) {
				viewContainerRef.createEmbeddedView(templateRef);
			}
		});
	}

	ngOnDestroy() {
		this._roleSubscription.unsubscribe();
	}
}
