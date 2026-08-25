/**
 * Biblioteca CORHUILA — MONOLITO
 *
 * Un solo proceso que sirve las pantallas, atiende las rutas y accede a la
 * única base de datos. Organizado en capas: vistas / controladores / modelos.
 *
 * Este es el punto de partida de la actividad individual del Corte 1.
 * NO trae Dockerfile ni docker-compose.yml a propósito: empaquetarlo es
 * parte de su trabajo.
 *
 * Para correrlo sin Docker:   npm install  &&  npm start
 * Usuario inicial:            admin / Admin123*
 */

const path = require('path');
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');

const { requiereSesion, soloInvitados } = require('./middleware/auth');
const AuthController = require('./controladores/AuthController');
const LibroController = require('./controladores/LibroController');
const PrestamoController = require('./controladores/PrestamoController');

const app = express();
const PORT = process.env.PORT || 8080;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'vistas'));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'biblioteca-academico-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 8 },
}));
app.use(flash());

app.use((req, res, next) => {
  res.locals.mensajes = {
    success: req.flash('success'),
    error: req.flash('error'),
    info: req.flash('info'),
  };
  res.locals.sesion = req.session;
  res.locals.appNombre = 'Biblioteca CORHUILA';
  next();
});

/** Señal de vida. Le va a servir cuando lo meta en un contenedor. */
app.get('/estado', (req, res) => {
  res.json({ servicio: 'biblioteca-monolito', estado: 'ok', hora: new Date().toISOString() });
});

app.get('/', (req, res) => (
  req.session.credencialId ? res.redirect('/libros') : res.redirect('/login')
));

app.get('/login', soloInvitados, AuthController.mostrarLogin);
app.post('/login', soloInvitados, AuthController.iniciarSesion);
app.post('/logout', requiereSesion, AuthController.cerrarSesion);

app.get('/libros', requiereSesion, LibroController.listar);
app.get('/libros/nuevo', requiereSesion, LibroController.mostrarCrear);
app.post('/libros/nuevo', requiereSesion, LibroController.crear);
app.get('/libros/:id/editar', requiereSesion, LibroController.mostrarEditar);
app.post('/libros/:id/editar', requiereSesion, LibroController.actualizar);
app.post('/libros/:id/eliminar', requiereSesion, LibroController.eliminar);

app.get('/prestamos', requiereSesion, PrestamoController.listar);
app.get('/prestamos/nuevo', requiereSesion, PrestamoController.mostrarCrear);
app.post('/prestamos/nuevo', requiereSesion, PrestamoController.crear);
app.post('/prestamos/:id/devolver', requiereSesion, PrestamoController.devolver);

app.listen(PORT, () => {
  console.log(`Biblioteca CORHUILA (monolito) escuchando en http://localhost:${PORT}`);
});
