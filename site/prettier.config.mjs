export default {
  plugins: ['prettier-plugin-tailwindcss'],
  tailwindStylesheet: './app/assets/css/main.css',
  printWidth: 120,
  semi: false,
  singleQuote: true,
  trailingComma: 'none',
  overrides: [
    { files: 'tools/**/*.mjs', options: { arrowParens: 'avoid' } },
    { files: '*.css', options: { singleQuote: false } }
  ]
}
