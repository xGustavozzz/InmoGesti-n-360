/**
 * Capturas de la aplicación en funcionamiento.
 * Requiere el backend en http://localhost:3000 y el frontend en http://localhost:4200.
 *
 * Uso: node capturar-pantallas.mjs
 */
import puppeteer from 'puppeteer';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const APP = 'http://localhost:4200';
const API = 'http://localhost:3000';
const DESTINO = path.resolve(import.meta.dirname, '..', 'capturas');

const CUENTAS = {
  admin: { email: 'admin@inmogestion360.ec', password: 'Inmo.2026' },
  arrendatario: { email: 'andrea.mendoza@correo.com', password: 'Inmo.2026' },
};

await mkdir(DESTINO, { recursive: true });

const navegador = await puppeteer.launch({
  headless: true,
  defaultViewport: { width: 1560, height: 980, deviceScaleFactor: 1.5 },
  args: ['--font-render-hinting=none'],
});

let contador = 0;
const pagina = await navegador.newPage();

/** Espera a que terminen las animaciones y las fuentes antes de disparar. */
async function capturar(nombre, opciones = {}) {
  contador += 1;
  const archivo = path.join(DESTINO, `${String(contador).padStart(2, '0')}-${nombre}.png`);
  await pagina.evaluate(() => document.fonts.ready);
  await new Promise((listo) => setTimeout(listo, opciones.espera ?? 700));
  await pagina.screenshot({ path: archivo, fullPage: opciones.completa ?? false });
  console.log(`  ${path.basename(archivo)}`);
}

