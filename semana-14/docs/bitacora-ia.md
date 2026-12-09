# Bitácora de uso de IA — Semana 14 (D-06)

**Ítem atendido:** D-06 — `src/repo/app/backend/src/monitoreo/http/incidencias-v1.controller.ts` (`IncidenciasV1Controller.crearIncidencia` y `validarForma`).  
**Rama:** `feat/lab14-pagar-primer-item-de-deuda`

---

## 1. Paso 3 — Casos borde pedidos a la IA

### Qué se le pidió a la IA
Con las 11 pruebas de caracterización iniciales en verde (cobertura de líneas 93.02 %, con líneas `115-116` y `182` sin cubrir), se le pasó `IncidenciasV1Controller.crearIncidencia` y `validarForma` pidiéndole **entradas de borde** (cuerpos nulos/arreglos, headers ausentes o con variantes, ceros, negativos, decimales, tipos incorrectos, límites `1` y `5`, errores inesperados) sin aceptar valores esperados inventados por la IA.

Cada caso se escribió primero con un placeholder (`-1`), se ejecutó Jest para dejarlo fallar y se copió el valor real devuelto por el código.

### Casos propuestos, aceptados y descartados

| # | Caso propuesto | Decisión | Motivo / Resultado real observado |
|---|---|---|---|
| 1 | `cuerpo` igual a `null` | **Aceptado** | Cubre `!esObjeto` con `typeof null === 'object'` → `400 VALIDACION`. |
| 2 | `cuerpo` igual a `[]` (arreglo vacío) | **Aceptado** | Cubre `!Array.isArray(cuerpo)` → `400 VALIDACION`. |
| 3 | Header `content-type` ausente | **Aceptado** | Cubre `peticion.headers['content-type'] ?? ''` → `400 VALIDACION`. |
| 4 | `content-type: APPLICATION/JSON; charset=utf-8` | **Aceptado** | Verifica normalización `.toLowerCase().startsWith('application/json')` → `201`. |
| 5 | `descripcion` numérica (`123`) | **Aceptado** | Cubre la línea `182` que faltaba en cobertura (`typeof descripcion !== 'string'`) → `400 VALIDACION`. |
| 6 | `descripcion: null` | **Aceptado** | Verifica `descripcion ?? undefined` y delegación al dominio → `400 DESCRIPCION_VACIA`. |
| 7 | `descripcion: '   '` (solo espacios) | **Aceptado** | Verifica que `validarForma` la deja pasar y el dominio recorta y rechaza → `400 DESCRIPCION_VACIA`. |
| 8 | `grado_severidad: 0` | **Aceptado** | Límite inferior inválido → `400 SEVERIDAD_INVALIDA`. |
| 9 | `grado_severidad: -1` | **Aceptado** | Valor negativo → `400 SEVERIDAD_INVALIDA`. |
| 10 | `grado_severidad: 3.5` | **Aceptado** | No entero → `400 SEVERIDAD_INVALIDA`. |
| 11 | `grado_severidad: "4"` (string numérico) | **Aceptado** | Verifica que no hay coerción implícita → `400 SEVERIDAD_INVALIDA`. |
| 12 | `grado_severidad: 1` y `grado_severidad: 5` | **Aceptados** | Límites inclusivos válidos del rango `[1, 5]` → `201`. |
| 13 | `request.user` `undefined` | **Aceptado** | Cubre `peticion.user?.id_usuario ?? ''` → `401 NO_AUTENTICADO`. |
| 14 | Operación en estado `Pendiente` | **Aceptado** | Cubre `OPERACION_NO_ACTIVA` → `409 OPERACION_NO_ACTIVA`. |
| 15 | Error inesperado (`Error` genérico) y `ErrorDeIncidencia('ERROR_INTERNO', ...)` | **Aceptados** | Cubren las líneas `115-116` del `catch` → `500 ERROR_INTERNO` ocultando el detalle interno. |
| 16 | `descripcion` de 1001 caracteres | **Descartado** | Esa regla vive en `RegistrarIncidenciaUseCase` y ya está caracterizada en `registrar-incidencia.characterization.spec.ts`; el controlador no trunca ni valida largo. |
| 17 | Token JWT expirado / sin cabecera `Authorization` | **Descartado** | La verificación del token la hace `JwtAuthGuard`, fuera de la frontera directa de `crearIncidencia()`. |
| 18 | `grado_severidad: NaN` / `Infinity` | **Descartado** | Redundante frente a `3.5`: ambos caen en la misma condición `!Number.isInteger(...)` del caso de uso. |

**Cobertura tras el Paso 3:** 100 % sentencias, 100 % funciones, 100 % líneas (28/28 pruebas de caracterización en verde).

---

## 2. Paso 4 — Refactorización en pasos cortos

Se aplicó el ciclo **verde → una transformación → correr toda la suite → registrar**:

| Paso | Transformación | Archivo(s) | Verificación |
|---|---|---|---|
| 1 | Extraer `extraerCuerpoJson` desde `validarForma` (validación de `Content-Type` JSON y cuerpo objeto no vacío) | `incidencias-v1.controller.ts` | 12 suites, 108/108 pruebas en verde |
| 2 | Extraer `rechazarCamposDesconocidos` y `validarIdentificadoresUuid` desde `validarForma` | `incidencias-v1.controller.ts` | 12 suites, 108/108 pruebas en verde |
| 3 | Extraer `validarDescripcion`, `validarFormaPeticion`, `aComandoRegistrarIncidencia`, `aContratoIncidencia` y `errorHttp` al módulo `incidencias-v1.mapper.ts` | `incidencias-v1.controller.ts`, `incidencias-v1.mapper.ts` | 12 suites, 108/108 pruebas en verde |

### Medición de complejidad ciclomática (antes vs. después)

| Función / método | CC antes | CC después |
|---|---:|---:|
| `IncidenciasV1Controller.crearIncidencia` | 7 | **5** |
| `validarForma` → `validarFormaPeticion` | 18 | **2** |
| `extraerCuerpoJson` *(extraído)* | — | **7** |
| `validarIdentificadoresUuid` *(extraído)* | — | **6** |
| `validarDescripcion` *(extraído)* | — | **5** |
| `aComandoRegistrarIncidencia` *(extraído)* | — | **3** |
| `rechazarCamposDesconocidos` / `errorHttp` *(extraídos)* | — | **2** |
| `aContrato` → `aContratoIncidencia` | 1 | **1** |

Todas las funciones quedaron con **CC ≤ 7** (criterio de aceptación: ≤ 10), sin modificar ningún valor esperado de las pruebas de caracterización.
