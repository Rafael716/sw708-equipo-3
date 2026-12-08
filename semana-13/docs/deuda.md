# Registro de Deuda Técnica — Semana 13

**Fecha:** 2026-11-29  
**Ciclo cubierto:** 2026-09-01 → 2026-11-29  
**Fuentes usadas:** ESLint complexity · depcheck/madge · `eslint-complexity-por-archivo.txt` · `puntos-calientes.csv` · inspección manual de código e historial git

---

> **Cómo leer la tabla**
> - **Interés** = costo recurrente cada vez que alguien toca el archivo (horas extra estimadas por cambio × frecuencia mensual observada).
> - **Costo** = esfuerzo de pago único, en horas de trabajo del equipo.
> - **Riesgo** = qué ocurre si nunca se paga.

---

## Ítems de deuda

| # | Qué es | Fuente | Interés (h/mes) | Costo (h) | Riesgo |
|---|--------|--------|-----------------|-----------|--------|
| D-01 | `ModalDetalleOperacion.tsx` y `OperacionForm.tsx`: funciones con CC 61 y 55 (líneas 13 y 54). Un solo componente concentra toda la lógica de presentación, validación y transformación de datos de operaciones marítimas. | Complejidad (punto caliente #1 y #2, producto 61 y 55) | **3 h** — cada nuevo campo o estado de la operación obliga a seguir el flujo de 60+ ramas; los revisores tardan el doble. Se toca al menos 1 vez/mes. | **12 h** — extraer lógica de validación a un hook (`useOperacionForm`), separar el modal en subcomponentes por sección. | **Alto** — un bug en esta función puede silenciar errores de validación en producción; con 60+ ramas en una sola función es fácil omitir un estado al agregar uno nuevo y no hay tests de componente que lo detecten. |
| D-02 | `registrar-incidencia.use-case.ts`: CC 22 en el método `ejecutar` (línea 30), 164 LOC, tocado 2 veces en el ciclo. Contiene validaciones de negocio mezcladas con lógica de orquestación (persistencia + publicación de evento). | Punto caliente #3 (producto 44) · Complejidad | **2 h** — cada nueva regla de negocio (p. ej. estados de operación, límites de descripción) requiere leer el flujo completo antes de agregar un `if`. | **8 h** — extraer objeto `Validador` con métodos nombrados por regla; reducir la función principal a ≤ 10 ramas. | **Alto** — es el núcleo del dominio de incidencias; una rama mal condicionada pasa sin detectarse porque los `*.spec.ts` están excluidos de la regla de arquitectura CI (`pathNot: '\\.spec\\.ts$'`). |
| D-03 | `incidencias.service.ts` (backend): parámetro `filtros: any` en `findAll` (línea 34); uso de `.getRawMany()` sin tipado en tres sitios (líneas 251, 259, 266). Tocado 2 veces en el ciclo. | Regla `@typescript-eslint/no-explicit-any` · Punto caliente #8 (producto 28) | **1 h** — cada cambio al esquema de filtros o de la consulta SQL puede romper en runtime sin advertencia del compilador; debugging tarda entre 30 min y 2 h. | **4 h** — definir interface `FiltrosIncidencia`; tipar los resultados raw con un DTO de proyección. | **Medio** — el endpoint no es crítico para el flujo feliz, pero un filtro mal tipado puede devolver datos de otra operación (bug de privacidad de datos). |
| D-04 | `operacion-maritima.service.ts`: CC 26 en la función de línea 200, 493 LOC en total. Sin cambios en el ciclo pero es el servicio más complejo del bounded context `gestion_maritima` y no tiene cobertura de tests unitarios visible en el repo. | Complejidad (punto caliente #10, producto 26) · Acoplamiento (I = 0.43 en `gestion_maritima/entities`) | **1.5 h** — cualquier nueva regla sobre operaciones marítimas (tarifas, estados, hallazgos) obliga a entender 490 líneas antes de modificar. Se anticipa 1 cambio/mes en la siguiente iteración. | **10 h** — partir en `OperacionMaritimaValidator`, `OperacionMaritimaRepository` y orquestador; agregar al menos 3 tests de contrato. | **Alto** — sin tests y con CC 26, una refactorización de urgencia (p. ej. nuevo estado de operación) puede introducir regresiones que solo se detectan en staging. |
| D-05 | `monitoreo/infraestructura` subió de I = 0.50 → 0.60 en el ciclo. `Ce` pasó de 5 a 12 salidas: el adaptador TypeORM de incidencias y el publicador de eventos en memoria importan directamente desde `entities` y `dominio` sin inversión explícita de dependencia. | Acoplamiento (semana-13/docs/acoplamiento/2026-11-28.md) · Regla de arquitectura | **1 h** — cada vez que se agrega un adaptador nuevo hay que decidir ad-hoc si importa directo o pasa por el puerto; la inestabilidad creciente crea acoplamiento oculto. | **6 h** — formalizar la interfaz del puerto de infraestructura; ajustar `dependency-cruiser` para prohibir que infra importe entidades sin pasar por el dominio. | **Medio** — si la tendencia continúa (I → 0.70+) se pierde la separación capa dominio / capa infra que hoy es el principal activo arquitectónico del módulo. |
| D-06 | `monitoreo/http` apareció en el ciclo con I = 0.88 (casi instable puro). El controller v1 (`incidencias-v1.controller.ts`) tiene CC 18, depende de 7 módulos vecinos y nadie depende de él a nivel de grafo. El contrato OpenAPI se genera una sola vez y nunca se re-valida en CI. (Atendido el 8/12/2026, PR #30) | Acoplamiento (nuevo en semana 13) · Complejidad (punto caliente #14, producto 18) | **1.5 h** — un cambio en el schema OpenAPI requiere regenerar manualmente el cliente, ajustar el controller y volver a probar; sin automatización en CI no hay garantía de sincronía. | **5 h** — agregar paso CI que regenere el cliente y compruebe que el diff es vacío; reducir CC del controller extrayendo helpers de mapping. | **Alto** — el contrato de `semana-10/docs/api/openapi.yaml` fija el orden de errores `401 → 400 → 422 → 409`; si el controller cambia y nadie regenera ni compara el contrato, los consumidores reciben códigos distintos a los documentados sin que CI lo note. |
| D-07 | `conciliacion.service.ts` (backend, `gestion_maritima`): CC 17, 265 LOC, sin autor predominante (solo 1 commit en el ciclo, distintos autores). Es el único módulo que entiende la lógica de conciliación de operaciones y no tiene tests propios. | Complejidad (#16, producto 17) · Conocimiento tácito | **2 h** — ningún miembro del equipo puede modificarlo sin consultar al autor original; en la práctica esto genera re-trabajo en code review o bugs silenciosos. | **8 h** — sesión de knowledge transfer documentada (ADR o comentarios inline de las reglas de negocio); agregar 2 tests que fijen el comportamiento actual antes de cualquier cambio. | **Alto** — si el único conocedor del módulo no está disponible (examen, viaje), un bug de conciliación puede bloquear el cierre de operaciones en producción. |
| D-08 | El seed de base de datos (`seed-db.yml`) se ejecuta con `workflow_dispatch` manual con un flag `run_ddl` destructivo sin confirmación automática. No hay script de rollback ni validación de idempotencia del seed. | Despliegue manual (inspección `.github/workflows/seed-db.yml`) | **0.5 h** — cada sprint hay al menos una ejecución de seed; si alguien activa `run_ddl=true` por error se pierde el estado de staging y se bloquea al equipo entre 2 y 4 h. | **4 h** — agregar confirmación de doble disparo (p. ej. input string "CONFIRMAR"), script de rollback con dump previo, y prueba de idempotencia en CI. | **Alto** — el flag destructivo depende solo de marcar una casilla en `workflow_dispatch`, sin segunda confirmación ni respaldo previo; en producción sería una pérdida de datos irrecuperable. |
| D-09 | `OperacionForm.tsx` referencia una imagen hardcoded de `lh3.googleusercontent.com` (línea 358) como foto de perfil de un tripulante. No existe variable de entorno ni CDN propio para assets externos. | Inspección manual (eslint-complexity-frontend.json + lectura directa) | **0.5 h** — cada vez que Google rota o bloquea la URL la imagen rompe silenciosamente en producción; el equipo tarda entre 1 y 3 horas en identificar la causa. | **2 h** — mover el asset a `public/` o a la CDN del proyecto; agregar una regla ESLint `no-restricted-syntax` que prohíba URLs hardcoded de dominios externos en JSX. | **Bajo** — impacto visual, no funcional; pero genera ruido de soporte y puede violar políticas de CORS en entornos con proxy estricto. |
| D-10 | La regla de arquitectura CI (`test:arch`) solo cubre `monitoreo/dominio` y excluye `*.spec.ts`. Los otros bounded contexts (`gestion_maritima`, `gestion_reserva`, `gestion_portuaria`) y todos los tests pueden importar libremente entre capas sin que CI lo detecte. | Regla de arquitectura (backend-arch.yml · .dependency-cruiser.cjs) · Acoplamiento | **1 h** — se descubren violaciones de capas en code review tardío (última encontrada: `shared/entities/ruta.entity.ts` → `ruta-maritima.entity`); el fix a posteriori es más costoso que prevenirlo. | **6 h** — extender la config de dependency-cruiser para cubrir los cuatro bounded contexts y habilitar la validación de specs; actualizar CI. | **Medio** — sin frontera automática, la arquitectura hexagonal se degrada progresivamente. Las métricas de inestabilidad muestran la tendencia: `monitoreo/infraestructura` ya subió 0.10 en un ciclo. |

---

## Resumen ejecutivo

| Categoría | Ítems | Interés total (h/mes) | Costo total (h) |
|-----------|-------|-----------------------|-----------------|
| Complejidad ciclomática | D-01, D-02, D-03, D-04 | **7.5** | **34** |
| Acoplamiento / arquitectura | D-05, D-06, D-10 | **3.5** | **17** |
| Conocimiento tácito | D-07 | **2.0** | **8** |
| Proceso / despliegue | D-08 | **0.5** | **4** |
| Código frágil observable | D-09 | **0.5** | **2** |
| **Total** | **10** | **14 h/mes** | **65 h** |

> Si el equipo trabaja a un ritmo de 2 sprints/mes y dedica el 10 % de su capacidad a deuda, puede amortizar los 65 h en aproximadamente **4 sprints** siguiendo el orden del backlog de abajo.

---

## Backlog ordenado por interés

**Criterio.** Interés alto y costo bajo va primero. Para que el orden lo diga el número y no el gusto, cada ítem se mide por su **retorno = costo ÷ interés**: los meses que tarda el pago en devolverse con las horas que deja de cobrar la deuda. Menor retorno, antes se paga. En empate gana el de mayor interés mensual y, si sigue el empate, el de mayor riesgo.

| Orden | Ítem | Interés (h/mes) | Costo (h) | Retorno (meses) | Riesgo |
|---:|---|---:|---:|---:|---|
| **1** | **D-06** — Validación CI del contrato OpenAPI y helpers de mapping en `incidencias-v1.controller.ts` · ⭐ **se paga en la semana 14** | 1.5 | 5 | **3.3** | Alto |
| 2 | D-01 — Descomponer `ModalDetalleOperacion` / `OperacionForm` | 3.0 | 12 | 4.0 | Alto |
| 3 | D-02 — Refactorizar `registrar-incidencia.use-case.ts` | 2.0 | 8 | 4.0 | Alto |
| 4 | D-07 — Knowledge transfer + tests de `conciliacion.service.ts` | 2.0 | 8 | 4.0 | Alto |
| 5 | D-03 — Tipar `filtros: any` y resultados raw de incidencias | 1.0 | 4 | 4.0 | Medio |
| 6 | D-09 — Eliminar URL hardcoded de googleusercontent | 0.5 | 2 | 4.0 | Bajo |
| 7 | D-05 — Estabilizar `monitoreo/infraestructura` | 1.0 | 6 | 6.0 | Medio |
| 8 | D-10 — Extender regla de arquitectura a todos los bounded contexts | 1.0 | 6 | 6.0 | Medio |
| 9 | D-04 — Partir `operacion-maritima.service.ts` y agregar tests | 1.5 | 10 | 6.7 | Alto |
| 10 | D-08 — Salvaguarda del seed destructivo | 0.5 | 4 | 8.0 | Alto |

### Por qué D-06 va primero (ítem de la semana 14)

- **Es el que antes se devuelve:** 5 h de costo contra 1.5 h/mes de interés, se recupera en ~3 meses; ningún otro ítem baja de 4.
- **Es el más barato entre los de riesgo Alto**, y cabe completo en una semana sin partirlo.
- **Deja una protección automática:** una vez que CI compara el contrato con el código, cualquier desincronía futura falla en el pull request en lugar de llegar a los consumidores de la API. Los refactors grandes (D-01, D-02, D-04) quedan después, y el ítem que más le molesta al equipo (D-01, el formulario con CC 61) no queda primero porque su costo de 12 h lo empuja abajo.

**Alcance para la semana 14:** paso de CI que regenera el cliente/contrato desde `semana-10/docs/api/openapi.yaml` y falla si el diff no está vacío; extraer los helpers de mapping del controller para bajar su CC de 18.

### No se paga por ahora (decisión anotada)

- **D-08 — Seed destructivo.** Tiene el peor retorno del backlog (8 meses): se ejecuta pocas veces y el interés es bajo. Se acepta el riesgo mientras el seed solo apunte a staging y el input `run_ddl` siga en `false` por defecto. Se revisa si el workflow pasa a apuntar a producción.
- **D-04 — `operacion-maritima.service.ts`.** No tuvo cambios en el ciclo; su interés es una proyección. Se paga solo si la siguiente iteración confirma que se toca al menos una vez al mes; si no, se queda anotado.

---

*Generado a partir de: `semana-13/docs/deuda/analisis/eslint-complexity-por-archivo.txt`, `semana-13/docs/deuda/puntos-calientes.csv`, `semana-13/docs/acoplamiento/2026-11-28.md`, `.github/workflows/`, inspección manual de archivos fuente.*
