const db = require('../db');
const catalogoSvc = require('../servicios/catalogoSvc');

const Prestamo = {
  async listar() {
    const prestamos = db.prepare(`
      SELECT id, fecha_prestamo, fecha_devuelto, estado, libro_id, credencial_id
      FROM prestamos
      ORDER BY id DESC
    `).all();
    const libros = await catalogoSvc.porIds(prestamos.map((p) => p.libro_id));
    const mapa = new Map(libros.map((l) => [l.id, l]));
    return prestamos.map((p) => ({
      ...p,
      libro_titulo: mapa.get(p.libro_id)?.titulo || '(no disponible)',
      libro_autor: mapa.get(p.libro_id)?.autor || '(no disponible)',
      solicitante: db.prepare('SELECT nombre FROM credenciales WHERE id = ?').get(p.credencial_id)?.nombre || '(no disponible)',
    }));
  },

  porId(id) {
    return db.prepare('SELECT * FROM prestamos WHERE id = ?').get(id);
  },

  async registrar({ libroId, credencialId }) {
    // SAGA: primero reserva/descuenta en el servicio de catálogo.
    const descontado = await catalogoSvc.descontarEjemplar(libroId);
    if (!descontado.ok) return { ok: false, motivo: descontado.motivo };

    try {
      db.prepare(`
        INSERT INTO prestamos (libro_id, credencial_id, fecha_prestamo, fecha_devuelto, estado)
        VALUES (?, ?, ?, NULL, 'prestado')
      `).run(libroId, credencialId, new Date().toISOString());
      return { ok: true };
    } catch (e) {
      // Compensación: si el insert local falla, se devuelve el ejemplar al catálogo.
      const compensacion = await catalogoSvc.devolverEjemplar(libroId);
      if (!compensacion.ok) {
        console.error('[saga] INCONSISTENCIA: préstamo no insertado y compensación fallida:', e.message);
        return { ok: false, motivo: 'La operación quedó inconsistente. Revise los logs y ejecute conciliación.' };
      }
      throw e;
    }
  },

  async devolver(id) {
    const fila = Prestamo.porId(id);
    if (!fila) return { ok: false, motivo: 'El préstamo no existe.' };
    if (fila.estado === 'devuelto') return { ok: false, motivo: 'Ese préstamo ya fue devuelto.' };

    const actualizado = db.prepare(`
      UPDATE prestamos SET estado = 'devuelto', fecha_devuelto = ? WHERE id = ?
    `).run(new Date().toISOString(), id);
    if (!actualizado.changes) return { ok: false, motivo: 'No se pudo actualizar el préstamo.' };

    const repuesto = await catalogoSvc.devolverEjemplar(fila.libro_id);
    if (!repuesto.ok) {
      // Compensación de la devolución: volver a dejar el préstamo como prestado.
      db.prepare("UPDATE prestamos SET estado = 'prestado', fecha_devuelto = NULL WHERE id = ?").run(id);
      return { ok: false, motivo: 'No se pudo devolver el ejemplar al catálogo; la devolución fue compensada.' };
    }
    return { ok: true };
  },
};

module.exports = Prestamo;
