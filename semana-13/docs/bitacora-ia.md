# Bitácora de uso de IA — Semana 13

## Contexto general

La semana 13 inventarió deuda técnica (medir, no pagar): analizador estático, acoplamiento vs baseline del 17-oct, complejidad, puntos calientes, estimación interés/costo/riesgo y backlog priorizado. La IA ayudó a correr mediciones, agrupar cientos de avisos en temas y redactar borradores. El equipo decidió qué era ruido, qué entraba al backlog y qué se paga en la semana 14.

---

## 1. Análisis estático (ESLint)

| Origen | Qué |
|---|---|
| **Equipo** | Corrió ESLint sobre backend y frontend con la config ya versionada del repo. Guardó la salida cruda en `semana-13/docs/deuda/analisis/eslint-backend.json` y `eslint-frontend.json`. |
| **IA (agrupación)** | Agrupó los hallazgos en temas: `no-explicit-any` / unsafe en servicios de monitoreo, Prettier/formato, avisos de floating promises, y ruido en código generado o specs. |
| **Equipo (descarte)** | No convirtió cada warning en un ítem de deuda. Descartó como ruido el volumen de formato/Prettier y el código bajo `http/generado/` (no se edita a mano). Conservó como señal los `any` en consultas de incidencias y la ausencia de tipado en resultados raw — luego D-03. |

---

## 2. Acoplamiento y regla de arquitectura

| Origen | Qué |
|---|---|
| **IA (asistencia)** | Corrió `pnpm test:arch` / depcruise y madge sobre `src/monitoreo/`, recalculó Ca/Ce/I con el mismo criterio de la semana 7 y redactó `semana-13/docs/acoplamiento/2026-11-28.md` con la tabla frente al 17-oct. |
| **IA (propuesta)** | Señaló como candidatos: specs excluidos de dependency-cruiser (`pathNot: '\\.spec\\.ts$'`), alcance solo en `monitoreo/dominio`, `shared/entities/ruta.entity.ts` → `gestion_maritima`, e inestabilidad creciente de `monitoreo/infraestructura` (I 0.50 → 0.60) y el paquete nuevo `monitoreo/http` (I 0.88). |
| **Equipo** | Aceptó esas excepciones como deuda escrita (luego D-05, D-06, D-10). No pidió “arreglar” la regla en esta semana: solo inventariar. Confirmó que la baseline de octubre existe y que la comparación es válida. |

---

## 3. Complejidad (LOC y ciclomática)

| Origen | Qué |
|---|---|
| **IA (primera pasada)** | Midió solo LOC (`lineas.txt`) y documentó el criterio. |
| **Equipo** | Pidió complejidad ciclomática (equivalente a radon en TS/JS). |
| **IA** | Añadió configs versionadas `eslint.complexity.config.mjs` (backend/frontend), corrió ESLint `complexity` con umbral 0 para inventariar, y dejó `eslint-complexity*.json`, `eslint-complexity.txt` y `complejidad-ciclomatica.md`. |
| **Equipo (lectura)** | Usó el **máximo CC por archivo** (y el producto con cambios) como complejidad en puntos calientes, no la suma de todas las funciones del archivo, para no inflar páginas con muchas funciones triviales. |

---

## 4. Puntos calientes

| Origen | Qué |
|---|---|
| **Equipo / script** | Cruzó frecuencia de cambio (`git log` desde 2026-09-01) con complejidad; generó `semana-13/docs/deuda/puntos-calientes.csv` (top 30) y el script de apoyo en `semana-13/scripts/`. |
| **IA (agrupación)** | Marcó como candidatos obvios del backlog los diez primeros del CSV (formularios marítimos, use case de incidencias, páginas de monitoreo, servicios backend). |
| **Equipo (descarte)** | No abrió un ítem por cada fila del CSV. Archivos muy complejos pero poco tocados (o tocados una sola vez sin dolor reportado) bajaron de prioridad frente a los que combinan CC alto + cambios + riesgo de negocio. Varias filas del frontend quedaron solo como contexto de D-01, no como diez deudas separadas. |

---

## 5. Estimación e ítems en `deuda.md`

| Origen | Qué |
|---|---|
| **IA (borrador de temas)** | Propuso agrupar en: complejidad UI marítima, dominio de incidencias, tipado débil en services, inestabilidad de infra/http, huecos de la regla de arquitectura, conocimiento tácito y proceso (seed). |
| **Equipo** | Escribió los diez ítems D-01…D-10 con interés, costo y riesgo en horas propias del equipo. Añadió fuentes que la IA no ve sola: seed destructivo (`seed-db.yml`), URL hardcoded de googleusercontent, y conocimiento tácito en `conciliacion.service.ts`. |
| **Equipo (descarte)** | Rechazó convertir “todo el frontend con CC > 20” o “todas las excepciones de prettier” en filas del registro. El criterio fue síntoma concreto + costo recurrente medible. |

---

## 6. Orden del backlog e ítem de la semana 14

| Origen | Qué |
|---|---|
| **IA (tentación típica)** | En borradores de priorización, el dolor más visible del equipo (D-01, formularios con CC 61/55) tiende a quedar primero. |
| **Equipo** | Ordenó por **retorno = costo ÷ interés**. Quedó primero **D-06** (CI del contrato OpenAPI + helpers del controller v1): retorno ~3.3 meses, riesgo alto, cabe en una semana. D-01 quedó segundo pese a molestar más. Se anotó explícitamente no pagar aún D-08 (peor retorno) y condicionar D-04 a que el módulo se toque de verdad. |

---

## Criterio del equipo

La IA aceleró corridas, tablas y agrupación de ruido del analizador. **No decidió qué se paga primero:** el número de retorno y la discusión del equipo fijaron D-06 para la semana 14. Todo lo que entró a `deuda.md` pasó por descarte consciente de hallazgos que eran formato, código generado o complejidad sin dolor recurrente.
