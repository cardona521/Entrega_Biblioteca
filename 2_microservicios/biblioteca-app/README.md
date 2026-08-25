# Biblioteca CORHUILA — monolito

Punto de partida de la **actividad individual del Corte 1** de Arquitectura de Software.

Es un sistema completo y funcionando: login, catálogo de libros y préstamos. Está
organizado en capas —vistas, controladores, modelos— y todo corre en **un solo
proceso**, contra **una sola base de datos**.

> **Este proyecto NO trae `Dockerfile` ni `docker-compose.yml`. Es a propósito:
> empaquetarlo es la primera parte de su trabajo.**

## Cómo ejecutarlo sin Docker

```bash
npm install
npm start
```

Abra <http://localhost:8080>

- Usuario: `admin`
- Contraseña: `Admin123*`

La base de datos se crea sola la primera vez, en `data/biblioteca.db`, junto con
cinco libros de ejemplo.

## Qué hay adentro

```
Biblioteca_Monolito/
├── app.js                    rutas y arranque
├── db.js                     esquema de las 3 tablas + semilla
├── middleware/auth.js        guardas de sesión
├── modelos/                  Credencial · Libro · Prestamo
├── controladores/            Auth · Libro · Prestamo
├── vistas/                   EJS
└── public/css/app.css        estilos
```

| Ruta | Qué hace |
|---|---|
| `GET /login` · `POST /login` | Autenticación con bcrypt |
| `GET /libros` | Catálogo, con ejemplares disponibles |
| `GET/POST /libros/nuevo` | Agregar libro |
| `GET/POST /libros/:id/editar` | Editar libro |
| `POST /libros/:id/eliminar` | Eliminar (falla si tiene préstamos) |
| `GET /prestamos` | Listado de préstamos |
| `GET/POST /prestamos/nuevo` | Registrar préstamo |
| `POST /prestamos/:id/devolver` | Registrar devolución |
| `GET /estado` | Señal de vida en JSON |

## Variables de entorno

| Variable | Para qué | Valor por defecto |
|---|---|---|
| `PORT` | Puerto de escucha | `8080` |
| `DATA_DIR` | Carpeta de la base de datos | `./data` |
| `SESSION_SECRET` | Secreto de la sesión | valor académico |

Las tres ya están leídas desde el código. Le van a hacer falta cuando lo meta en
un contenedor: úselas, no cambie el código.

## Los dos puntos que debe mirar antes de partir nada

**1. El JOIN.** En `modelos/Prestamo.js`, el método `listar()` une las tres tablas
en una sola consulta para mostrar el título del libro y el nombre del solicitante.
Eso solo es posible porque las tres viven en el mismo archivo de base de datos.

**2. La transacción.** En ese mismo archivo, `registrar()` inserta el préstamo y
descuenta un ejemplar del catálogo **dentro de una transacción**. Si algo falla en
medio, SQLite deshace las dos cosas sin que haya que programar nada.

Cuando el catálogo se convierta en un servicio aparte, con su propia base de datos,
las dos cosas dejan de funcionar. Reconocerlo y decidir qué hacer al respecto es el
centro de la actividad.

### Y un tercero, que no avisa: las llaves foráneas

En `db.js`, la tabla `prestamos` declara `FOREIGN KEY` hacia `libros` y hacia
`credenciales`, y la base arranca con `PRAGMA foreign_keys = ON`.

El JOIN y la transacción fallan de forma **visible**: una pantalla queda vacía, una
operación se deshace. La llave foránea no: en cuanto la tabla referenciada se vaya a
otra base de datos, **cada intento de registrar un préstamo revienta** con un
`SQLITE_CONSTRAINT_FOREIGNKEY`, un error que no explica nada.

Una restricción de integridad solo puede vivir dentro de una misma base de datos. Al
extraer el servicio hay que quitar la `FOREIGN KEY` que quedó apuntando al vacío, y
asumir que esa integridad ahora es responsabilidad de su código. Dígalo en el ADR.

## Lo que se espera de usted

Está en la guía de la actividad (`Guia_Actividad_Individual_Monolito_a_Microservicios.docx`),
pero en resumen: **dockerizar** este monolito, **documentar** con ADR la decisión de
partirlo, y **extraer al menos un servicio** de verdad.
