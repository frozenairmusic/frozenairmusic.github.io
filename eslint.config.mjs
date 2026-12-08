import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      'curly': ['error', 'all'],
      'brace-style': ['error', '1tbs', { 'allowSingleLine': false }],
      'padding-line-between-statements': ['error', { 'blankLine': 'always', 'prev': '*', 'next': 'return' }],
      'no-multiple-empty-lines': ['error', { 'max': 1 }],
      'quotes':['error', 'single', { 'avoidEscape': true }],
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
];

export default eslintConfig;
