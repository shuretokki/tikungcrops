import stylelint from 'stylelint'
import {
  exceptions,
  find,
  generate,
  hasLiteral,
  isDensityBlock,
  isDensityFile,
  isTokenDefinitionBlock,
  keyword,
  lexer,
  parseValue
} from './css-values.mjs'

const ruleName = 'design/token-boundary'
const colorFunctions = new Set([
  'rgb',
  'rgba',
  'hsl',
  'hsla',
  'hwb',
  'lab',
  'lch',
  'oklab',
  'oklch',
  'color',
  'device-cmyk'
])
const symbolicColors = new Set(['currentcolor', 'transparent', 'inherit', 'none'])
const themeToken = /^--(?:ui-)?(?:color|radius|rounded|(?:inset-|drop-)?shadow)(?:-|$)/
const frameToken = /^--(?:breakpoint|frame)(?:-[\w-]+)?$/
const radiusOrShadow = /^(?:border(?:-[\w-]+)?-radius|box-shadow|text-shadow)$/
const valueAtRules = /^(?:apply|container|custom-media|media|supports)$/
const { breakpoints } = exceptions

if (
  !Array.isArray(breakpoints) ||
  breakpoints.some(
    entry =>
      !entry ||
      typeof entry.value !== 'string' ||
      !/^\d+(?:\.\d+)?rem$/.test(entry.value) ||
      typeof entry.reason !== 'string' ||
      !entry.reason.trim()
  )
) {
  throw new TypeError('Enter a rem breakpoint and reason for each breakpoint exception.')
}

function isColorLiteral(node) {
  if (node.type === 'Function') return colorFunctions.has(keyword(node.name))
  if (node.type !== 'Identifier') return false
  const name = keyword(node.name)
  return !name.startsWith('--') && !symbolicColors.has(name) && Boolean(lexer.matchType('color', name).matched)
}

function isFontSizeLiteral(node) {
  return (
    node.type === 'Percentage' ||
    (node.type === 'Dimension' && Boolean(lexer.matchType('length', generate(node)).matched))
  )
}

function isRadiusOrShadowLiteral(node) {
  return node.type === 'Dimension' || node.type === 'Percentage' || node.type === 'Number'
}

function isLiteralDropShadow(node) {
  return (
    node.type === 'Function' && keyword(node.name) === 'drop-shadow' && Boolean(find(node, isRadiusOrShadowLiteral))
  )
}

export default stylelint.createPlugin(ruleName, enabled => (root, result) => {
  if (!stylelint.utils.validateOptions(result, ruleName, { actual: enabled, possible: [true] })) return

  const file = root.source.input.file
  const report = (node, message) => stylelint.utils.report({ ruleName, result, node, message })
  const rootBlocks = root.nodes.filter(node => node.type === 'rule' && /^:root$/i.test(node.selector.trim()))
  for (const node of rootBlocks.slice(1)) {
    report(node, 'Merge standalone :root declarations into one block.')
  }

  root.walkDecls(node => {
    const prop = keyword(node.prop)
    const custom = prop.startsWith('--')
    const value = parseValue(node.value)
    if (!value && custom) report(node, `Could not parse token value for ${node.prop}.`)
    if (frameToken.test(prop) && !isDensityBlock(node.parent, file)) {
      report(node, `Define ${node.prop} in a density.css token block.`)
    }
    if (custom && isTokenDefinitionBlock(node.parent, file)) return

    const hasColor = hasLiteral(node.value, { hex: true }) || (value && find(value, isColorLiteral))
    const hasShape =
      value &&
      ((radiusOrShadow.test(prop) && find(value, isRadiusOrShadowLiteral)) ||
        (prop === 'filter' && find(value, isLiteralDropShadow)))
    if (themeToken.test(prop) || hasColor || hasShape) {
      report(node, `Use a colour, radius, or shadow token for ${node.prop}.`)
    }

    if (
      hasLiteral(node.value, { lengths: true }) ||
      (prop === 'font-size' && value && find(value, isFontSizeLiteral))
    ) {
      report(node, `Use a length token for ${node.prop}.`)
    }
  })

  root.walkAtRules(valueAtRules, node => {
    const namedBreakpoint =
      node.name === 'custom-media' && isDensityFile(file) && frameToken.test(node.params.split(/\s+/, 1)[0])
    const width = node.name === 'media' && /^\(\s*width\s*>=\s*(\d+(?:\.\d+)?rem)\s*\)$/i.exec(node.params)?.[1]
    const approvedBreakpoint = width && breakpoints.some(entry => entry.value === width)
    if (hasLiteral(node.params, { lengths: !namedBreakpoint && !approvedBreakpoint, hex: true })) {
      report(node, `Use a named token in @${node.name}.`)
    }
  })
})
