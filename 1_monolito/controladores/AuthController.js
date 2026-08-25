const Credencial = require('../modelos/Credencial');

const AuthController = {
  mostrarLogin(req, res) {
    res.render('auth/login', { valores: {}, errores: [] });
  },

  iniciarSesion(req, res) {
    const usuario = (req.body.usuario || '').trim();
    const password = req.body.password || '';

    const credencial = Credencial.verificar(usuario, password);
    if (!credencial) {
      // El error se pasa como variable de la vista, NO por flash. `res.locals.mensajes`
      // se arma en app.js al ENTRAR la peticion, asi que un flash escrito aqui saldria
      // una pantalla tarde. Mismo patron que LibroController y PrestamoController.
      return res.render('auth/login', {
        valores: { usuario },
        errores: ['Usuario o contraseña incorrectos.'],
      });
    }

    req.session.credencialId = credencial.id;
    req.session.credencialNombre = credencial.nombre;
    req.flash('success', `Bienvenido, ${credencial.nombre}.`);
    return res.redirect('/libros');
  },

  cerrarSesion(req, res) {
    req.session.destroy(() => res.redirect('/login'));
  },
};

module.exports = AuthController;
