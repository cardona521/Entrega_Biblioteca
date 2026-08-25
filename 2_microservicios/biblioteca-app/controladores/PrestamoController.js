const Libro = require('../modelos/Libro');
const Prestamo = require('../modelos/Prestamo');

const PrestamoController = {
  async listar(req, res) {
    try { return res.render('prestamos/listado', { prestamos: await Prestamo.listar() }); }
    catch (e) { req.flash('error', 'El servicio de catálogo no responde.'); return res.redirect('/prestamos'); }
  },

  async mostrarCrear(req, res) {
    try { return res.render('prestamos/formulario', { libros: await Libro.disponibles(), errores: [] }); }
    catch (e) { return res.render('prestamos/formulario', { libros: [], errores: ['El servicio de catálogo no responde.'] }); }
  },

  async crear(req, res) {
    const libroId = Number(req.body.libro_id);
    if (!libroId) return res.render('prestamos/formulario', { libros: await Libro.disponibles(), errores: ['Seleccione un libro.'] });

    const r = await Prestamo.registrar({ libroId, credencialId: req.session.credencialId });
    if (!r.ok) {
      let libros = [];
      try { libros = await Libro.disponibles(); } catch (_) {}
      return res.render('prestamos/formulario', { libros, errores: [r.motivo] });
    }

    req.flash('success', 'Préstamo registrado.');
    return res.redirect('/prestamos');
  },

  async devolver(req, res) {
    const r = await Prestamo.devolver(Number(req.params.id));
    if (!r.ok) req.flash('error', r.motivo);
    else req.flash('success', 'Devolución registrada.');
    return res.redirect('/prestamos');
  },
};

module.exports = PrestamoController;
