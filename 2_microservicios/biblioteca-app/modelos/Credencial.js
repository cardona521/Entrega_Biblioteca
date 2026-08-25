/**
 * Modelo de credenciales: usuario, contraseña y nombre para mostrar.
 *
 * Candidato natural a convertirse en el primer microservicio (auth-svc):
 * su frontera es muy limpia. Nadie más escribe en esta tabla.
 */

const bcrypt = require('bcryptjs');
const db = require('../db');

const Credencial = {
  porUsuario(usuario) {
    return db.prepare('SELECT * FROM credenciales WHERE usuario = ?').get(usuario);
  },

  porId(id) {
    return db.prepare('SELECT id, usuario, nombre, creado_en FROM credenciales WHERE id = ?').get(id);
  },

  /** Devuelve la credencial si la contraseña es correcta; si no, null. */
  verificar(usuario, password) {
    const fila = Credencial.porUsuario(usuario);
    if (!fila) return null;
    return bcrypt.compareSync(password, fila.password_hash) ? fila : null;
  },
};

module.exports = Credencial;
