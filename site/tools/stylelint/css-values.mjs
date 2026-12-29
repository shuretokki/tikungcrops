import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { relative } from 'node:path'
import { fileURLToPath } from 'node:url'

export const requireFromStylelint = createRequire(import.meta.resolve('stylelint/package.json'))
const { find, findAll, generate, ident, lexer, parse, tokenize, tokenTypes } = requireFromStylelint('css-tree')

export { find, findAll, generate, lexer }

const cssDirectory = fileURLToPath(new URL('../../app/assets/css/', import.meta.url))
const tokenFiles = new Set(['theme.css', 'density.css', 'viz.css', 'main.css'])
export const exceptions = JSON.parse(readFileSync(new URL('./exceptions.json', import.meta.url), 'utf8'))

export function keyword(value) {
  return ident.decode(value).toLowerCase()
}

export function parseValue(value) {
  try {
    return parse(value, {
      context: 'value',
      parseCustomProperty: true,
      onParseError(error) {
        throw error
      }
    })
  } catch (error) {
    if (error.name !== 'SyntaxError') throw error
    return null
  }
}

export function hasLiteral(value, { lengths = false, hex = false }) {
  let found = false
  tokenize(value, (type, start, end) => {
    if (lengths && type === tokenTypes.Dimension) {
      found ||= /^[+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?(?:px|rem)$/.test(keyword(value.slice(start, end)))
    }
    if (hex && type === tokenTypes.Hash) {
      found ||= /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.test(keyword(value.slice(start, end)))
    }
  })
  return found
}

export function isTokenBlock(node, selector) {
  if (node?.type !== 'rule' || !selector.test(node.selector.trim())) return false
  let parent = node.parent
  while (parent?.type === 'atrule') parent = parent.parent
  return parent?.type === 'root'
}

function isTopLevelTheme(node) {
  return node?.type === 'atrule' && node.name.toLowerCase() === 'theme' && node.parent?.type === 'root'
}

export function isTokenDefinitionBlock(node, file) {
  return (
    file &&
    tokenFiles.has(relative(cssDirectory, file)) &&
    (isTokenBlock(node, /^(?::root|\.dark)$/i) || isTopLevelTheme(node) || isDensityBlock(node, file))
  )
}

export function isDensityFile(file) {
  return file && relative(cssDirectory, file) === 'density.css'
}

export function isDensityBlock(node, file) {
  if (!isDensityFile(file)) return false
  return isTokenBlock(node, /^:root(?:\[[^\]]+\]|:not\(\[[^\]]+\]\))*$/i) || isTopLevelTheme(node)
}
