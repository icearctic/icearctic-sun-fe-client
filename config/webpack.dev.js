'use strict';

const path = require('path');

const webpack = require('webpack');
const webpackMerge = require('webpack-merge');

const { DefinePlugin, LoaderOptionsPlugin } = webpack;

const {
	ENV,
	ROOT_PATH,
	FRONTEND_PUBLIC_ASSETS_PATH
} = require('./config');

const commonConfig = require('./webpack.common'); // the settings that are common to prod and dev



module.exports = webpackMerge.smart(commonConfig, {
	// Developer tool to enhance debugging
	// devtool: 'cheap-module-source-map',
	devtool: 'source-map',

	output: {
		path: FRONTEND_PUBLIC_ASSETS_PATH,
		filename: '[name].bundle.js',
		sourceMapFilename: '[name].map',
		chunkFilename: '[id].chunk.js',

		library: '_[name]',
		libraryTarget: 'var'
	},

	module: { 
		loaders: [
			// pre-loaders:
			// {
			// 	enforce: 'pre',
			// 	loader: 'tslint-loader',
			// 	options: {
			// 		configFile: true,
			// 		emitErrors: false,
			// 		failOnHint: false,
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
		new DefinePlugin({
			ENV: JSON.stringify(ENV),
			// HMR: true,
			'process.env': {
				ENV: JSON.stringify(ENV),
				NODE_ENV: JSON.stringify(ENV),
				// HMR: true
			}
		}),
		new LoaderOptionsPlugin({ debug: true })
	],

	// devServer: {
	// 	port: METADATA.port,
	// 	host: METADATA.host,
	// 	historyApiFallback: true,
	// 	watchOptions: {
	// 		aggregateTimeout: 300,
	// 		poll: 1000
	// 	},
	// 	outputPath: helpers.root('dist')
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
