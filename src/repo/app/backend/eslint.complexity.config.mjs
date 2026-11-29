/**
 * Config mínima para medir complejidad ciclomática (semana 13).
 * Umbral 0: reporta toda función/método con su valor de complexity.
 * No sustituye a eslint.config.mjs en CI; solo se usa en la medición.
 */
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'eslint.config.mjs',
      'eslint.complexity.config.mjs',
      'dist/**',
      'node_modules/**',
      'src/monitoreo/http/generado/**',
    ],
  },
  {
    files: ['**/*.{ts,tsx,js,jsx}'],
    languageOptions: {
      parser: tseslint.parser,
    },
    rules: {
      complexity: ['warn', 0],
    },
  },
);
