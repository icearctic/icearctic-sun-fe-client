import { Component, EventEmitter, AfterViewInit, Inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { MaterializeAction } from 'angular2-materialize';

import { Auth } from '../shared/auth/auth.service';
import { WINDOW } from '../shared/global';



@Component({
	// moduleId: module.id,
	selector: 'sr-login',
	template: `
<div id="login-modal" materialize="modal" [materializeParams]="[{ dismissible: false }]" [materializeActions]="modalActions" class="modal">
	<form materialize [formGroup]="loginForm" (ngSubmit)="onSubmit()" novalidate>

		<div class="modal-content">
			<h5>Авторизация</h5>

			<div class="row">
				<div class="input-field col s12">
					<input [formControl]="loginForm.controls['local.email']" id="login">
					<label [class.active]="loginForm.controls['local.email'].dirty" for="login">Логин</label>
				</div>

				<div class="input-field col s12">
					<input [formControl]="loginForm.controls['local.password']" type="password" id="password">
					<label [class.active]="loginForm.controls['local.password'].dirty" for="password">Пароль</label>
				</div>
			</div>
		</div>
		
		<div class="modal-footer">
			<button type="submit" [disabled]="loginForm.pristine || !loginForm.controls['local.email'].value || !loginForm.controls['local.password'].value" class="btn waves-effect waves-light">
				<!--<i class="material-icons right">save</i>-->
				Войти
			</button>

			<button type="button" (click)="cancelLogin()" class="btn waves-effect waves-teal btn-flat">
				<!--<i class="material-icons right">cancel</i>-->
				Отмена
			</button>
		</div>
	</form>
	
</div>
	`,
	styles: [`
#login-modal {
	max-width: 300px;
}
	`]
})
export class LoginComponent implements AfterViewInit {
	backRouteUrl?: string;
	loginForm: FormGroup;
	modalActions = new EventEmitter<string|MaterializeAction>();

	constructor(
		private _activatedRoute: ActivatedRoute,
		private _auth: Auth,
		private _formBuilder: FormBuilder,
		@Inject(WINDOW) private _window
	) {
		this.loginForm = _formBuilder.group({
			'local.email': '',
			'local.password': ''
		});

		this.backRouteUrl = this._activatedRoute.snapshot.queryParams['backRoute'];
	}

	ngAfterViewInit() {
		this.modalActions.emit({ action: 'modal', params: ['open'] });
	}

	cancelLogin() {
		this._window.location.href = '/';
	}

	async onSubmit() {
		const { _auth: auth, backRouteUrl } = this;
		const credentials = this.loginForm.value;

		console.log('submit', credentials, backRouteUrl);

		try {
			const isAuthenticated = await auth.logIn(credentials, backRouteUrl);

			if (!isAuthenticated) {
				(<any>window).Materialize.toast('Неверный логин/пароль ', 4000, 'materialize-red darken-1');
			} else {
				this.modalActions.emit({ action: 'modal', params: ['close'] });
			}
		} catch (err) {
			(<any>window).Materialize.toast('Ошибка авторизации', 4000, 'materialize-red darken-1');
			console.warn(err);
		}
	}

	ngOnDestroy() {
		this.modalActions.emit({ action: 'modal', params: ['close'] });
	}
}
