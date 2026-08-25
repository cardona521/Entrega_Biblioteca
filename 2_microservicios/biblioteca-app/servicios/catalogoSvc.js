const CATALOGO_URL = process.env.CATALOGO_URL || 'http://catalogo-svc:8082';

async function pedir(ruta, opciones = {}, msTimeout = 3000) {
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), msTimeout);
  try {
    return await fetch(CATALOGO_URL + ruta, { ...opciones, signal: control.signal });
  } finally {
    clearTimeout(reloj);
  }
}

async function todos() {
  const r = await pedir('/libros');
  if (!r.ok) throw new Error(`catalogo ${r.status}`);
  return r.json();
}

async function porId(id) {
  const r = await pedir('/libros/' + encodeURIComponent(id));
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`catalogo ${r.status}`);
  return r.json();
}

async function disponibles() {
  const r = await pedir('/libros/disponibles');
  if (!r.ok) throw new Error(`catalogo ${r.status}`);
  return r.json();
}

async function porIds(ids) {
  const unicos = [...new Set(ids)].filter(Boolean);
  if (!unicos.length) return [];
  const r = await pedir('/libros?ids=' + unicos.join(','));
  if (!r.ok) throw new Error(`catalogo ${r.status}`);
  return r.json();
}

async function crear(datos) {
  const r = await pedir('/libros', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos),
  });
  if (!r.ok) throw new Error(`catalogo ${r.status}`);
  return r.json();
}

async function actualizar(id, datos) {
  const r = await pedir('/libros/' + encodeURIComponent(id), {
    method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(datos),
  });
  if (!r.ok) throw new Error(`catalogo ${r.status}`);
  return r.json();
}

async function eliminar(id) {
  const r = await pedir('/libros/' + encodeURIComponent(id), { method: 'DELETE' });
  if (!r.ok) throw new Error(`catalogo ${r.status}`);
  return r.json();
}

async function descontarEjemplar(id) {
  try {
    const r = await pedir('/libros/' + encodeURIComponent(id) + '/descontar', { method: 'POST' });
    if (r.status === 409) return { ok: false, motivo: (await r.json()).motivo };
    if (!r.ok) throw new Error(`catalogo ${r.status}`);
    return { ok: true };
  } catch (e) {
    console.error('[catalogoSvc] no responde:', e.message);
    return { ok: false, motivo: 'El servicio de catálogo no responde.' };
  }
}

async function devolverEjemplar(id) {
  try {
    const r = await pedir('/libros/' + encodeURIComponent(id) + '/devolver', { method: 'POST' });
    if (!r.ok) throw new Error(`catalogo ${r.status}`);
    return { ok: true };
  } catch (e) {
    console.error('[catalogoSvc] compensación no responde:', e.message);
    return { ok: false, motivo: 'No fue posible ejecutar la compensación del ejemplar.' };
  }
}

module.exports = { todos, porId, disponibles, porIds, crear, actualizar, eliminar, descontarEjemplar, devolverEjemplar };
