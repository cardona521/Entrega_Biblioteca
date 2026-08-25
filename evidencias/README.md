# Evidencias pendientes de captura

Estas capturas deben hacerse en el computador donde se ejecuta Docker Desktop.
No se incluyen capturas inventadas.

## Fase 1
1. `docker compose up --build -d`
2. `docker compose ps`
3. Navegador en `http://localhost:8080` con login.
4. Libro de prueba y préstamo.
5. Estado antes de `docker compose down`.
6. Estado después de `docker compose up -d` demostrando persistencia.

## Fase 3
1. `docker compose up --build -d`
2. `docker compose ps`
3. `http://localhost:8080` funcionando.
4. `docker compose exec biblioteca-app ls /datos` → `biblioteca.db`
5. `docker compose exec catalogo-svc ls /datos` → `catalogo.db`
6. Listado de préstamos con nombre y datos del libro.
7. `docker compose stop catalogo-svc`.
8. Comportamiento de la aplicación con el servicio caído.
9. `docker compose logs -f biblioteca-app`.
10. `docker compose start catalogo-svc` y recuperación.
