/*

 * If you're prototying and you will fix the types later you can also declare it as type any

declare var assert: any;
declare var _: any;
declare var $: any;

 * If you're importing a module that uses Node.js modules which are CommonJS you need to import as
 * in the files such as main.browser.ts or any file within app/
 * You can include your type definitions in this file until you create one for the @types
*/

// support NodeJS modules without type definitions
declare module "*";

// Extra variables that live on Global that will be replaced by webpack DefinePlugin
declare var ENV: string;
declare var HMR: boolean;

interface GlobalEnvironment {
  ENV;
}

interface Global extends GlobalEnvironment  {}

