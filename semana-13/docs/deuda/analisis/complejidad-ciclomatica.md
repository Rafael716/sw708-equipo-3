# Complejidad ciclomática — ESLint `complexity`

Sustituto de `radon cc` en TypeScript/JavaScript.

## Criterio

Complejidad ciclomática por función/método (regla nativa `complexity` de ESLint). Umbral **0** en la medición para listar todos los valores; la config está versionada aparte de la de CI para no romper el pipeline.

## Config versionada

- `src/repo/app/backend/eslint.complexity.config.mjs`
- `src/repo/app/frontend/eslint.complexity.config.mjs`

## Comandos

```bash
cd src/repo/app/backend
npx eslint . -c eslint.complexity.config.mjs -f json -o ../../../semana-13/docs/deuda/analisis/eslint-complexity-backend.json

cd ../frontend
npx eslint . -c eslint.complexity.config.mjs -f json -o ../../../semana-13/docs/deuda/analisis/eslint-complexity-frontend.json
```

## Resumen

- Unidades medidas: **2000**
- Promedio (todas las unidades): **2.27**
- Archivos con al menos una unidad: **246**

## Top 30 por complejidad de función

| CC | Línea | Archivo |
|---:|---:|---|
| 61 | 13 | `src/repo/app/frontend/components/operaciones-maritimas/ModalDetalleOperacion.tsx` |
| 55 | 54 | `src/repo/app/frontend/components/operaciones-maritimas/OperacionForm.tsx` |
| 41 | 290 | `src/repo/app/frontend/app/operaciones-maritimas/nueva/ruta/page.tsx` |
| 37 | 60 | `src/repo/app/frontend/app/monitoreo/contenedores/[id]/page.tsx` |
| 29 | 5 | `src/repo/app/frontend/app/gestion-reservas/dashboard/page.tsx` |
| 27 | 40 | `src/repo/app/frontend/app/monitoreo/contenedores/[id]/sensores/[sensorId]/page.tsx` |
| 26 | 200 | `src/repo/app/backend/src/gestion_maritima/services/operacion-maritima.service.ts` |
| 25 | 52 | `src/repo/app/frontend/app/operaciones-portuarias/nueva/page.tsx` |
| 23 | 993 | `src/repo/app/frontend/app/operaciones-maritimas/nueva/ruta/page.tsx` |
| 23 | 169 | `src/repo/app/frontend/components/operaciones-maritimas/OperacionForm.tsx` |
| 22 | 30 | `src/repo/app/backend/src/monitoreo/dominio/registrar-incidencia.use-case.ts` |
| 22 | 34 | `src/repo/app/frontend/app/monitoreo/entregas/[id]/page.tsx` |
| 22 | 10 | `src/repo/app/frontend/components/monitoreo/MapHeader.tsx` |
| 19 | 614 | `src/repo/app/frontend/app/monitoreo/incidencias/page.tsx` |
| 18 | 124 | `src/repo/app/backend/src/monitoreo/http/incidencias-v1.controller.ts` |
| 18 | 50 | `src/repo/app/frontend/app/monitoreo/operaciones/[id]/page.tsx` |
| 17 | 108 | `src/repo/app/backend/src/gestion_maritima/services/conciliacion.service.ts` |
| 17 | 60 | `src/repo/app/frontend/app/monitoreo/reportes/analytics/page.tsx` |
| 17 | 33 | `src/repo/app/frontend/components/monitoreo/MapHeader.tsx` |
| 16 | 16 | `src/repo/app/frontend/app/monitoreo/reportes/page.tsx` |
| 14 | 32 | `src/repo/app/backend/src/auth/auth.service.ts` |
| 14 | 163 | `src/repo/app/backend/src/monitoreo/services/incidencias.service.ts` |
| 14 | 260 | `src/repo/app/backend/src/monitoreo/services/operaciones.service.ts` |
| 14 | 25 | `src/repo/app/frontend/app/monitoreo/importadores/[id]/page.tsx` |
| 14 | 27 | `src/repo/app/frontend/app/monitoreo/notificaciones/[id]/page.tsx` |
| 14 | 336 | `src/repo/app/frontend/app/monitoreo/notificaciones/page.tsx` |
| 14 | 9 | `src/repo/app/frontend/app/operaciones-maritimas/dashboard/page.tsx` |
| 13 | 29 | `src/repo/app/backend/src/gestion_maritima/services/operacion-maritima.service.ts` |
| 13 | 46 | `src/repo/app/frontend/app/monitoreo/operaciones/nueva/page.tsx` |
| 13 | 22 | `src/repo/app/frontend/app/operaciones-portuarias/page.tsx` |

