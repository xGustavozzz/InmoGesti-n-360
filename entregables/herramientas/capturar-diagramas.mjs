/**
 * Renderiza los diagramas Mermaid a PNG.
 * Uso: node capturar-diagramas.mjs
 */
import puppeteer from 'puppeteer';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const RAIZ = path.resolve(import.meta.dirname, '..');
const DIAGRAMAS = [
  { archivo: 'diagrama-clases.html', salida: 'diagrama-clases.png' },
  { archivo: 'modelo-base-datos.html', salida: 'modelo-base-datos.png' },
];

const navegador = await puppeteer.launch({
  headless: true,
  defaultViewport: { width: 1600, height: 1400, deviceScaleFactor: 2 },
});

try {
  for (const { archivo, salida } of DIAGRAMAS) {
    const pagina = await navegador.newPage();
    const url = pathToFileURL(path.join(RAIZ, 'diagramas', archivo)).href;

    await pagina.goto(url, { waitUntil: 'load', timeout: 40_000 });
    await pagina.waitForSelector('#lienzo svg', { timeout: 30_000 });
    // Mermaid ajusta el tamaño después de dibujar: se espera a que se estabilice.
    await new Promise((listo) => setTimeout(listo, 1200));

    const lienzo = await pagina.$('#lienzo');
    await lienzo.screenshot({ path: path.join(RAIZ, 'diagramas', salida) });
    console.log(`  ${salida} generado`);
    await pagina.close();
  }
} catch (error) {
  console.error('ERROR:', error.message);
  process.exitCode = 1;
} finally {
  await navegador.close();
}
