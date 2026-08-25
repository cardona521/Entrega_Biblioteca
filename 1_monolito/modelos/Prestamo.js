/**
 * Modelo de préstamos. Aquí está el corazón de la actividad.
 *
 * Dos cosas de este archivo SOLO funcionan porque todo vive en una única
 * base de datos:
 *
 *   1. El JOIN de `listar()`, que trae el título del libro y el nombre de
 *      quien lo pidió en una sola consulta.
 *
 *   2. La TRANSACCIÓN de `registrar()`, que escribe el préstamo y descuenta
 *      el ejemplar como una sola operación indivisible. Si algo falla en
 *      medio, SQLite deshace las dos cosas sin que haya que programar nada.
 *
 * Cuando el catálogo se convierta en un microservicio, las dos desaparecen.
 * Ese es el problema que sus ADR tienen que reconocer y resolver.
 */

const db = require('../db');
const Libro = require('./Libro');

const Prestamo = {
  /** Listado con JOIN: imposible de hacer así entre dos bases de datos. */
  listar() {
    return db.prepare(`
      SELECT p.id,
             p.fecha_prestamo,
             p.fecha_devuelto,
             p.estado,
             l.titulo   AS libro_titulo,
             l.autor    AS libro_autor,
             c.nombre   AS solicitante
      FROM prestamos p
      JOIN libros       l ON l.id = p.libro_id
      JOIN credenciales c ON c.id = p.credencial_id
      ORDER BY p.id DESC
    `).all();
  },

  porId(id) {
    return db.prepare('SELECT * FROM prestamos WHERE id = ?').get(id);
  },

  /**
   * Registra un préstamo: inserta la fila Y descuenta el ejemplar.
   * Las dos operaciones van dentro de una transacción: o pasan las dos, o
   * no pasa ninguna.
   */
  registrar({ libroId, credencialId }) {
    const enTransaccion = db.transaction(() => {
      const hayEjemplar = Libro.descontarEjemplar(libroId);
      if (!hayEjemplar) {
        throw new Error('SIN_EJEMPLARES');
      }
      db.prepare(`
        INSERT INTO prestamos (libro_id, credencial_id, fecha_prestamo, fecha_devuelto, estado)
        VALUES (?, ?, ?, NULL, 'prestado')
      `).run(libroId, credencialId, new Date().toISOString());
    });

    try {
      enTransaccion();
      return { ok: true };
    } catch (e) {
      if (e.message === 'SIN_EJEMPLARES') {
        return { ok: false, motivo: 'No quedan ejemplares disponibles de ese libro.' };
      }
      throw e;
    }
  },

  /** Devolución: marca el préstamo y repone el ejemplar. También en transacción. */
  devolver(id) {
    const fila = Prestamo.porId(id);
    if (!fila) return { ok: false, motivo: 'El préstamo no existe.' };
    if (fila.estado === 'devuelto') return { ok: false, motivo: 'Ese préstamo ya fue devuelto.' };

    const enTransaccion = db.transaction(() => {
      db.prepare(`
        UPDATE prestamos SET estado = 'devuelto', fecha_devuelto = ? WHERE id = ?
      `).run(new Date().toISOString(), id);
      Libro.devolverEjemplar(fila.libro_id);
    });

    enTransaccion();
    return { ok: true };
  },
};

module.exports = Prestamo;
