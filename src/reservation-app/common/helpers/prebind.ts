export const prebind = fn => function (...args) {
	return fn(this, ...args);
};