import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      'curly': ['error', 'all'],
      'quotes': ['error', 'single', { 'avoidEscape': true }],
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
];

export default eslintConfig;
