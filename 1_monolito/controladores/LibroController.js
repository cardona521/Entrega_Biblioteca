const Libro = require('../modelos/Libro');

function validar({ titulo, autor, anio, ejemplares }, exigeEjemplares) {
  const errores = [];
  if (!titulo || !titulo.trim()) errores.push('El título es obligatorio.');
  if (!autor || !autor.trim()) errores.push('El autor es obligatorio.');
  const a = Number(anio);
  if (!a || a < 1400 || a > 2100) errores.push('El año debe estar entre 1400 y 2100.');
  if (exigeEjemplares) {
    const e = Number(ejemplares);
    if (!Number.isInteger(e) || e < 1 || e > 50) errores.push('Los ejemplares deben ser un número entre 1 y 50.');
  }
  return errores;
}

const LibroController = {
  listar(req, res) {
    res.render('libros/listado', { libros: Libro.todos() });
  },

  mostrarCrear(req, res) {
    res.render('libros/formulario', { modo: 'crear', libro: {}, errores: [] });
  },

  crear(req, res) {
    const errores = validar(req.body, true);
    if (errores.length) {
      return res.render('libros/formulario', { modo: 'crear', libro: req.body, errores });
    }
    Libro.crear(req.body);
    req.flash('success', 'Libro agregado al catálogo.');
    return res.redirect('/libros');
  },

  mostrarEditar(req, res) {
    const libro = Libro.porId(req.params.id);
    if (!libro) {
      req.flash('error', 'Ese libro no existe.');
      return res.redirect('/libros');
    }
    return res.render('libros/formulario', { modo: 'editar', libro, errores: [] });
  },

  actualizar(req, res) {
    const errores = validar(req.body, false);
    if (errores.length) {
      return res.render('libros/formulario', {
        modo: 'editar', libro: { ...req.body, id: req.params.id }, errores,
      });
    }
    Libro.actualizar(req.params.id, req.body);
    req.flash('success', 'Libro actualizado.');
    return res.redirect('/libros');
  },

  eliminar(req, res) {
    try {
      Libro.eliminar(req.params.id);
      req.flash('success', 'Libro eliminado del catálogo.');
    } catch (e) {
      // La llave foránea impide borrar un libro que tiene préstamos.
      req.flash('error', 'No se puede eliminar: ese libro tiene préstamos registrados.');
    }
    return res.redirect('/libros');
  },
};

module.exports = LibroController;
