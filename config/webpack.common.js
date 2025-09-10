'use strict';

const path = require('path');

const webpack = require('webpack');


const {
	ForkCheckerPlugin, // awesome-typescript-loader@^1
	CheckerPlugin, // awesome-typescript-loader@^3
	TsConfigPathsPlugin
} = require('awesome-typescript-loader');

const { NgcWebpackPlugin } = require('ngc-webpack');
const { ContextReplacementPlugin } = webpack;
const { CommonsChunkPlugin } = webpack.optimize;

const {
	// ENV,
	ROOT_PATH,
	NODE_MODULES_PATH
} = require('./config');

const postcssProcessors = require('./postcss');



const isAot = ('AOT' in process.env)
	? process.env.AOT
	: false;

module.exports = {
	// Cache generated modules and chunks to improve performance for multiple incremental builds. This is enabled by default in watch mode.
	// cache: false,

	entry: {
		'polyfills': './src/polyfills.browser.ts',
		// 'polyfills': path.join(ROOT_PATH, 'src/polyfills.browser.ts'),
		// 'vendor':    './src/vendor.browser.ts',
		'account': isAot
			? './src/account-main.browser.aot.ts'
			: './src/account-main.browser.jit.ts',
		'reservation': isAot
			? './src/reservation-main.browser.aot.ts'
			: './src/reservation-main.browser.jit.ts'
	},

	resolve: {
		extensions: [/*'', */ '.ts', '.js', '.json'],

		modules: [
			path.join(ROOT_PATH, 'src'),
			path.join(NODE_MODULES_PATH)
		]
	},

	module: {
		loaders: [
			// pre-loaders:
			// { enforce: 'pre', loader: ... },

			// post-loaders:
			// { enforce: 'post', loader: ... },

			// normal loaders:

			{
				test: /\.ts$/,
				loaders: [
					// Typescript loader support for .ts and Angular 2 async routes via .async.ts
					{
						loader: 'awesome-typescript-loader',
						options: {
							configFileName: isAot
								? 'tsconfig.webpack.json'
								: 'tsconfig.webpack.json'
						}
					},

					// Replace templateUrl and stylesUrl with require()
					'angular2-template-loader'

					// '@angularclass/hmr-loader'
				],
				exclude: [/\.(spec|e2e)\.ts$/]
			},
			{
				test: /\.json$/,
				loader: 'json-loader'
			},
			{
				test: /\.css$/,
				loaders: ['to-string-loader', 'css-loader']
			},
			{
				test: /\.scss$/,
				// loaders: ['style', 'css', 'sass'] // add style tags
				loaders: [
					'raw-loader', // 'to-string' для css-loader

					{
						loader: 'postcss-loader',
						options: { plugins: () => postcssProcessors }
					},

					// 'css-loader', // parse media queries, @import, url

					{
						loader: 'sass-loader',
						// query: { sourceMaps: true },
						options: {
							includePaths: [NODE_MODULES_PATH],
							style: 'expanded',
							indentType: 'tab',
							indentWidth: 1							
						}
					}
				]
			},
			{
				test: /\.html$/,
				loader: 'html-loader',
				exclude: []
			}
			// {
			// 	test: /\.(jpg|png|gif)$/,
			// 	loader: 'file-loader'
			// }
		]

	},

	plugins: [
		// Critical dependency: the request of a dependency is an expression (Angular 2)
		// new ContextReplacementPlugin(
		// 	/angular(\\|\/)core(\\|\/)(esm(\\|\/)src|src)(\\|\/)linker/,
		// 	__dirname
		// ),

		// Critical dependency: the request of a dependency is an expression (Angular 4)
		new ContextReplacementPlugin(
			/angular(\\|\/)core(\\|\/)@angular/,
			path.join(ROOT_PATH, 'src')
		),
//		new CommonsChunkPlugin({
//			name: ['polyfills', 'vendor'].reverse()
//		}),
		
		// new CopyWebpackPlugin([{
		// 	from: 'src/assets',
		// 	to: 'assets'
		// }]),

		// Do type checking in a separate process
		new (ForkCheckerPlugin || CheckerPlugin),
		// use new paths and baseUrl feature of TS 2.0
		new TsConfigPathsPlugin(),

		new NgcWebpackPlugin({
			disabled: !isAot,
			tsConfig: path.join(ROOT_PATH, 'tsconfig.webpack.json'),
			// resourceOverride: path.join(ROOT_PATH, 'aot-empty-resource.js'),
			cliOptions: {
				genDir: 'aot',
				skipMetadataEmit: false
			}
		})

	],

	externals: {
		jquery: 'jQuery'
	},

	node: {
		global: true,
		crypto: 'empty',
		process: true,
		module: false,
		clearImmediate: false,
		setImmediate: false
	}
};