## Top 30 por máximo CC del archivo

| max_cc | sum_cc | n | Archivo |
|---:|---:|---:|---|
| 61 | 101 | 15 | `src/repo/app/frontend/components/operaciones-maritimas/ModalDetalleOperacion.tsx` |
| 55 | 119 | 37 | `src/repo/app/frontend/components/operaciones-maritimas/OperacionForm.tsx` |
| 41 | 223 | 64 | `src/repo/app/frontend/app/operaciones-maritimas/nueva/ruta/page.tsx` |
| 37 | 80 | 25 | `src/repo/app/frontend/app/monitoreo/contenedores/[id]/page.tsx` |
| 29 | 69 | 23 | `src/repo/app/frontend/app/gestion-reservas/dashboard/page.tsx` |
| 27 | 50 | 11 | `src/repo/app/frontend/app/monitoreo/contenedores/[id]/sensores/[sensorId]/page.tsx` |
| 26 | 69 | 10 | `src/repo/app/backend/src/gestion_maritima/services/operacion-maritima.service.ts` |
| 25 | 108 | 47 | `src/repo/app/frontend/app/operaciones-portuarias/nueva/page.tsx` |
| 22 | 61 | 13 | `src/repo/app/frontend/components/monitoreo/MapHeader.tsx` |
| 22 | 54 | 14 | `src/repo/app/frontend/app/monitoreo/entregas/[id]/page.tsx` |
| 22 | 25 | 3 | `src/repo/app/backend/src/monitoreo/dominio/registrar-incidencia.use-case.ts` |
| 19 | 130 | 63 | `src/repo/app/frontend/app/monitoreo/incidencias/page.tsx` |
| 18 | 39 | 10 | `src/repo/app/frontend/app/monitoreo/operaciones/[id]/page.tsx` |
| 18 | 31 | 7 | `src/repo/app/backend/src/monitoreo/http/incidencias-v1.controller.ts` |
| 17 | 61 | 23 | `src/repo/app/frontend/app/monitoreo/reportes/analytics/page.tsx` |
| 17 | 39 | 6 | `src/repo/app/backend/src/gestion_maritima/services/conciliacion.service.ts` |
| 16 | 61 | 30 | `src/repo/app/frontend/app/monitoreo/reportes/page.tsx` |
| 14 | 77 | 28 | `src/repo/app/frontend/app/monitoreo/notificaciones/page.tsx` |
| 14 | 65 | 12 | `src/repo/app/backend/src/monitoreo/services/operaciones.service.ts` |
| 14 | 48 | 21 | `src/repo/app/frontend/app/operaciones-maritimas/dashboard/page.tsx` |
| 14 | 47 | 14 | `src/repo/app/frontend/app/monitoreo/importadores/[id]/page.tsx` |
| 14 | 45 | 8 | `src/repo/app/backend/src/auth/auth.service.ts` |
| 14 | 42 | 9 | `src/repo/app/backend/src/monitoreo/services/incidencias.service.ts` |
| 14 | 20 | 5 | `src/repo/app/frontend/app/monitoreo/notificaciones/[id]/page.tsx` |
| 13 | 64 | 27 | `src/repo/app/frontend/app/monitoreo/operaciones/nueva/page.tsx` |
| 13 | 41 | 12 | `src/repo/app/frontend/components/operaciones-maritimas/ModalCambiarEstado.tsx` |
| 13 | 21 | 4 | `src/repo/app/frontend/app/operaciones-portuarias/page.tsx` |
| 12 | 77 | 26 | `src/repo/app/frontend/app/monitoreo/contenedores/page.tsx` |
| 12 | 76 | 32 | `src/repo/app/frontend/app/operaciones-maritimas/incidencias/gestion/page.tsx` |
| 12 | 72 | 26 | `src/repo/app/backend/src/monitoreo/services/sensores.service.ts` |

## Evidencia cruda

- `eslint-complexity-backend.json` / `eslint-complexity-frontend.json`
- `eslint-complexity.txt` (todas las unidades ordenadas)
- `eslint-complexity-por-archivo.txt` (agregado por archivo)
- `lineas.txt` / `complejidad-lineas.md` (LOC, medición previa)
