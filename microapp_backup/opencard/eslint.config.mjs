import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import openCardRules from '@tt-tarojs/eslint-plugin-open-card';
import customFeedCardRules from './scripts/eslint-plugin-opencard-taro.mjs';

export default tseslint.config(
  {
    ignores: [
      'eslint.config.mjs',
      'dist/**',
      'dist-*/**',
      'node_modules/**',
      'card-data/**',
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      parserOptions: {
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    plugins: {
      'open-card': openCardRules,
      'custom-feed-card': customFeedCardRules,
    },
    rules: {
      'no-undef': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-namespace': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      ...openCardRules.configs.recommended.rules,
      'custom-feed-card/no-app-entry': 'error',
      'custom-feed-card/no-html-tags': 'error',
    },
  },
);
