// api/eslint.config.mjs
// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// IMPORTANTE: flat config = ordem importa. Overrides por extensão no final.

export default [
  // 0) Itens globais / ignores
  {
    ignores: [
      'node_modules',
      'dist',
      'coverage',
      'prisma/generated',
      // não queremos lint do próprio config
      'eslint.config.mjs',
      // se quiser silenciar o seed cjs no editor:
      // 'prisma/seed.cjs',
    ],
  },

  // 1) Regras base JS
  eslint.configs.recommended,

  // 2) Override para **TypeScript** (apenas .ts/.tsx) com type-checking
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        // TS 5/6: usa o Project Service (evita "project") e aponta a raiz
        projectService: true,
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
    // aplica apenas aqui os presets type-checked:
    rules: {
      ...tseslint.configs.recommendedTypeChecked.reduce(
        (acc, cfg) => ({ ...acc, ...cfg.rules }),
        {},
      ),
    },
  },

  // 3) Override para **JavaScript/CommonJS** (.js/.cjs) — usa espree (padrão)
  {
    files: ['**/*.js', '**/*.cjs'],
    languageOptions: {
      // sem parser TS aqui -> usa espree (default)
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: {
        ...globals.node,
      },
    },
    // se quiser regras extras p/ JS, coloque aqui
    rules: {},
  },

  // 4) Prettier (mantenha por último entre os “presets”)
  eslintPluginPrettierRecommended,

  // 5) Regras do projeto (globais)
  {
    rules: {
      // ajuste o que quiser
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
    },
  },

  // 6) Override para testes (opcional)
  {
    files: ['test/**/*.ts', '**/*.spec.ts', '**/*.e2e-spec.ts'],
    rules: {
      '@typescript-eslint/no-floating-promises': 'off',
    },
  },
];
