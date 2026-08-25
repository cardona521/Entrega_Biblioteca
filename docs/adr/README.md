# Índice de ADR — Biblioteca CORHUILA

| ADR | Decisión | Estado |
|---|---|---|
| [0001 — Mantener la Biblioteca como un monolito en capas](./0001-monolito-en-capas.md) | Mantener un proceso y una base, organizado en capas. | Aceptada |
| [0002 — Rechazar microservicios como arquitectura base](./0002-rechazar-microservicios-como-arquitectura-base.md) | No adoptar microservicios hoy; la extracción queda como PoC académica. | Rechazada |
| [0003 — Separar el catálogo y coordinar la consistencia con Saga](./0003-separar-catalogo-y-coordinar-consistencia.md) | Separar libros en `catalogo-svc` y coordinar préstamos con HTTP + Saga. | Propuesta |
