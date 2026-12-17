// Configuration ESLint (format « flat config »).
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';

const quality = {
  'prefer-const': 'error',
  'no-var': 'error',
  eqeqeq: ['error', 'smart'],
  'no-implicit-coercion': ['error', { allow: ['!!', '+'] }],
  'object-shorthand': 'error',
  // espaces insécables voulus (typographie française), y compris dans les commentaires
  'no-irregular-whitespace': ['error', { skipComments: true, skipStrings: true, skipTemplates: true }],
};

export default tseslint.config(
  { ignores: ['node_modules/**', 'test-results/**', 'dist/**'] },
  js.configs.recommended,
  {
    // l'application, les tests et les outils : TypeScript
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommended],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      ...quality,
      '@typescript-eslint/no-unused-vars': ['error', { args: 'after-used', caughtErrors: 'none' }],
      '@typescript-eslint/no-shadow': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      // « x! » : valeur dont la présence est garantie par le contexte (DOM rendu, niveau chargé)
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  {
    // données des niveaux : scripts classiques du navigateur, qui s'inscrivent via ND.addLevel
    files: ['levels/**/*.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: { ...globals.browser, ND: 'readonly' } },
    rules: { ...quality, 'no-unused-vars': 'error' },
  },
  {
    files: ['eslint.config.js'],
    languageOptions: { sourceType: 'module', globals: globals.node },
  },
);
