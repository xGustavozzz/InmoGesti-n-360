/**
 * Descarga fotografías reales de inmuebles a backend/uploads/inmuebles/.
 * Verifica cada archivo: estado 200, tipo imagen, tamaño razonable y cabecera
 * JPEG válida. Las que fallen se descartan y se reparten las que sí sirven.
 *
 * Uso: node descargar-fotos.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DESTINO = path.resolve(import.meta.dirname, '..', '..', 'backend', 'uploads', 'inmuebles');

// Candidatas de Unsplash por tipo de inmueble. Se verifican antes de usarse.
const CANDIDATAS = {
  Casa: [
    'photo-1568605114967-8130f3a36994', 'photo-1570129477492-45c003edd2be',
    'photo-1484154218962-a197022b5858', 'photo-1512917774080-9991f1c4c750',
    'photo-1449844908441-8829872d2607', 'photo-1518780664697-55e3ad937233',
    'photo-1600596542815-ffad4c1539a9', 'photo-1600585154340-be6161a56a0c',
  ],
  Departamento: [
    'photo-1502672260266-1c1ef2d93688', 'photo-1522708323590-d24dbb6b0267',
    'photo-1560448204-e02f11c3d0e2', 'photo-1493809842364-78817add7ffb',
    'photo-1484154218962-a197022b5858', 'photo-1586023492125-27b2c045efd7',
  ],
  Villa: [
    'photo-1613490493576-7fde63acd811', 'photo-1600047509807-ba8f99d2cdde',
    'photo-1580587771525-78b9dba3b914', 'photo-1512917774080-9991f1c4c750',
    'photo-1600607687939-ce8a6c25118c',
  ],
  Local: [
    'photo-1441986300917-64674bd600d8', 'photo-1604719312566-8912e9227c6a',
    'photo-1555529669-e69e7aa0ba9a', 'photo-1567521464027-f127ff144326',
  ],
  Oficina: [
    'photo-1497366754035-f200968a6e72', 'photo-1497366811353-6870744d04b2',
    'photo-1524758631624-e2822e304c36', 'photo-1521737604893-d14cc237f11d',
  ],
};

const url = (id) => `https://images.unsplash.com/${id}?w=1200&h=900&fit=crop&q=75`;

/** Descarga y valida: debe ser un JPEG real y no una página de error. */
async function bajar(id) {
  try {
    const respuesta = await fetch(url(id), { signal: AbortSignal.timeout(15_000) });
    if (!respuesta.ok) return null;
    if (!(respuesta.headers.get('content-type') ?? '').startsWith('image/')) return null;

    const datos = Buffer.from(await respuesta.arrayBuffer());
    if (datos.length < 10_000) return null;
    // Cabecera JPEG: FF D8 FF
    if (datos[0] !== 0xff || datos[1] !== 0xd8 || datos[2] !== 0xff) return null;
    return datos;
  } catch {
    return null;
  }
}

await mkdir(DESTINO, { recursive: true });

console.log('Descargando y verificando...');
const validas = {};
for (const [tipo, ids] of Object.entries(CANDIDATAS)) {
  const resultados = await Promise.all(ids.map(bajar));
  validas[tipo] = resultados.filter(Boolean);
  console.log(`  ${tipo.padEnd(13)} ${validas[tipo].length}/${ids.length} verificadas`);
}

const total = Object.values(validas).reduce((s, v) => s + v.length, 0);
if (total === 0) {
  console.error('ERROR: ninguna imagen se pudo descargar. ¿Hay conexión a internet?');
  process.exit(1);
}

// Reparto: cada inmueble recibe dos fotos de su tipo, rotando la lista.
const INMUEBLES = JSON.parse(process.env.INMUEBLES ?? '[]');
let escritas = 0;
for (const { referencia, tipo } of INMUEBLES) {
  const fotos = validas[tipo]?.length ? validas[tipo] : Object.values(validas).flat();
  const base = referencia.toLowerCase();
  const indice = Number(referencia.slice(4)) - 1;

  for (let n = 0; n < 2; n += 1) {
    const foto = fotos[(indice * 2 + n) % fotos.length];
    await writeFile(path.join(DESTINO, `${base}-${n + 1}.jpg`), foto);
    escritas += 1;
  }
}

console.log(`\n${escritas} archivos escritos en uploads/inmuebles/`);
