/** Guardas de sesión. Nada sofisticado: es un ejercicio académico. */

function requiereSesion(req, res, next) {
  if (req.session && req.session.credencialId) return next();
  req.flash('error', 'Inicie sesión para continuar.');
  return res.redirect('/login');
}

function soloInvitados(req, res, next) {
  if (req.session && req.session.credencialId) return res.redirect('/libros');
  return next();
}

module.exports = { requiereSesion, soloInvitados };
