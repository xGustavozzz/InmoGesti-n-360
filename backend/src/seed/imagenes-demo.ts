import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { DIRECTORIO_SUBIDAS } from '../inmuebles/imagenes.config.js';
import { TipoInmueble } from '../comun/tipos.js';

/** Paleta por tipo de inmueble, para que la galería se distinga de un vistazo. */
const PALETA: Record<TipoInmueble, [string, string]> = {
  [TipoInmueble.CASA]: ['#1f6f54', '#0f3d2e'],
  [TipoInmueble.DEPARTAMENTO]: ['#28577f', '#15314a'],
  [TipoInmueble.VILLA]: ['#8a5a22', '#4d3112'],
  [TipoInmueble.LOCAL]: ['#7a2f46', '#431825'],
  [TipoInmueble.OFICINA]: ['#45506b', '#262c3d'],
};

const escapar = (texto: string) =>
  texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Los datos de demostración no incluyen fotografías reales, así que el seed
 * genera un marcador de posición por imagen. Son SVG: pesan poco, los sirve el
 * mismo backend y dejan ver la referencia del inmueble en el catálogo.
 */
function construirSvg(
  referencia: string, tipo: TipoInmueble, ciudad: string, indice: number,
): string {
  const [claro, oscuro] = PALETA[tipo];
  const etiqueta = indice === 0 ? 'Fotografía principal' : `Vista ${indice + 1}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600" role="img" aria-label="${escapar(referencia)}">
  <defs>
    <linearGradient id="f" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${claro}"/>
      <stop offset="1" stop-color="${oscuro}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#f)"/>
  <g fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2">
    <path d="M120 420 L120 250 L400 120 L680 250 L680 420 Z"/>
    <path d="M120 420 L680 420"/>
    <path d="M330 420 L330 300 L470 300 L470 420"/>
    <path d="M400 300 L400 420"/>
  </g>
  <text x="400" y="492" text-anchor="middle" font-family="Georgia, serif" font-size="62" font-weight="bold" fill="#ffffff">${escapar(referencia)}</text>
  <text x="400" y="534" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#ffffff" fill-opacity="0.85">${escapar(tipo)} · ${escapar(ciudad)}</text>
  <text x="400" y="566" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="18" fill="#ffffff" fill-opacity="0.6">${escapar(etiqueta)}</text>
</svg>`;
}

export interface ImagenGenerada {
  nombreArchivo: string;
  esPrincipal: boolean;
  orden: number;
}

/** Escribe las imágenes de un inmueble en la carpeta de subidas. */
export async function generarImagenes(
  referencia: string, tipo: TipoInmueble, ciudad: string, cantidad = 2,
): Promise<ImagenGenerada[]> {
  await mkdir(DIRECTORIO_SUBIDAS, { recursive: true });

  const generadas: ImagenGenerada[] = [];
  for (let indice = 0; indice < cantidad; indice += 1) {
    const base = `${referencia.toLowerCase()}-${indice + 1}`;

    // Si ya hay una fotografía real descargada para este inmueble se reutiliza;
    // el marcador SVG es solo el respaldo para cuando no la hay.
    const foto = `${base}.jpg`;
    if (existsSync(join(DIRECTORIO_SUBIDAS, foto))) {
      generadas.push({ nombreArchivo: foto, esPrincipal: indice === 0, orden: indice });
      continue;
    }

    const nombreArchivo = `${base}.svg`;
    await writeFile(
      join(DIRECTORIO_SUBIDAS, nombreArchivo),
      construirSvg(referencia, tipo, ciudad, indice),
      'utf8',
    );
    generadas.push({ nombreArchivo, esPrincipal: indice === 0, orden: indice });
  }
  return generadas;
}
