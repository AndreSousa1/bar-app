// api/eslint.config.mjs
// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default [
  // 0) Ignorados
  {
    ignores: ['node_modules', 'dist', 'coverage', 'prisma/generated', 'eslint.config.mjs'],
  },

  // 1) Base JS
  eslint.configs.recommended,

  // 2) TypeScript com type-checking (use os presets completos)
  //    e aponte para o tsconfig do projeto (project)
  ...tseslint.configs.recommendedTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        // Use 'project' em vez de projectService para garantir type info nas rules
        project: ['./tsconfig.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.node,
      },
      sourceType: 'module',
    },
    plugins: {
      '@typescript-eslint': tseslint.plugin,
    },
  },

  // 3) JS/CJS comuns
  {
    files: ['**/*.{js,cjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: { ...globals.node },
    },
    rules: {},
  },

  // 4) Prettier por último
  eslintPluginPrettierRecommended,

  // 5) Regras do projeto
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
    },
  },

  // 6) Testes (opcional)
  {
    files: ['test/**/*.ts', '**/*.spec.ts', '**/*.e2e-spec.ts'],
    rules: {
      '@typescript-eslint/no-floating-promises': 'off',
    },
  },
];
