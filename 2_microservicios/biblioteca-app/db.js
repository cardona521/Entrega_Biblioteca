const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'biblioteca.db');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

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

  CREATE TABLE IF NOT EXISTS prestamos (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    libro_id       INTEGER NOT NULL,
    credencial_id  INTEGER NOT NULL,
    fecha_prestamo TEXT NOT NULL,
    fecha_devuelto TEXT,
    estado         TEXT NOT NULL
    -- No hay FOREIGN KEY hacia libros: esa tabla vive en catalogo-svc.
    -- Tampoco hay FK hacia credenciales en otro servicio en esta variante.
  );
`);

if (db.prepare('SELECT COUNT(*) AS n FROM credenciales').get().n === 0) {
  db.prepare(`
    INSERT INTO credenciales (id, usuario, password_hash, nombre, creado_en)
    VALUES (1, ?, ?, ?, ?)
  `).run('admin', bcrypt.hashSync('Admin123*', 10), 'Administrador', new Date().toISOString());
  console.log('[db] usuario inicial creado: admin / Admin123*');
}

module.exports = db;
