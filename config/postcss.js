'use strict';

const { ENV } = require('./config');

const postcssPlugins = {
	flexbugsFixes: require('postcss-flexbugs-fixes'),
	autoprefixer: require('autoprefixer'),
	cssnano: require('cssnano')
};

const cssnanoOptions = {
	// allow dupe plugins
	filterPlugins: false,
	core: false,
	// disables custom identifier reduction,
	// z-index rebasing,
	// unused at-rule removal
	// conversion between absolute length values
	// safe: false,
	safe: true,
	autoprefixer: false,
	discardComments: { removeAll: true }
};

if (ENV === 'prod') {
	Object.assign(cssnanoOptions, {
		// Trims whitespace
		core: true
	})
}

let postcssProcessors = [
	postcssPlugins.flexbugsFixes,

	// Keep the expected prefixes order by cleaning the prefixes
	postcssPlugins.autoprefixer({
		add: false,
		browsers: []
	}),

	// and adding the necessary prefixes again
	postcssPlugins.autoprefixer({ browsers: [
		'> 0.5%', // default '> 1%'
		'last 3 versions', // default 'last 2 versions'
		'Firefox ESR' // default
	] }),

	postcssPlugins.cssnano(cssnanoOptions)
];

if (ENV === 'dev-local') {
	postcssProcessors = [];
}

module.exports = postcssProcessors;