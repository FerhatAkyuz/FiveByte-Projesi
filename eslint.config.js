import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'coverage/', 'node_modules/', 'playwright-report/', 'test-results/'] },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-console': 'error',
      eqeqeq: ['error', 'always'],
      'prefer-const': 'error',
      'no-var': 'error',
      // innerHTML ile kullanıcı/veri metni basmak XSS riski taşır; dom.js yardımcılarını kullanın.
      'no-restricted-properties': [
        'error',
        { property: 'innerHTML', message: 'dom.js içindeki el() yardımcısını kullanın.' },
        { property: 'outerHTML', message: 'dom.js içindeki yardımcıları kullanın.' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.property.name='insertAdjacentHTML']",
          message: 'XSS riski.',
        },
      ],
    },
  },
  {
    files: ['src/lib/logger.js'],
    rules: { 'no-console': 'off' },
  },
  {
    files: ['*.config.js', 'tests/**/*.js', 'e2e/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    // Testlerde sabit HTML fikstürleri güvenlidir.
    files: ['tests/**/*.js'],
    rules: { 'no-restricted-properties': 'off' },
  },
];
