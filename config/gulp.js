'use strict';

const path = require('path');

const gulp = require('gulp');
// const gulpClean = require('gulp-clean');
const gulpDebug = require('gulp-debug');
const gulpPostcss = require('gulp-postcss');
const gulpSourcemaps = require('gulp-sourcemaps');
const gulpTaskListing = require('gulp-task-listing');
const gulpSass = require('gulp-sass');
const gulpWebpack = require('webpack-stream');

const webpack = require('webpack');

// const GULP_PLUGINS_PATTERN = ['gulp-*', 'gulp.*'/*, '!...'*/];
//
// const gulpPlugins = Object.assign(require('gulp-load-plugins')({ pattern: GULP_PLUGINS_PATTERN }), {
// 	webpack: require('webpack-stream')
// });

const {
	ENV,
	// ROOT_PATH,
	NODE_MODULES_PATH,
	FRONTEND_STYLES_DIR,
	// FRONTEND_FONTS_PATH,
	FRONTEND_PUBLIC_ASSETS_PATH
} = require('./config');

console.log(`${ENV} environment`);



gulp.task('js', function () {
	const webpackConfig = require('./webpack');
	
	// return gulp.src('FILES').pipe(gulpWebpack(config, require('webpack')))

	return gulpWebpack(webpackConfig, webpack)
		.pipe(gulpDebug({ title: 'js' }))
		.pipe(gulp.dest(FRONTEND_PUBLIC_ASSETS_PATH))
//		.on('finish', () => browserSync.reload('*.js'))
//		.on('stop', () => browserSync.exit());
});
/*
gulp.task('js:watch', function () {
	const webpackConfig = require('./webpack');
	
	// return gulp.src('FILES').pipe(gulpWebpack(config, require('webpack')))
	
	return gulpWebpack(webpackConfig, webpack)
		.pipe(gulpDebug({ title: 'js:watch' }))
		.pipe(gulp.dest(FRONTEND_PUBLIC_ASSETS_PATH))
//		.on('finish', () => browserSync.reload('*.js'))
//		.on('stop', () => browserSync.exit());
});
*/


gulp.task('styles', () => {
	const postcssProcessors = require('./postcss');

	return gulp.src(FRONTEND_STYLES_DIR + '/*.scss')
	.pipe(gulpDebug({ title: 'styles' }))
	.pipe(
		gulpSass({
			includePaths: [NODE_MODULES_PATH],
			// sourceComments: true,
			style: 'expanded',
			indentType: 'tab',
			indentWidth: 1
		})
		.on('error', gulpSass.logError)
	)
	.pipe(gulpPostcss(postcssProcessors))
	.pipe(gulpSourcemaps.write('.'))
	.pipe(gulp.dest(FRONTEND_PUBLIC_ASSETS_PATH));
});



gulp.task('help', gulpTaskListing);

gulp.task('default', gulp.parallel('styles', 'js'));

// gulp.task('js')();