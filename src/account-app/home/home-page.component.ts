import { Component } from '@angular/core';

@Component({
	// moduleId: module.id,
	template: `
<p>Забронированные кабинеты</p>
<sr-reservations-schedule timeMark></sr-reservations-schedule>
	`,
	styles: [/*`

		.sticky {
			position: fixed;
			z-index: 100;
			right: 10px;
			top: 79px;
			padding: 5px;
		}

	`*/]
})
export class HomePageComponent {
	cabinet: number | null = null;

	constructor() {}
}
