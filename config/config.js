const path = require('path');

require('core-js/fn/object/entries');

const { ENV } = require('../common/lib/env');

const ROOT_REL_PATH = '..';
const CONFIG_REL_PATH = '.';



Object.assign(module.exports, {
	ENV
});

// пути относительно корня клиентского проекта
Object.assign(module.exports, {
	ROOT_DIR: '.',
	CONFIG_DIR: 'config',
	NODE_MODULES_DIR: 'node_modules',
	// GULP_TASKS_DIR: 'gulp_tasks',
	FRONTEND_DIR: '.',
	FRONTEND_STYLES_DIR: 'styles',
	FRONTEND_APP_DIR: 'src/app',
	// FRONTEND_FONTS_DIR: 'frontend/fonts',
	FRONTEND_PUBLIC_ASSETS_DIR: '../frontend-server-staging/public/assets'
});

for (const [dirConstName, dirConst] of Object.entries(module.exports)) {
	if (dirConstName.endsWith('_DIR')) {
		const pathConstName = dirConstName.replace(/_DIR$/, '_PATH');
		const pathConst = path.join(__dirname, ROOT_REL_PATH, dirConst);

		module.exports[pathConstName] = pathConst;
	}
}