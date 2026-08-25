const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(path.join(DATA_DIR, 'catalogo.db'));
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS libros (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo       TEXT NOT NULL,
    autor        TEXT NOT NULL,
    anio         INTEGER NOT NULL,
    ejemplares   INTEGER NOT NULL,
    disponibles  INTEGER NOT NULL
  );
`);

if (db.prepare('SELECT COUNT(*) AS n FROM libros').get().n === 0) {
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
  const seed = db.transaction((rows) => rows.forEach((row) => insertar.run(...row)));
  seed(catalogo);
  console.log('[db] catálogo inicial creado: %d libros', catalogo.length);
}

module.exports = db;
