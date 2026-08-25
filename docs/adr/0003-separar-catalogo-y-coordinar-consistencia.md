# ADR-0003 — Separar el catálogo en una base propia y coordinar la consistencia con Saga

- **Estado:** Propuesta
- **Fecha:** 2026-08-25
- **Decisores:** Estudiante — Arquitectura de Software
- **Relacionados:** ADR-0002

## Contexto

La extracción de catálogo convierte a `libros` en datos propiedad de `catalogo-svc` y deja los
préstamos en `biblioteca-app`. Antes, SQLite garantizaba integridad mediante JOIN, claves foráneas
y una transacción local. Al separar las bases aparecen tres cambios: **la pérdida del JOIN**,
**la pérdida de la transacción** y la pérdida de la FOREIGN KEY hacia `libros`. La calidad en tensión
es principalmente la **consistencia**, frente a disponibilidad y desacoplamiento.

## Decisión

Se separa `libros` en `catalogo-svc` con `catalogo.db` y se mantiene `credenciales` y `prestamos`
en `biblioteca.db`. `biblioteca-app` consume el catálogo por HTTP mediante el nombre de servicio
`catalogo-svc`. El listado de préstamos recompone en memoria los datos de libros. El registro de
préstamo se coordina como una Saga: primero se descuenta el ejemplar en catálogo y después se
inserta el préstamo local; si el segundo paso falla, se intenta una compensación devolviendo el
ejemplar.

La integridad del `libro_id` deja de estar garantizada por SQLite y pasa a ser responsabilidad
del código y de los contratos HTTP. La FOREIGN KEY hacia `libros` se elimina porque la tabla ya no
vive en la misma base.

## Alternativas consideradas

### Alternativa A — Mantener catálogo y préstamos en una sola base

- **A favor:** conserva JOIN, FK y transacción local.
- **En contra:** no permite independencia de datos ni extracción real del catálogo.
- **Por qué se descartó para la prueba:** no permite demostrar el costo técnico que la actividad busca analizar.

### Alternativa B — Separar catálogo y préstamos con HTTP y Saga

- **A favor:** cada servicio posee sus datos, se puede desplegar de forma independiente y hace explícita la coordinación distribuida.
- **En contra:** aparecen fallos de red, pérdida del JOIN, pérdida de la transacción, compensaciones y posibles inconsistencias.
- **Por qué se eligió:** permite ejecutar y observar de forma concreta los problemas de una extracción real.

## Consecuencias

**Positivas**

- `catalogo-svc` posee su propia base y su propio ciclo de despliegue.
- `biblioteca-app` deja de leer directamente la base del catálogo.
- El contrato HTTP hace explícita la frontera del servicio.

**Negativas**

- **Pérdida del JOIN:** el listado requiere una consulta local, una llamada HTTP por lote, un `Map` y un `map` para recomponer la información.
- **Pérdida de la transacción:** prestar ya no puede garantizar con SQLite que insertar el préstamo y descontar el ejemplar ocurran como una sola operación indivisible.
- Se elimina la FOREIGN KEY hacia `libros`.
- Puede quedar una inconsistencia si falla la compensación.
- Se agregan latencia, timeouts y nuevos puntos de fallo.

**Neutras**

- El usuario final debe seguir viendo la misma información; la diferencia está en cómo se obtiene y coordina internamente.

## Riesgos

| Riesgo | Impacto | Cómo lo mitigamos |
|---|---|---|
| `catalogo-svc` no responde durante un préstamo | Alto | Timeout, mensaje claro y no insertar el préstamo si el descuento no fue confirmado. |
| Falla el insert local después de descontar | Alto | Saga con compensación `devolverEjemplar()`. |
| Falla también la compensación | Alto | Registrar la inconsistencia en logs, crear una rutina de conciliación y revisar el catálogo antes de cerrar la incidencia. |
| Listado N+1 por pedir libros uno a uno | Medio | Endpoint por lote `GET /libros?ids=...` y un solo merge en memoria. |
