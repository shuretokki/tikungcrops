import stylelint from 'stylelint'
import { exceptions, isDensityBlock, parseValue } from './css-values.mjs'
import { allowsSpacing, definitionPolicy, usePolicy } from './spacing-values.mjs'

const spacingName =
  /^--(?!(?:.*-)?shadow(?:-|$))(?:(?:px|py|ps|pe|pt|pr|pb|pl)-|(?:.*-)?(?:space|spacing|gutter|inset|gap|pad|padding|margin)(?:-|$))/i
const spacingProperty =
  /^(?:(?:scroll-)?(?:margin|padding)(?:-(?:top|right|bottom|left|(?:block|inline)(?:-(?:start|end))?))?|inset(?:-(?:block|inline)(?:-(?:start|end))?)?|top|right|bottom|left|(?:grid-)?(?:(?:row|column)-)?gap)$/i
const { spacing: ledger } = exceptions

if (
  !Array.isArray(ledger) ||
  ledger.some(
    entry =>
      !entry ||
      typeof entry.name !== 'string' ||
      !spacingName.test(entry.name) ||
      typeof entry.value !== 'string' ||
      !entry.value.trim() ||
      typeof entry.reason !== 'string' ||
      !entry.reason.trim()
  )
) {
  throw new TypeError('Enter a spacing token name, exact value, and reason for each entry in exceptions.json.')
}

const scaleRule = 'design/spacing-scale'
const useRule = 'design/spacing-tokens-only'

export default [
  stylelint.createPlugin(scaleRule, enabled => (root, result) => {
    if (!stylelint.utils.validateOptions(result, scaleRule, { actual: enabled, possible: [true] })) return

    root.walkDecls(spacingName, node => {
      const value = node.value.trim()
      const parsed = parseValue(value)
      const inDensity = isDensityBlock(node.parent, root.source.input.file)
      if (!inDensity && /^var\(--space-[\w-]+\)$/.test(value)) return
      if (
        inDensity &&
        parsed &&
        (allowsSpacing(parsed, definitionPolicy) ||
          ledger.some(entry => entry.name === node.prop && entry.value === value))
      )
        return

      stylelint.utils.report({
        ruleName: scaleRule,
        result,
        node,
        message: inDensity
          ? `Use an approved spacing step, token expression, or ledger entry for ${node.prop}.`
          : `Define ${node.prop} in a density.css token block.`
      })
    })
  }),
  stylelint.createPlugin(useRule, enabled => (root, result) => {
    if (!stylelint.utils.validateOptions(result, useRule, { actual: enabled, possible: [true] })) return

    root.walkDecls(spacingProperty, node => {
      const parsed = parseValue(node.value)
      if (parsed && allowsSpacing(parsed, usePolicy)) return

      stylelint.utils.report({
        ruleName: useRule,
        result,
        node,
        message: `Use a spacing token, unitless zero, or a CSS spacing keyword for ${node.prop}.`
      })
    })
  })
]
