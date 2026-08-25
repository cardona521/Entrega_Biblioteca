const express = require('express');
const db = require('./db');

const app = express();
app.use(express.json());
const PORT = process.env.PORT || 8082;

app.get('/estado', (req, res) => {
  res.json({ servicio: 'catalogo-svc', estado: 'ok', hora: new Date().toISOString() });
});

app.get('/libros', (req, res) => {
  const ids = String(req.query.ids || '').trim();
  if (ids) {
    const lista = ids.split(',').map(Number).filter(Number.isInteger).filter((id) => id > 0);
    if (!lista.length) return res.json([]);
    const marcas = lista.map(() => '?').join(',');
    return res.json(db.prepare(`SELECT * FROM libros WHERE id IN (${marcas}) ORDER BY titulo`).all(...lista));
  }
  return res.json(db.prepare('SELECT * FROM libros ORDER BY titulo').all());
});

app.get('/libros/disponibles', (req, res) => {
  res.json(db.prepare('SELECT * FROM libros WHERE disponibles > 0 ORDER BY titulo').all());
});

app.get('/libros/:id', (req, res) => {
  const libro = db.prepare('SELECT * FROM libros WHERE id = ?').get(Number(req.params.id));
  if (!libro) return res.status(404).json({ error: 'LIBRO_NO_EXISTE' });
  return res.json(libro);
});

app.post('/libros', (req, res) => {
  const { titulo, autor, anio, ejemplares } = req.body || {};
  const n = Number(ejemplares);
  const result = db.prepare(`
    INSERT INTO libros (titulo, autor, anio, ejemplares, disponibles)
    VALUES (?, ?, ?, ?, ?)
  `).run(String(titulo || '').trim(), String(autor || '').trim(), Number(anio), n, n);
  return res.status(201).json({ id: result.lastInsertRowid });
});

app.put('/libros/:id', (req, res) => {
  const { titulo, autor, anio } = req.body || {};
  const r = db.prepare('UPDATE libros SET titulo = ?, autor = ?, anio = ? WHERE id = ?')
    .run(String(titulo || '').trim(), String(autor || '').trim(), Number(anio), Number(req.params.id));
  if (!r.changes) return res.status(404).json({ error: 'LIBRO_NO_EXISTE' });
  return res.json({ ok: true });
});

app.delete('/libros/:id', (req, res) => {
  const r = db.prepare('DELETE FROM libros WHERE id = ?').run(Number(req.params.id));
  if (!r.changes) return res.status(404).json({ error: 'LIBRO_NO_EXISTE' });
  return res.json({ ok: true });
});

app.post('/libros/:id/descontar', (req, res) => {
  const id = Number(req.params.id);
  const r = db.prepare(
    'UPDATE libros SET disponibles = disponibles - 1 WHERE id = ? AND disponibles > 0'
  ).run(id);
  if (!r.changes) return res.status(409).json({ ok: false, motivo: 'No quedan ejemplares disponibles de ese libro.' });
  return res.json({ ok: true });
});

app.post('/libros/:id/devolver', (req, res) => {
  const id = Number(req.params.id);
  const r = db.prepare(
    'UPDATE libros SET disponibles = disponibles + 1 WHERE id = ? AND disponibles < ejemplares'
  ).run(id);
  if (!r.changes) return res.status(409).json({ ok: false, motivo: 'No se pudo reponer el ejemplar.' });
  return res.json({ ok: true });
});

app.listen(PORT, () => console.log(`catalogo-svc escuchando en ${PORT}`));
