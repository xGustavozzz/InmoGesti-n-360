import { of } from 'rxjs';

import { ListaRemota } from './lista-remota';
import { RespuestaPaginada } from '../modelos/modelos';

interface Fila {
  id: number;
}

function respuesta(datos: Fila[], total: number, pagina: number, limite: number): RespuestaPaginada<Fila> {
  return { datos, total, pagina, limite, paginas: Math.max(1, Math.ceil(total / limite)) };
}

/** La paginación y los filtros los resuelve el servidor; aquí se prueba el estado del cliente. */
describe('ListaRemota', () => {
  it('carga las filas y el total que devuelve el servidor', () => {
    const lista = new ListaRemota<Fila>(() => of(respuesta([{ id: 1 }, { id: 2 }], 42, 1, 10)));

    lista.cargar();

    expect(lista.filas().length).toBe(2);
    expect(lista.total()).toBe(42);
    expect(lista.cargando()).toBe(false);
  });

  it('envía los filtros, la página y el orden como parámetros', () => {
    let recibidos: Record<string, unknown> = {};
    const lista = new ListaRemota<Fila>((parametros) => {
      recibidos = parametros;
      return of(respuesta([], 0, 1, 10));
    });

    lista.orden.set({ ordenarPor: 'referencia', direccion: 'DESC' });
    lista.aplicarFiltros({ buscar: 'villa' });

    expect(recibidos).toEqual({ buscar: 'villa', pagina: 1, limite: 10, ordenarPor: 'referencia', direccion: 'DESC' });
  });

  it('vuelve a la primera página al cambiar los filtros', () => {
    const lista = new ListaRemota<Fila>(() => of(respuesta([], 0, 1, 10)));

    lista.cambiarPagina(4, 25);
    expect(lista.pagina()).toBe(4);
    expect(lista.limite()).toBe(25);

    lista.aplicarFiltros({ estado: 'Activo' });
    expect(lista.pagina()).toBe(1);
  });

  it('quitar el orden deja de enviar el campo', () => {
    let recibidos: Record<string, unknown> = {};
    const lista = new ListaRemota<Fila>((parametros) => {
      recibidos = parametros;
      return of(respuesta([], 0, 1, 10));
    });

    lista.ordenarPor('codigo', 'ASC');
    expect(recibidos['ordenarPor']).toBe('codigo');

    lista.ordenarPor('codigo', '');
    expect(recibidos['ordenarPor']).toBeUndefined();
  });
});
