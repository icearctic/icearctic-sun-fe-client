/*
import '@angular/platform-browser';
import '@angular/platform-browser-dynamic';
import '@angular/core';
import '@angular/common';
import '@angular/forms';
import '@angular/common/http';
// import '@angular/router';

// import '@angularclass/hmr';
*/
import 'rxjs/add/observable/from';
import 'rxjs/add/observable/of';
import 'rxjs/add/observable/throw';

import 'rxjs/add/operator/do';
import 'rxjs/add/operator/catch';
import 'rxjs/add/operator/finally';
import 'rxjs/add/operator/filter';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/mergeMap';
// import 'rxjs/add/operator/pluck';
import 'rxjs/add/operator/share';
import 'rxjs/add/operator/toPromise';

import 'jquery';
// window.$ = jQuery;
// window.jQuery = jQuery;
import 'jquery-ui/ui/widgets/draggable';
import 'jquery-ui/ui/widgets/resizable';

// import 'materialize-css'; // экспортирует Velocity (?!)

declare var ENV: string;

if (typeof ENV !== 'undefined' && (ENV === 'prod' || ENV === 'production')) {} else {}
