import postcssHtml from 'postcss-html'
import { requireFromStylelint } from './tools/stylelint/css-values.mjs'
import { MAX_FILE_LINES_DEFAULT } from './tools/stylelint/max-file-lines.mjs'

const { parse } = requireFromStylelint('postcss')

export default {
  extends: ['stylelint-config-standard'],
  plugins: ['./tools/stylelint/index.mjs'],
  ignoreFiles: ['**/.nuxt/**', '**/.output/**', '**/node_modules/**'],
  overrides: [
    {
      files: ['**/*.vue'],
      customSyntax: {
        parse(source, options) {
          const document = postcssHtml.parse(source, options)
          if (document.nodes.length) return document

          const root = parse('', { ...options, document: source })
          root.raws.after = String(source)
          return root
        },
        stringify: postcssHtml.stringify
      }
    }
  ],
  rules: {
    'import-notation': 'string',
    'at-rule-no-unknown': [true, {
      ignoreAtRules: ['theme', 'import', 'apply', 'source', 'custom-variant', 'utility', 'layer']
    }],
    'at-rule-prelude-no-invalid': [true, { ignoreAtRules: ['apply'] }],
    'design/spacing-scale': true,
    'design/spacing-tokens-only': true,
    'design/token-boundary': true,
    'design/max-file-lines': MAX_FILE_LINES_DEFAULT
  }
}
