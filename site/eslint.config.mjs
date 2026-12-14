// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'
import eslintConfigPrettier from 'eslint-config-prettier/flat'
import betterTailwindcss from 'eslint-plugin-better-tailwindcss'
import { getDefaultAttributes } from 'eslint-plugin-better-tailwindcss/api/defaults'
import vuejsAccessibility from 'eslint-plugin-vuejs-accessibility'
import tseslint from 'typescript-eslint'

const tsFiles = ['app/**/*.ts', 'server/**/*.ts', 'tests/**/*.ts', 'e2e/**/*.ts', 'playwright.config.ts']
const vueFiles = ['app/**/*.vue']
const typedFiles = [...tsFiles, ...vueFiles]
const typedPresets = [...tseslint.configs.strictTypeChecked, ...tseslint.configs.stylisticTypeChecked]
  .filter((config) => config.rules)
  .map(({ name, rules }) => ({ name, rules, files: typedFiles }))

export default withNuxt(
  betterTailwindcss.configs['correctness-error'],
  ...vuejsAccessibility.configs['flat/recommended'],
  {
    rules: {
      'better-tailwindcss/no-unknown-classes': [
        'error',
        { ignore: ['^vis-chart$', '^tile(-parchment|-slim|-box)?$', '^font-brand$'] }
      ]
    },
    settings: {
      'better-tailwindcss': {
        entryPoint: 'app/assets/css/main.css',
        attributes: [...getDefaultAttributes(), ['^v-bind:ui$', [{ match: 'objectValues' }]]]
      }
    }
  },
  {
    // The map regions are focusable and labelled, and their hover and focus handlers only show a readout line.
    // The ranking list on the same page is the full keyboard path.
    // To undo, delete this block and give each region a real link.
    files: ['app/components/OutlineMap.vue'],
    rules: { 'vuejs-accessibility/no-static-element-interactions': 'off' }
  },
  ...typedPresets,
  {
    files: tsFiles,
    languageOptions: { parser: tseslint.parser }
  },
  {
    files: vueFiles,
    languageOptions: { parserOptions: { parser: tseslint.parser } }
  },
  {
    files: typedFiles,
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.vue']
      }
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        {
          allow: [],
          allowAny: false,
          allowArray: false,
          allowBoolean: false,
          allowNullish: false,
          allowNumber: true,
          allowRegExp: false,
          allowNever: false
        }
      ],
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      complexity: ['warn', 12]
    }
  },
  {
    files: vueFiles,
    rules: {
      'vue/block-lang': ['error', { script: { lang: 'ts' } }],
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/define-macros-order': 'error',
      'vue/no-unused-properties': 'error',
      'vue/no-unused-refs': 'error',
      'vue/require-explicit-slots': 'error',
      'vue/require-typed-ref': 'error'
    }
  }
)
  .override('nuxt/typescript/setup', {
    plugins: { '@typescript-eslint': tseslint.plugin }
  })
  .override('nuxt/vue/rules', {
    rules: {
      'vue/one-component-per-file': 'off',
      'vue/require-default-prop': 'off'
    }
  })
  .append({
    ...eslintConfigPrettier,
    rules: { ...eslintConfigPrettier.rules, 'no-unexpected-multiline': 'error' }
  })
