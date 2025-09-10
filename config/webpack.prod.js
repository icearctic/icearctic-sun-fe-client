'use strict';

const webpack = require('webpack');
const webpackMerge = require('webpack-merge');

const {
	DefinePlugin,
	// IgnorePlugin,
	// NormalModuleReplacementPlugin,
	// ProvidePlugin,
} = webpack;

const {
	DedupePlugin,
	UglifyJsPlugin
} = webpack.optimize;

// const WebpackMd5HashPlugin = require('webpack-md5-hash');

const commonConfig = require('./webpack.common');

const {
	ENV,
	ROOT_PATH,
	FRONTEND_PUBLIC_ASSETS_PATH
} = require('./config');



module.exports = webpackMerge.smart(commonConfig, {
	// debug: false,

	devtool: 'source-map',

	output: {
		path: FRONTEND_PUBLIC_ASSETS_PATH,
		filename: '[name].bundle.js',
		sourceMapFilename: '[name].map',
		chunkFilename: '[id].chunk.js'

		// filename: '[name].[chunkhash].bundle.js',
		// sourceMapFilename: '[name].[chunkhash].bundle.map',
		// chunkFilename: '[id].[chunkhash].chunk.js'
	},

	module: { 
		loaders: [
			// pre-loaders:
			// {
			// 	enforce: 'pre',
			// 	loader: 'tslint-loader',
			// 	options: {
			// 		emitErrors: true,
			// 		failOnHint: true,
			// 		resourcePath: 'src'
			// 	}
			// }

			// post-loaders:
			// { enforce: 'post', loader: ... },

			// normal loaders:
			// { loader: ... },
		]
	},

	plugins: [
		// Plugin to replace a standard webpack chunkhash with md5.
		// new WebpackMd5HashPlugin,

		// https://github.com/webpack/webpack/issues/2644
		// new DedupePlugin,

		new DefinePlugin({
			ENV: JSON.stringify(ENV),
			// HMR: false,
			'process.env': {
				ENV: JSON.stringify(ENV),
				NODE_ENV: JSON.stringify(ENV),
				// HMR: false
			}
		}),
		
		// debug
		// new UglifyJsPlugin({
		// 	beautify: true,
		// 	mangle: false,
		// 	dead_code: false,
		// 	unused: false,
		// 	deadCode: false,
		// 	compress: {
		// 	  screw_ie8: true,
		// 	  keep_fnames: true,
		// 	  drop_debugger: false,
		// 	  dead_code: false,
		// 	  unused: false
		// 	},
		// 	comments: true,
		// }),

		new UglifyJsPlugin({
			beautify: false,
			// mangle: { screw_ie8 : true },
			// mangle: false, // https://github.com/angular/angular/issues/10618
			compress: { screw_ie8: true },
			comments: false
		})

		// Replace resources that matches resourceRegExp with newResource
		// new NormalModuleReplacementPlugin(
		// 	/angular2-hmr/,
		// 	path.join(CONFIG_PATH, 'modules/angular2-hmr-prod.js')
		// ),

		// Don’t generate modules for requests matching the provided RegExp.
		// new IgnorePlugin(/angular2-hmr/),
	],


	// TODO: Need to workaround Angular 2's html syntax => #id [bind] (event) *ngFor
	// htmlLoader: {
	// 	minimize: true,
	// 	removeAttributeQuotes: false,
	// 	caseSensitive: true,
	// 	customAttrSurround: [
	// 		[/#/, /(?:)/],
	// 		[/\*/, /(?:)/],
	// 		[/\[?\(?/, /(?:)/]
	// 	],
	// 	customAttrAssign: [/\)?\]?=/]
	// },

	node: {
		global: true,
		crypto: 'empty',
		process: false,
		module: false,
		clearImmediate: false,
		setImmediate: false
	}
});
