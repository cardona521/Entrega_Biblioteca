/**
 * Base de datos ÚNICA del monolito.
 *
 * Fíjese en esto antes de partir nada: las tres tablas viven en el MISMO
 * archivo. Por eso aquí funcionan los JOIN y por eso una transacción puede
 * cubrir dos tablas a la vez.
 *
 * Las dos cosas se pierden en cuanto un servicio se lleve su tabla a otra
 * base de datos. Ese es el tema de la actividad.
 */

const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'biblioteca.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new Database(DB_PATH);
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS credenciales (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario       TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    nombre        TEXT NOT NULL,
    creado_en     TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS libros (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo       TEXT NOT NULL,
    autor        TEXT NOT NULL,
    anio         INTEGER NOT NULL,
    ejemplares   INTEGER NOT NULL,
    disponibles  INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS prestamos (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    libro_id       INTEGER NOT NULL,
    credencial_id  INTEGER NOT NULL,
    fecha_prestamo TEXT NOT NULL,
    fecha_devuelto TEXT,
    estado         TEXT NOT NULL,
    FOREIGN KEY (libro_id)      REFERENCES libros(id),
    FOREIGN KEY (credencial_id) REFERENCES credenciales(id)
  );
`);

/**
 * Semilla inicial. Se ejecuta solo la primera vez.
 * Usuario: admin   Contraseña: Admin123*
 */
function sembrar() {
  const hayUsuarios = db.prepare('SELECT COUNT(*) AS n FROM credenciales').get().n;
  if (hayUsuarios === 0) {
    db.prepare(`
      INSERT INTO credenciales (usuario, password_hash, nombre, creado_en)
      VALUES (?, ?, ?, ?)
    `).run('admin', bcrypt.hashSync('Admin123*', 10), 'Administrador', new Date().toISOString());
    console.log('[db] usuario inicial creado: admin / Admin123*');
  }

  const hayLibros = db.prepare('SELECT COUNT(*) AS n FROM libros').get().n;
  if (hayLibros === 0) {
    const insertar = db.prepare(`
      INSERT INTO libros (titulo, autor, anio, ejemplares, disponibles)
      VALUES (?, ?, ?, ?, ?)
    `);
    const catalogo = [
      ['Cien años de soledad', 'Gabriel García Márquez', 1967, 3, 3],
      ['El coronel no tiene quien le escriba', 'Gabriel García Márquez', 1961, 2, 2],
      ['La vorágine', 'José Eustasio Rivera', 1924, 2, 2],
      ['Delirio', 'Laura Restrepo', 2004, 1, 1],
      ['El olvido que seremos', 'Héctor Abad Faciolince', 2006, 2, 2],
    ];
    const enLote = db.transaction((filas) => filas.forEach((f) => insertar.run(...f)));
    enLote(catalogo);
    console.log('[db] catálogo inicial creado: %d libros', catalogo.length);
  }
}

sembrar();

module.exports = db;
