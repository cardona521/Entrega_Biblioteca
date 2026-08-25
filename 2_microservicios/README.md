# Fase 3 — Biblioteca con catalogo-svc

Se extrajo el catálogo de libros a `catalogo-svc`.

- `biblioteca-app`: sesiones, credenciales y préstamos.
- `catalogo-svc`: libros y ejemplares.
- `biblioteca-app` no lee `catalogo.db`.
- `catalogo-svc` no lee `biblioteca.db`.
- La comunicación se hace por HTTP usando `CATALOGO_URL=http://catalogo-svc:8082`.
- El listado de préstamos se recompone en memoria.
- El registro de préstamo utiliza una Saga: descontar ejemplar -> insertar préstamo; si el insert falla, se intenta compensar devolviendo el ejemplar.

## Comandos

```powershell
docker compose up --build -d
docker compose ps
curl http://localhost:8082/estado
curl http://localhost:8080/estado
```

El servicio de catálogo no publica `ports:` intencionalmente; el `curl` externo a 8082 no es requisito de la arquitectura. Para inspeccionarlo desde fuera, se puede añadir temporalmente un puerto, pero la entrega usa la red interna de Compose.

## Prueba de fallo

```powershell
docker compose stop catalogo-svc
docker compose logs -f biblioteca-app
```

Mientras `catalogo-svc` está detenido, las operaciones que necesitan catálogo deben degradar o informar del fallo; la aplicación no debe asumir que una llamada HTTP siempre responde.
