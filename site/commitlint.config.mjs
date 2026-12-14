export default {
  extends: ['@commitlint/config-conventional'],
  defaultIgnores: false,
  plugins: [
    {
      rules: {
        'header-lowercase': ({ header }) => [
          !header || header === header.toLowerCase(),
          'header must be lowercase'
        ]
      }
    }
  ],
  rules: {
    'header-lowercase': [2, 'always'],
    'header-max-length': [2, 'always', 72]
  }
}
