import { MAX_FILE_LINES_DEFAULT } from './tools/stylelint/max-file-lines.mjs'

export default {
  extends: ['stylelint-config-standard', 'stylelint-config-recommended-vue', 'stylelint-config-tailwindcss'],
  plugins: ['./tools/stylelint/index.mjs'],
  ignoreFiles: ['**/.nuxt/**', '**/.output/**', '**/node_modules/**'],
  rules: {
    'import-notation': 'string',
    'function-no-unknown': [
      true,
      {
        ignoreFunctions: ['theme', 'v-bind', '--alpha', '--spacing']
      }
    ],
    'at-rule-prelude-no-invalid': [true, { ignoreAtRules: ['apply'] }],
    'design/spacing-scale': true,
    'design/spacing-tokens-only': true,
    'design/token-boundary': true,
    'design/max-file-lines': MAX_FILE_LINES_DEFAULT
  }
}
