import stylelint from 'stylelint'

export const MAX_FILE_LINES_DEFAULT = 400
const ruleName = 'design/max-file-lines'
const isPositiveInteger = value => Number.isSafeInteger(value) && value > 0

export default stylelint.createPlugin(ruleName, maxLines => (root, result) => {
  if (!stylelint.utils.validateOptions(result, ruleName, { actual: maxLines, possible: [isPositiveInteger] })) return

  if (result.root.type === 'document' && result.root.first !== root) return
  const source = root.source.input.document ?? root.source.input.css
  const lineCount = source ? source.split(/\r\n?|\n/).length - Number(/[\r\n]$/.test(source)) : 0
  if (lineCount <= maxLines) return

  const firstExcessLine = { line: maxLines + 1, column: 1 }
  stylelint.utils.report({
    ruleName,
    result,
    node: root,
    start: firstExcessLine,
    end: firstExcessLine,
    message: `Reduce file length to ${maxLines} lines or fewer (found ${lineCount}).`
  })
})
