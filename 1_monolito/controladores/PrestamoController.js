const Libro = require('../modelos/Libro');
const Prestamo = require('../modelos/Prestamo');

const PrestamoController = {
  listar(req, res) {
    res.render('prestamos/listado', { prestamos: Prestamo.listar() });
  },

  mostrarCrear(req, res) {
    res.render('prestamos/formulario', { libros: Libro.disponibles(), errores: [] });
  },

  crear(req, res) {
    const libroId = Number(req.body.libro_id);
    if (!libroId) {
      return res.render('prestamos/formulario', {
        libros: Libro.disponibles(), errores: ['Seleccione un libro.'],
      });
    }

    const r = Prestamo.registrar({ libroId, credencialId: req.session.credencialId });
    if (!r.ok) {
      return res.render('prestamos/formulario', {
        libros: Libro.disponibles(), errores: [r.motivo],
      });
    }

    req.flash('success', 'Préstamo registrado.');
    return res.redirect('/prestamos');
  },

  devolver(req, res) {
    const r = Prestamo.devolver(Number(req.params.id));
    if (!r.ok) req.flash('error', r.motivo);
    else req.flash('success', 'Devolución registrada.');
    return res.redirect('/prestamos');
  },
};

module.exports = PrestamoController;
