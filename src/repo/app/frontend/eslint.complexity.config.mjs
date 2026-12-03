/**
 * Config para medir complejidad ciclomática (semana 13).
 * Reutiliza el parser/stack de eslint-config-next y solo fuerza la regla complexity.
 * Umbral 0: reporta toda función/método con su valor.
 */
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'node_modules/**', 'next-env.d.ts']),
  {
    rules: {
      complexity: ['warn', 0],
    },
  },
]);
