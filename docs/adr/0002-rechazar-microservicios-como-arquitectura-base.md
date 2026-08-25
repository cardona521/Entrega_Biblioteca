# ADR-0002 — Rechazar microservicios como arquitectura base de la Biblioteca

- **Estado:** Rechazada
- **Fecha:** 2026-08-25
- **Decisores:** Estudiante — Arquitectura de Software
- **Relacionados:** ADR-0001, ADR-0003

## Contexto

La Biblioteca tiene tres áreas funcionales principales: autenticación, catálogo y préstamos.
El sistema está pensado para un escenario académico con pocos usuarios simultáneos y un equipo
pequeño. Al considerar una separación de servicios entran en tensión atributos como
**mantenibilidad, disponibilidad, escalabilidad y consistencia**. Actualmente no se observa una
carga que obligue a distribuir el sistema, pero existen fronteras funcionales claras que podrían
convertirse en servicios si apareciera una necesidad real.

## Decisión

Se rechaza usar microservicios como arquitectura base de la Biblioteca en su estado actual.
La extracción de `catalogo-svc` de la Fase 3 se mantiene únicamente como **prueba de concepto
académica** para medir los costos de una separación real, no como recomendación de producción.

## Alternativas consideradas

### Alternativa A — Mantener el monolito en capas

- **A favor:** un despliegue, una base, JOIN y transacciones locales; menor complejidad operativa.
- **En contra:** no permite escalar el catálogo de forma independiente.
- **Por qué se eligió:** es suficiente para el tamaño y la carga actuales y maximiza la mantenibilidad.

### Alternativa B — Separar autenticación, catálogo y préstamos en microservicios

- **A favor:** fronteras funcionales claras, despliegues independientes y escalabilidad selectiva.
- **En contra:** añade red, múltiples bases, observabilidad distribuida, manejo de fallos y consistencia distribuida.
- **Por qué se descartó:** los beneficios no compensan los costos para el escenario actual.

### Alternativa C — Extraer solo el catálogo como experimento

- **A favor:** permite comprobar de manera concreta qué sucede con el JOIN, las FK y la transacción.
- **En contra:** aumenta temporalmente la complejidad y no aporta un beneficio de negocio inmediato.
- **Por qué no se adopta como arquitectura definitiva:** sirve como prueba técnica de la actividad, pero no justifica cambiar la arquitectura productiva por sí sola.

## Consecuencias

**Positivas**

- Se conserva la simplicidad del monolito.
- La integridad y las transacciones siguen siendo responsabilidad de una sola base en la arquitectura recomendada.
- Menos infraestructura, despliegues y puntos de fallo.

**Negativas**

- El catálogo no puede escalar de forma independiente.
- Un fallo del proceso puede afectar a todas las funciones.
- La extracción futura requerirá una migración deliberada.

**Neutras**

- La prueba de concepto de la Fase 3 deja experiencia y código reutilizable para una futura extracción.

## Riesgos

| Riesgo | Impacto | Cómo lo mitigamos |
|---|---|---|
| El crecimiento del sistema hace insuficiente el monolito | Medio | Medir carga, tiempos de respuesta y tamaño del equipo antes de extraer servicios. |
| La frontera del catálogo cambia y dificulta una extracción futura | Medio | Mantener el módulo de catálogo encapsulado detrás de modelos/controladores bien definidos. |
