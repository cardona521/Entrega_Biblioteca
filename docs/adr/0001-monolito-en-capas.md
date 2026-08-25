# ADR-0001 — Mantener la Biblioteca como un monolito en capas

- **Estado:** Aceptada
- **Fecha:** 2026-08-20
- **Decisores:** Estudiante — Arquitectura de Software
- **Relacionados:** ADR-0002, ADR-0003

## Contexto

La Biblioteca atiende un caso académico acotado: login, catálogo y préstamos.
La usan pocos usuarios simultáneos y la mantiene una sola persona. El atributo
de calidad que manda hoy es la **mantenibilidad** por parte de un equipo de una
persona, no la escalabilidad. Las tres tablas viven en un único archivo SQLite,
lo que permite consultas con JOIN y transacciones entre tablas sin escribir
código de coordinación.

## Decisión

Se mantiene un único proceso desplegable, organizado internamente en capas
(vistas / controladores / modelos), con una sola base de datos.

## Alternativas consideradas

### Alternativa A — Microservicios desde el inicio

- **A favor:** permitiría separar responsabilidades y escalar servicios de forma independiente.
- **En contra:** multiplica despliegues y obliga a resolver consistencia distribuida.
- **Por qué se descartó:** no existe hoy un problema de escala que justifique esos costos.

### Alternativa B — Monolito sin capas, todo en app.js

- **A favor:** menor estructura inicial.
- **En contra:** cualquier cambio obliga a leer el archivo completo y desaparece la frontera entre pantallas y datos.
- **Por qué se descartó:** perjudica la mantenibilidad a medida que crece el código.

## Consecuencias

**Positivas**

- Un solo despliegue.
- El JOIN de préstamos y la transacción de registro los resuelve SQLite.
- Depurar es revisar un solo proceso y un solo log.

**Negativas**

- No se puede escalar solo el catálogo.
- Un error en cualquier módulo puede tumbar todo el sistema.
- El equipo queda ligado al mismo proceso, lenguaje y versión de Node.

**Neutras**

- La separación lógica por capas continúa siendo necesaria aunque no haya microservicios.

## Riesgos

| Riesgo | Impacto | Cómo lo mitigamos |
|---|---|---|
| El monolito crece sin control y se mezclan las capas | Medio | Revisar que los controladores no consulten SQLite directamente y mantener responsabilidades en modelos. |
