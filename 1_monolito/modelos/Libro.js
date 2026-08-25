/**
 * Modelo del catálogo de libros.
 *
 * Es el otro candidato claro a microservicio (catalogo-svc): se consulta
 * mucho y se escribe poco.
 *
 * Ojo con `descontarEjemplar` y `devolverEjemplar`: hoy los llama el modelo
 * de préstamos DENTRO de la misma transacción. Si el catálogo se va a otro
 * servicio, esas dos líneas dejan de ser una llamada a función y pasan a ser
 * una llamada por HTTP a otro proceso, que puede fallar.
 */

const db = require('../db');

const Libro = {
  todos() {
    return db.prepare('SELECT * FROM libros ORDER BY titulo').all();
  },

  porId(id) {
    return db.prepare('SELECT * FROM libros WHERE id = ?').get(id);
  },

  disponibles() {
    return db.prepare('SELECT * FROM libros WHERE disponibles > 0 ORDER BY titulo').all();
  },

  crear({ titulo, autor, anio, ejemplares }) {
    const n = Number(ejemplares);
    return db.prepare(`
      INSERT INTO libros (titulo, autor, anio, ejemplares, disponibles)
      VALUES (?, ?, ?, ?, ?)
    `).run(titulo.trim(), autor.trim(), Number(anio), n, n);
  },

  actualizar(id, { titulo, autor, anio }) {
    return db.prepare(`
      UPDATE libros SET titulo = ?, autor = ?, anio = ? WHERE id = ?
    `).run(titulo.trim(), autor.trim(), Number(anio), id);
  },

  eliminar(id) {
    return db.prepare('DELETE FROM libros WHERE id = ?').run(id);
  },

  /** Baja en uno los ejemplares disponibles. Devuelve false si ya no hay. */
  descontarEjemplar(id) {
    const r = db.prepare(
      'UPDATE libros SET disponibles = disponibles - 1 WHERE id = ? AND disponibles > 0'
    ).run(id);
    return r.changes === 1;
  },

  /** Sube en uno los ejemplares disponibles, sin pasarse del total. */
  devolverEjemplar(id) {
    const r = db.prepare(
      'UPDATE libros SET disponibles = disponibles + 1 WHERE id = ? AND disponibles < ejemplares'
    ).run(id);
    return r.changes === 1;
  },
};

module.exports = Libro;
