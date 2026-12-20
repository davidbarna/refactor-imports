const babylon = require('babylon')
const options = {
  sourceType: 'module',
  allowImportExportEverywhere: true,
  allowReturnOutsideFunction: true,
  plugins: [
    'jsx',
    'flow',
    'asyncFunctions',
    'classConstructorCall',
    'doExpressions',
    'trailingFunctionCommas',
    'objectRestSpread',
    'decorators',
    'classProperties',
    'exportExtensions',
    'exponentiationOperator',
    'asyncGenerators',
    'functionBind',
    'functionSent',
    'dynamicImport'
  ]
}

/**
 * Parses the given source code with babylon using the default parser options
 * (module source type, JSX, Flow and the other enabled plugins).
 *
 * @param {string} code - The JavaScript source code to parse.
 * @returns {Object} The babylon AST for the code (a `File` node).
 * @throws {SyntaxError} If the code cannot be parsed with the default options.
 */
exports.parse = function parse(code) {
  return babylon.parse(code, options)
}
