/* eslint-disable import/prefer-default-export */

export function getImportArg(callPath) {
  return callPath.node.type === 'ImportExpression'
    ? callPath.get('source')
    : callPath.get('arguments.0')
}