async function iniciarSesion(cuenta) {
  const credenciales = CUENTAS[cuenta];
  await pagina.goto(`${APP}/login`, { waitUntil: 'load' });
  await pagina.evaluate(async (datos, servidor) => {
    const r = await fetch(`${servidor}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    });
    const d = await r.json();
    localStorage.setItem('inmogestion360.token', d.token);
    localStorage.setItem('inmogestion360.usuario', JSON.stringify(d.usuario));
  }, credenciales, API);
}

async function ir(ruta, selectorEsperado, espera = 1100) {
  await pagina.goto(`${APP}${ruta}`, { waitUntil: 'load' });
  if (selectorEsperado) {
    await pagina.waitForSelector(selectorEsperado, { timeout: 20_000 }).catch(() => {});
  }
  await new Promise((listo) => setTimeout(listo, espera));
}

/** Pulsa el primer elemento que coincida con el selector, si existe. */
async function pulsar(selector, espera = 900) {
  const elemento = await pagina.$(selector);
  if (!elemento) return false;
  await elemento.click();
  await new Promise((listo) => setTimeout(listo, espera));
  return true;
}

/** Abre un mat-select y elige la opción indicada. */
async function elegirOpcion(selector, indice = 0) {
  const select = await pagina.$(selector);
  if (!select) return false;
  await select.click();
  await pagina.waitForSelector('.cdk-overlay-pane mat-option', { timeout: 6000 }).catch(() => {});
  const opciones = await pagina.$$('.cdk-overlay-pane mat-option');
  if (!opciones[indice]) return false;
  await opciones[indice].click();
  await new Promise((listo) => setTimeout(listo, 600));
  return true;
}

/** Escribe en un input[type=date] avisando a Angular del cambio. */
async function escribirFecha(selector, valor) {
  await pagina.evaluate(
    (sel, val) => {
      const campo = document.querySelector(sel);
      if (!campo) return;
      campo.value = val;
      campo.dispatchEvent(new Event('input', { bubbles: true }));
      campo.dispatchEvent(new Event('change', { bubbles: true }));
    },
    selector,
    valor,
  );
  await new Promise((listo) => setTimeout(listo, 300));
}

/**
 * Los diálogos de formulario se abren con `disableClose`, así que no responden
 * a Escape: hay que pulsar su botón de salida.
 */
async function cerrarDialogo() {
  const cerrado = await pagina.evaluate(() => {
    const botones = [...document.querySelectorAll('mat-dialog-actions button')];
    const salida = botones.find((b) => /cancelar|cerrar|listo|volver/i.test(b.textContent ?? ''));
    if (!salida) return false;
    salida.click();
    return true;
  });
  await new Promise((listo) => setTimeout(listo, 700));
  if (!cerrado) await pagina.keyboard.press('Escape');
  // Se espera a que el overlay desaparezca para no bloquear los clics siguientes.
  await pagina
    .waitForFunction(() => document.querySelectorAll('.cdk-overlay-pane mat-dialog-container').length === 0, { timeout: 5000 })
    .catch(() => {});
  await new Promise((listo) => setTimeout(listo, 400));
}

try {
  // ------------------------------------------------------------- Acceso
  await pagina.goto(`${APP}/login`, { waitUntil: 'load' });
  await pagina.waitForSelector('.tarjeta-acceso', { timeout: 20_000 });
  await capturar('login', { espera: 1400 });

  await iniciarSesion('admin');

  // -------------------------------------------------------------- Panel
  await ir('/panel', 'app-tarjeta-indicador', 1600);
  await capturar('panel-indicadores');

  await pagina.evaluate(() => document.querySelector('.grilla-graficos')?.scrollIntoView({ block: 'start' }));
  await capturar('panel-graficos', { espera: 900 });

  await pagina.evaluate(() => document.querySelector('.bloque-vencimientos')?.scrollIntoView({ block: 'center' }));
  await capturar('panel-vencimientos', { espera: 700 });

  // ------------------------------------------------------------ Catálogo
  await ir('/catalogo', 'app-tarjeta-inmueble', 1500);
  await capturar('catalogo');

  await ir('/catalogo/3', '.ficha', 1500);
  await capturar('catalogo-detalle');

  // ----------------------------------------------------------- Inmuebles
  await ir('/inmuebles', 'table', 1400);
  await capturar('inmuebles-tabla');

  if (await pulsar('.encabezado-pagina button.acento', 1200)) {
    await capturar('inmuebles-formulario');
    await cerrarDialogo();
  }

  if (await pulsar('tbody tr:first-child button[mattooltip="Galería de imágenes"]', 1400)) {
    await capturar('inmuebles-galeria');
    await cerrarDialogo();
  }

  // ------------------------------------------------------------- Visitas
  await ir('/visitas', 'table', 1300);
  await capturar('visitas');

  if (await pulsar('.encabezado-pagina button.acento', 1200)) {
    await capturar('visitas-formulario');
    await cerrarDialogo();
  }

  // ----------------------------------------------------------- Contratos
  await ir('/contratos', 'table', 1400);
  await capturar('contratos-tabla');

  if (await pulsar('.encabezado-pagina button.acento', 1300)) {
    await capturar('contratos-nuevo');
    await cerrarDialogo();
  }

  // Se abre el detalle de un contrato activo: es el que tiene cuotas y garantía.
  const abrioDetalle = await pagina.evaluate(() => {
    const fila = [...document.querySelectorAll('tbody tr')].find((f) => f.textContent?.includes('Activo'));
    const boton = fila?.querySelector('button[mattooltip^="Ver detalle"]');
    if (!boton) return false;
    boton.click();
    return true;
  });
  await new Promise((listo) => setTimeout(listo, 2200));

  if (abrioDetalle) {
    await pagina.waitForSelector('mat-dialog-container .mat-mdc-tab', { timeout: 15_000 }).catch(() => {});
    await capturar('contratos-detalle');

    // Las pestañas se buscan dentro del diálogo, no en la página.
    for (const [indice, nombre] of [[1, 'contratos-cuotas'], [2, 'contratos-garantia']]) {
      const pestanas = await pagina.$$('mat-dialog-container .mat-mdc-tab');
      if (!pestanas[indice]) continue;
      await pestanas[indice].click();
      await new Promise((listo) => setTimeout(listo, 1100));
      await capturar(nombre);
    }
    await cerrarDialogo();
  }

  // --------------------------------------------------------------- Pagos
  await ir('/pagos', 'table', 1400);
  await capturar('pagos-cuotas');

  if (await pulsar('tbody tr button.boton-cobrar', 1300)) {
    await capturar('pagos-abono');
    await cerrarDialogo();
  }

  const pestanasPagos = await pagina.$$('.mat-mdc-tab');
  if (pestanasPagos[1]) {
    await pestanasPagos[1].click();
    await new Promise((listo) => setTimeout(listo, 1300));
    await capturar('pagos-garantias');
  }

  // ----------------------------------------------------------- Catálogos
  await ir('/catalogos', 'table', 1400);
  await capturar('catalogos-oficinas');

  const pestanasCatalogos = await pagina.$$('.mat-mdc-tab');
  if (pestanasCatalogos[3]) {
    await pestanasCatalogos[3].click();
    await new Promise((listo) => setTimeout(listo, 1200));
    await capturar('catalogos-arrendatarios');
  }
  if (pestanasCatalogos[4]) {
    await pestanasCatalogos[4].click();
    await new Promise((listo) => setTimeout(listo, 1200));
    await capturar('catalogos-usuarios');
  }

  // ------------------------------------------------------------ Consultas
  await ir('/consultas', '.lista-consultas', 1800);
  await capturar('consultas-1-casas-disponibles');

  const casos = await pagina.$$('.lista-consultas .item');
  for (const [indice, nombre] of [[2, 'consultas-3-contratos-por-vencer'], [3, 'consultas-4-mora'], [8, 'consultas-9-ocupacion']]) {
    if (casos[indice]) {
      await casos[indice].click();
      await new Promise((listo) => setTimeout(listo, 1300));
      await capturar(nombre);
    }
  }

  // ------------------------------------------------------------- Reportes
  await ir('/reportes', '.grilla-reportes', 1400);
  await capturar('reportes');

  // ------------------------------- Rechazo de operaciones inválidas (RF-16)
  // 1) Fechas que se solapan con un contrato vigente del mismo inmueble.
  await ir('/contratos', 'table', 1300);
  if (await pulsar('.encabezado-pagina button.acento', 1400)) {
    await elegirOpcion('mat-select[formcontrolname="inmuebleId"]', 0);
    await escribirFecha('input[formcontrolname="fechaInicio"]', '2027-01-01');
    await escribirFecha('input[formcontrolname="fechaFin"]', '2027-06-30');

    await pagina.evaluate(() => {
      const botones = [...document.querySelectorAll('mat-dialog-actions button')];
      botones.find((b) => /verificar/i.test(b.textContent ?? ''))?.click();
    });
    await new Promise((listo) => setTimeout(listo, 1600));
    await capturar('validacion-disponibilidad');
    await cerrarDialogo();
  }

  // 2) Cancelar un contrato que ya registra cobros: lo rechaza el servidor.
  const pidioCancelar = await pagina.evaluate(() => {
    const fila = [...document.querySelectorAll('tbody tr')].find((f) => f.textContent?.includes('Activo'));
    const boton = fila?.querySelector('button[mattooltip="Cancelar contrato"]');
    if (!boton) return false;
    boton.click();
    return true;
  });
  if (pidioCancelar) {
    await new Promise((listo) => setTimeout(listo, 900));
    await pagina.evaluate(() => {
      const botones = [...document.querySelectorAll('mat-dialog-actions button')];
      botones.find((b) => /cancelar contrato/i.test(b.textContent ?? ''))?.click();
    });
    await new Promise((listo) => setTimeout(listo, 1600));
    await capturar('validacion-rechazo-del-servidor');
  }

  // -------------------------------------------- Portal del arrendatario
  await iniciarSesion('arrendatario');
  await ir('/portal', 'app-tarjeta-indicador', 1600);
  await capturar('portal-arrendatario');

  // ---------------------------------------------------- Swagger y backend
  await pagina.goto(`${API}/api/docs`, { waitUntil: 'load' });
  await pagina.waitForSelector('.swagger-ui .opblock', { timeout: 25_000 }).catch(() => {});
  await capturar('swagger', { espera: 1800 });

  console.log(`\n${contador} capturas guardadas en ${DESTINO}`);
} catch (error) {
  console.error('ERROR:', error.message);
  process.exitCode = 1;
} finally {
  await navegador.close();
}
