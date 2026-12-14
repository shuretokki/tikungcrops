import { findAll, keyword } from './css-values.mjs'

const SPACING_LADDER_PX = new Set([0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128])
const fluidUnits = new Set(['vw', 'vh', 'vi', 'vb', 'svh', 'lvh', 'dvh', 'svw', 'cqi', 'cqw'])
const mathOperators = new Set([' + ', ' - ', '*', '/'])
const mathArity = new Map([
  ['calc', { min: 1, max: 1 }],
  ['clamp', { min: 3, max: 3 }],
  ['min', { min: 2, max: Infinity }],
  ['max', { min: 2, max: Infinity }]
])

export const definitionPolicy = {
  maxTerms: 1,
  literalLength: isLadderLength,
  keywords: new Set()
}

export const usePolicy = {
  maxTerms: Infinity,
  literalLength: () => false,
  keywords: new Set(['auto', 'normal', 'inherit', 'initial', 'unset', 'revert', 'revert-layer'])
}

function isLadderLength(node) {
  if (node.type !== 'Dimension') return false
  const unit = keyword(node.unit)
  const value = Number(node.value)
  return (unit === 'px' && SPACING_LADDER_PX.has(value)) || (unit === 'rem' && SPACING_LADDER_PX.has(value * 16))
}

function isFluidLength(node) {
  return node.type === 'Dimension' && fluidUnits.has(keyword(node.unit))
}

function isVariable(node) {
  return node.type === 'Function' && keyword(node.name) === 'var'
}

function isComma(node) {
  return node.type === 'Operator' && node.value === ','
}

function spacingSequence(terms, policy) {
  return (
    terms.length > 0 &&
    terms.every(
      node =>
        (node.type === 'Number' && Number(node.value) === 0) ||
        (node.type === 'Identifier' && policy.keywords.has(keyword(node.name))) ||
        policy.literalLength(node) ||
        functionTerm(node, policy, spacingSequence)
    )
  )
}

function calculation(terms, policy) {
  return (
    terms.length % 2 === 1 &&
    terms.every((node, index) => {
      if (index % 2 === 1) return node.type === 'Operator' && mathOperators.has(node.value)
      if (node.type === 'Parentheses') return calculation(node.children.toArray(), policy)
      return (
        node.type === 'Number' ||
        node.type === 'Percentage' ||
        policy.literalLength(node) ||
        functionTerm(node, policy, calculation)
      )
    })
  )
}

function functionTerm(node, policy, fallbackGrammar) {
  if (node.type !== 'Function') return false
  const terms = node.children.toArray()
  if (isVariable(node)) {
    const [name, comma, fallback] = terms
    if (name?.type !== 'Identifier' || !keyword(name.name).startsWith('--')) return false
    return (
      terms.length === 1 ||
      (terms.length === 3 &&
        isComma(comma) &&
        fallback.type === 'Value' &&
        fallbackGrammar(fallback.children.toArray(), policy))
    )
  }

  const name = keyword(node.name)
  const arity = mathArity.get(name)
  if (!arity) return false

  const args = [[]]
  for (const term of terms) {
    if (isComma(term)) args.push([])
    else args.at(-1).push(term)
  }
  if (args.length < arity.min || args.length > arity.max) return false

  const fluidIndex = args.findIndex(([term]) => term && isFluidLength(term))
  if (fluidIndex === -1) return args.every(argument => calculation(argument, policy))
  if (name === 'calc' || (name === 'clamp' && fluidIndex !== 1)) return false

  return args.every(
    ([term, ...rest], index) =>
      term &&
      rest.length === 0 &&
      (index === fluidIndex ||
        policy.literalLength(term) ||
        (isVariable(term) && functionTerm(term, policy, calculation)))
  )
}

export function allowsSpacing(value, policy) {
  const terms = value.children.toArray()
  return terms.length <= policy.maxTerms && findAll(value, isFluidLength).length <= 1 && spacingSequence(terms, policy)
}
