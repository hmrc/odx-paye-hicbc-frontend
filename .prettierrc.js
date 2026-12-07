// Prettier config options: https://prettier.io/docs/en/options.html
// Shared front-end config: https://git.pega.io/projects/FE/repos/configs/browse/packages/prettier-config/index.json

module.exports = {
  plugins: ['@prettier/plugin-xml'],
  printWidth: 150,
  tabWidth: 2,
  useTabs: false,
  semi: true,
  singleQuote: true,
  quoteProps: 'as-needed',
  jsxSingleQuote: true,
  trailingComma: 'none',
  bracketSpacing: true,
  bracketSameLine: false,
  arrowParens: 'avoid',
  endOfLine: 'lf',
  xmlQuoteAttributes: 'double',
  overrides: [
    {
      files: '@(js|cjs|mjs|jsx)',
      options: { parser: 'babel' },
    },
    {
      files: '*.@(ts|cts|mts|tsx)',
      options: { parser: 'typescript' },
    },
    {
      files: '*.svg',
      options: { xmlWhitespaceSensitivity: 'ignore' },
    },
  ],
};
