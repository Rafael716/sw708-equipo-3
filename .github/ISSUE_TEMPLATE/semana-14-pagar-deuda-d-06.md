---
name: semana-14-pagar-primer-item-de-deuda
about: Pagar el primer ítem de deuda técnica (D-06) durante la semana 14
title: "[Semana 14] Pagar primer ítem de deuda — D-06: incidencias-v1.controller.ts"
labels: deuda-tecnica, semana-14, CI, backend
assignees: ''
---

## Ítem de deuda

**Ítem:** D-06 (primer ítem del backlog ordenado por interés en `semana-13/docs/deuda.md`)
**Archivo:** `src/repo/app/backend/src/monitoreo/http/incidencias-v1.controller.ts`
**Función:** `IncidenciasV1Controller.crearIncidencia` (con sus privados `validarForma` y `aContrato`)
**Ruta:** `POST /v1/incidencias`

## Qué hace hoy este código (en tres líneas)

1. Recibe una petición HTTP en `POST /v1/incidencias`, valida que el cuerpo sea JSON con solo los campos permitidos (`id_tipo_incidencia`, `descripcion`, `grado_severidad`, `id_operacion`) y que los campos UUID tengan formato válido.
2. Llama al caso de uso `RegistrarIncidenciaUseCase.ejecutar` y, si falla, traduce el error de dominio a un código HTTP del contrato (400, 401, 409, 422 o 500).
3. Convierte el dominio de respuesta al esquema `Incidencia` del contrato OpenAPI y lo devuelve como cuerpo de la respuesta.

## Alcance para la semana 14

- Agregar un paso de CI que regenere el cliente/contrato desde `semana-10/docs/api/openapi.yaml` y **falle si el diff no está vacío**.
- Extraer los helpers de mapping del controller para bajar la complejidad ciclomática del método principal de **18 → ≤ 10**.

## Comprobaciones previas (verificadas)

- [x] Está arriba en el backlog (D-06 es el #1 por retorno de inversión). No se cambia.
- [x] Aparece en `semana-13/docs/deuda/puntos-calientes.csv` (línea 15): producto 18, 1 cambio en el ciclo.
- [x] Cabe en la sesión: 210 líneas, CC 18, refactorizable en una hora sin partirlo.
- [x] Tiene frontera visible: adaptador HTTP `POST /v1/incidencias`, se invoca por petición HTTP sin levantar todo el sistema.

## Criterios de aceptación

- [ ] Paso de CI que regenera el cliente desde `semana-10/docs/api/openapi.yaml` y falla si el diff no está vacío.
- [ ] `crearIncidencia` tiene CC ≤ 10 tras extraer helpers de mapping.
- [ ] CI verde en `main`/`develop` tras los cambios.
- [ ] PR vinculado a este issue con revisión aprobada antes del merge.

## Referencias

- `semana-13/docs/deuda.md` — Registro de deuda y backlog ordenado.
- `semana-10/docs/api/openapi.yaml` — Contrato OpenAPI de referencia.
- `semana-13/docs/deuda/analisis/eslint-complexity-backend.json` — Complejidad del backend.
