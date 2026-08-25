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
  async listar(req, res) {
    try { return res.render('libros/listado', { libros: await Libro.todos() }); }
    catch (e) { req.flash('error', 'El servicio de catálogo no responde.'); return res.redirect('/libros'); }
  },

  mostrarCrear(req, res) {
    return res.render('libros/formulario', { modo: 'crear', libro: {}, errores: [] });
  },

  async crear(req, res) {
    const errores = validar(req.body, true);
    if (errores.length) return res.render('libros/formulario', { modo: 'crear', libro: req.body, errores });
    try {
      await Libro.crear(req.body);
      req.flash('success', 'Libro agregado al catálogo.');
    } catch (e) { req.flash('error', 'No fue posible crear el libro: ' + e.message); }
    return res.redirect('/libros');
  },

  async mostrarEditar(req, res) {
    try {
      const libro = await Libro.porId(req.params.id);
      if (!libro) { req.flash('error', 'Ese libro no existe.'); return res.redirect('/libros'); }
      return res.render('libros/formulario', { modo: 'editar', libro, errores: [] });
    } catch (e) { req.flash('error', 'El servicio de catálogo no responde.'); return res.redirect('/libros'); }
  },

  async actualizar(req, res) {
    const errores = validar(req.body, false);
    if (errores.length) return res.render('libros/formulario', { modo: 'editar', libro: { ...req.body, id: req.params.id }, errores });
    try { await Libro.actualizar(req.params.id, req.body); req.flash('success', 'Libro actualizado.'); }
    catch (e) { req.flash('error', 'No fue posible actualizar el libro.'); }
    return res.redirect('/libros');
  },

  async eliminar(req, res) {
    try { await Libro.eliminar(req.params.id); req.flash('success', 'Libro eliminado del catálogo.'); }
    catch (e) { req.flash('error', 'No se puede eliminar: el servicio de catálogo rechazó la operación.'); }
    return res.redirect('/libros');
  },
};

module.exports = LibroController;
