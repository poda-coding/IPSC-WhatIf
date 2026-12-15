import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: globals.browser },
    plugins: { react, 'react-hooks': reactHooks },
    settings: { react: { version: 'detect' } },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Every user-facing string goes through the i18n layer: no text literals in JSX.
      // Prop strings (className…) are allowed, so pass user-facing props (aria-label, title,
      // placeholder, alt) through t() by hand.
      'react/jsx-no-literals': ['error', { noStrings: true, ignoreProps: true }],
    },
  },
);
